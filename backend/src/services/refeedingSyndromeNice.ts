import { query } from '../db';

export interface RefeedingSyndromeInput {
  patientId: number;
  bmiKgM2: number;
  weightLossPctLast6Mo: number;
  daysMinimalNutritionalIntake: number;
  serumPhosphateMgDl: number;
  serumPotassiumMeqL: number;
  serumMagnesiumMgDl: number;
  patientWeightKg: number;
  thiamineAdministeredBeforeFeed: boolean;
}

export interface RefeedingSyndromeResult {
  id?: number;
  patientId: number;
  niceRiskTier: 'LOW_RISK' | 'HIGH_RISK_NICE' | 'EXTREME_RISK_REFEEDING';
  safeInitialKcalPerDay: number;
  activeRefeedingHypophosphatemia: boolean;
  thiamineBeforeFeedAlert: boolean;
  nutritionDirectives: string[];
}

export class RefeedingSyndromeNiceService {
  public static evaluateRefeeding(input: RefeedingSyndromeInput): RefeedingSyndromeResult {
    const directives: string[] = [];

    const extremeRisk =
      input.bmiKgM2 < 14 ||
      input.daysMinimalNutritionalIntake >= 15 ||
      input.serumPhosphateMgDl < 1.5;

    const highRisk =
      input.bmiKgM2 < 16 ||
      input.weightLossPctLast6Mo >= 15 ||
      input.daysMinimalNutritionalIntake >= 10 ||
      input.serumPhosphateMgDl < 2.5 ||
      input.serumPotassiumMeqL < 3.5 ||
      input.serumMagnesiumMgDl < 1.6;

    const niceRiskTier: RefeedingSyndromeResult['niceRiskTier'] = extremeRisk
      ? 'EXTREME_RISK_REFEEDING'
      : highRisk
        ? 'HIGH_RISK_NICE'
        : 'LOW_RISK';

    const kcalPerKg = extremeRisk ? 5 : highRisk ? 10 : 25;
    const safeInitialKcalPerDay = Math.round(kcalPerKg * input.patientWeightKg);

    const activeRefeedingHypophosphatemia = input.serumPhosphateMgDl < 2.0;
    const thiamineBeforeFeedAlert = niceRiskTier !== 'LOW_RISK' && !input.thiamineAdministeredBeforeFeed;

    if (thiamineBeforeFeedAlert) {
      directives.push(
        'THIAMINE-BEFORE-FEEDING GUARDRAIL: Administer IV Thiamine 200-300 mg daily (at least 30 min BEFORE initiating dextrose/enteral/parenteral nutrition) to prevent acute Wernicke encephalopathy & lactic acidosis!'
      );
    }

    if (activeRefeedingHypophosphatemia) {
      directives.push(
        `CRITICAL REFEEDING HYPOPHOSPHATEMIA (PO4 ${input.serumPhosphateMgDl} < 2.0 mg/dL): Hold caloric advancement! Infuse IV Potassium/Sodium Phosphate (15-30 mmol over 4-6h) to prevent diaphragmatic respiratory failure, rhabdomyolysis, and lethal arrhythmias.`
      );
    }

    directives.push(
      `NICE CALORIC CEILING (${niceRiskTier}): Start nutrition strictly at <= ${safeInitialKcalPerDay} kcal/day (${kcalPerKg} kcal/kg/day) and advance slowly over 4-7 days while monitoring PO4, K+, and Mg2+ q12h.`
    );

    return {
      patientId: input.patientId,
      niceRiskTier,
      safeInitialKcalPerDay,
      activeRefeedingHypophosphatemia,
      thiamineBeforeFeedAlert,
      nutritionDirectives: directives
    };
  }

  public static async recordEvaluation(input: RefeedingSyndromeInput): Promise<RefeedingSyndromeResult> {
    const result = this.evaluateRefeeding(input);

    const res = await query(
      `INSERT INTO refeeding_syndrome_logs (
        patient_id, nice_risk_tier, safe_initial_kcal_day,
        active_refeeding_hypophosphatemia, thiamine_before_feed_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.niceRiskTier,
        result.safeInitialKcalPerDay,
        result.activeRefeedingHypophosphatemia,
        result.thiamineBeforeFeedAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
