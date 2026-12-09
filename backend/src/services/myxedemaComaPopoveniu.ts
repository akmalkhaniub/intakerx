import { query } from '../db';

export interface MyxedemaComaInput {
  patientId: number;
  coreTempC: number;
  cnsStatus: 'ABSENT' | 'SOMNOLENCE' | 'OBTUNDED_STUPOR' | 'COMA_SEIZURES';
  heartRateBpm: number;
  hypotensionPresent: boolean;
  hyponatremiaOrHypoglycemiaOrHypercapniaCount: number; // 0-3 (10 pts each)
  precipitatingEventPresent: boolean;
  t4OrderedWithoutPriorHydrocortisone: boolean;
  aggressiveActiveExternalRewarmingOrdered: boolean;
}

export interface MyxedemaComaResult {
  id?: number;
  patientId: number;
  popoveniucScore: number;
  myxedemaRiskTier: 'UNLIKELY (<25)' | 'RISK_MYXEDEMA (25-59)' | 'HIGHLY_SUGGESTIVE_MYXEDEMA_COMA (>=60)';
  steroidBeforeT4Violation: boolean;
  activeRewarmingShockAlert: boolean;
  myxedemaDirectives: string[];
}

export class MyxedemaComaPopoveniuService {
  public static evaluateMyxedema(input: MyxedemaComaInput): MyxedemaComaResult {
    const directives: string[] = [];
    let score = 0;

    if (input.coreTempC < 32.0) score += 20;
    else if (input.coreTempC <= 35.0) score += 10;

    if (input.cnsStatus === 'COMA_SEIZURES') score += 30;
    else if (input.cnsStatus === 'OBTUNDED_STUPOR') score += 20;
    else if (input.cnsStatus === 'SOMNOLENCE') score += 10;

    if (input.heartRateBpm < 40) score += 30;
    else if (input.heartRateBpm < 50) score += 20;
    else if (input.heartRateBpm < 60) score += 10;

    if (input.hypotensionPresent) score += 20;
    if (input.precipitatingEventPresent) score += 10;
    score += Math.min(3, Math.max(0, input.hyponatremiaOrHypoglycemiaOrHypercapniaCount)) * 10;

    let myxedemaRiskTier: MyxedemaComaResult['myxedemaRiskTier'] = 'UNLIKELY (<25)';
    if (score >= 60) myxedemaRiskTier = 'HIGHLY_SUGGESTIVE_MYXEDEMA_COMA (>=60)';
    else if (score >= 25) myxedemaRiskTier = 'RISK_MYXEDEMA (25-59)';

    const steroidBeforeT4Violation = input.t4OrderedWithoutPriorHydrocortisone;
    const activeRewarmingShockAlert = input.aggressiveActiveExternalRewarmingOrdered;

    if (steroidBeforeT4Violation) {
      directives.push(
        'STEROID-BEFORE-THYROXINE GUARDRAIL: STOP! NEVER administer IV Levothyroxine before IV Hydrocortisone! Thyroid hormone accelerates cortisol clearance and precipitates fatal acute adrenal crisis. Push Hydrocortisone 100 mg IV q8h FIRST!'
      );
    }

    if (score >= 60) {
      directives.push(
        `HIGHLY SUGGESTIVE MYXEDEMA COMA (Popoveniuc Score ${score} >= 60): Admit to ICU. Give Hydrocortisone 100 mg IV q8h FIRST, then Levothyroxine (T4) 200-400 mcg IV load (lower 200 mcg in elderly/CAD), then 50-100 mcg IV daily ± Liothyronine (T3) 5-20 mcg IV.`
      );
    } else {
      directives.push(`Popoveniuc Score ${score} (${myxedemaRiskTier}): Check STAT TSH, Free T4, random Cortisol, and ABG for hypercapnic respiratory failure.`);
    }

    if (activeRewarmingShockAlert) {
      directives.push(
        'PASSIVE REWARMING GUARDRAIL: Avoid aggressive active external rewarming! Rapid cutaneous vasodilation in myxedema coma precipitates refractory distributive shock. Use passive insulated blankets only.'
      );
    }

    return {
      patientId: input.patientId,
      popoveniucScore: score,
      myxedemaRiskTier,
      steroidBeforeT4Violation,
      activeRewarmingShockAlert,
      myxedemaDirectives: directives
    };
  }

  public static async recordEvaluation(input: MyxedemaComaInput): Promise<MyxedemaComaResult> {
    const result = this.evaluateMyxedema(input);

    const res = await query(
      `INSERT INTO myxedema_coma_logs (
        patient_id, popoveniuc_score, myxedema_risk_tier,
        steroid_before_t4_violation, active_rewarming_shock_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.popoveniucScore,
        result.myxedemaRiskTier,
        result.steroidBeforeT4Violation,
        result.activeRewarmingShockAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
