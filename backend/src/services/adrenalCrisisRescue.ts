import { query } from '../db';

export interface AdrenalCrisisInput {
  patientId: number;
  systolicBpMmhg: number;
  vasopressorRefractoryShock: boolean;
  serumSodiumMeqL: number;
  serumPotassiumMeqL: number;
  bloodGlucoseMgDl: number;
  chronicSteroidUseOrAddisons: boolean;
  waitingForCosyntropinStimTest: boolean;
}

export interface AdrenalCrisisResult {
  id?: number;
  patientId: number;
  adrenalCrisisLikelihood: 'LOW' | 'MODERATE' | 'HIGH_ACUTE_ADRENAL_CRISIS';
  statHydrocortisoneMandated: boolean;
  stimTestDelayBlocked: boolean;
  osmoticDemyelinationRisk: boolean;
  steroidAndFluidRegimen: string;
  endocrineDirectives: string[];
}

export class AdrenalCrisisRescueService {
  public static evaluateAdrenalCrisis(input: AdrenalCrisisInput): AdrenalCrisisResult {
    const directives: string[] = [];

    let clues = 0;
    if (input.vasopressorRefractoryShock || input.systolicBpMmhg < 90) clues += 2;
    if (input.serumSodiumMeqL < 135) clues += 1;
    if (input.serumPotassiumMeqL > 5.0) clues += 1;
    if (input.bloodGlucoseMgDl < 70) clues += 1;
    if (input.chronicSteroidUseOrAddisons) clues += 2;

    let adrenalCrisisLikelihood: AdrenalCrisisResult['adrenalCrisisLikelihood'] = 'LOW';
    if (clues >= 4) adrenalCrisisLikelihood = 'HIGH_ACUTE_ADRENAL_CRISIS';
    else if (clues >= 2) adrenalCrisisLikelihood = 'MODERATE';

    const statHydrocortisoneMandated = adrenalCrisisLikelihood !== 'LOW';
    const stimTestDelayBlocked = statHydrocortisoneMandated && input.waitingForCosyntropinStimTest;

    const fluidChoice = input.bloodGlucoseMgDl < 70
      ? 'D5-0.9% NaCl (D5NS) 1 L IV over 1h + D50W 25g IV push for hypoglycemia'
      : '0.9% NaCl (Normal Saline) 1 L IV over 1h, then 3-4 L over 24h';

    const steroidAndFluidRegimen =
      `Hydrocortisone 100 mg IV bolus STAT, followed by 200 mg/24h continuous IV infusion (or 50 mg IV q6h) + ${fluidChoice}.`;

    if (stimTestDelayBlocked) {
      directives.push(
        'CRITICAL NO-DELAY GUARDRAIL: DO NOT DELAY IV HYDROCORTISONE FOR COSYNTROPIN STIMULATION TESTING! Draw baseline random serum Cortisol & ACTH tube in 30 seconds, then push Hydrocortisone 100 mg IV immediately (or Dexamethasone 4 mg IV only if non-cross-reactive stim test is strictly required).'
      );
    }

    if (statHydrocortisoneMandated) {
      directives.push(`ACUTE ADRENAL CRISIS RESCUE (${adrenalCrisisLikelihood}): ${steroidAndFluidRegimen}`);
    } else {
      directives.push('Low suspicion for acute adrenal crisis; obtain morning cortisol if chronic fatigue/orthostasis persists.');
    }

    // Osmotic Demyelination Guardrail (steroids abolish ADH -> rapid free-water diuresis)
    const osmoticDemyelinationRisk = input.serumSodiumMeqL < 120 && statHydrocortisoneMandated;
    if (osmoticDemyelinationRisk) {
      directives.push(
        `OSMOTIC DEMYELINATION (ODS) GUARDRAIL (Na ${input.serumSodiumMeqL} mEq/L < 120): Hydrocortisone abruptly suppresses ADH and triggers brisk aquaresis! Monitor Na q2-4h and keep rise <= 6-8 mEq/L per 24h (use DDAVP clamp if rapid overcorrection occurs).`
      );
    }

    return {
      patientId: input.patientId,
      adrenalCrisisLikelihood,
      statHydrocortisoneMandated,
      stimTestDelayBlocked,
      osmoticDemyelinationRisk,
      steroidAndFluidRegimen,
      endocrineDirectives: directives
    };
  }

  public static async recordEvaluation(input: AdrenalCrisisInput): Promise<AdrenalCrisisResult> {
    const result = this.evaluateAdrenalCrisis(input);

    const res = await query(
      `INSERT INTO adrenal_crisis_rescue_logs (
        patient_id, adrenal_crisis_likelihood, stat_hydrocortisone_mandated,
        stim_test_delay_blocked, osmotic_demyelination_risk, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.adrenalCrisisLikelihood,
        result.statHydrocortisoneMandated,
        result.stimTestDelayBlocked,
        result.osmoticDemyelinationRisk,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
