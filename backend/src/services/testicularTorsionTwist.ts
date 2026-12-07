import { query } from '../db';

export interface TesticularTorsionInput {
  patientId: number;
  testicularSwelling: boolean; // +2
  hardTesticle: boolean; // +2
  absentCremastericReflex: boolean; // +1
  nauseaOrVomiting: boolean; // +1
  highRidingTestis: boolean; // +1
  onsetHoursElapsed: number;
  ultrasoundOrderedBeforeUrology: boolean;
}

export interface TesticularTorsionResult {
  id?: number;
  patientId: number;
  twistScore: number; // 0-7
  twistRiskTier: 'LOW_RISK (0-2)' | 'INTERMEDIATE_RISK (3-4)' | 'HIGH_RISK (>=5)';
  noUltrasoundDelayOrMandated: boolean;
  estimatedSalvagePct: number;
  urologyDirectives: string[];
}

export class TesticularTorsionTwistService {
  public static evaluateTwist(input: TesticularTorsionInput): TesticularTorsionResult {
    const directives: string[] = [];

    // 1. Validated TWIST Score (0-7)
    let twist = 0;
    if (input.testicularSwelling) twist += 2;
    if (input.hardTesticle) twist += 2;
    if (input.absentCremastericReflex) twist += 1;
    if (input.nauseaOrVomiting) twist += 1;
    if (input.highRidingTestis) twist += 1;

    const twistRiskTier: TesticularTorsionResult['twistRiskTier'] =
      twist >= 5 ? 'HIGH_RISK (>=5)' : twist >= 3 ? 'INTERMEDIATE_RISK (3-4)' : 'LOW_RISK (0-2)';

    // 2. Salvage Probability Curve by Ischemia Duration
    let estimatedSalvagePct = 95;
    if (input.onsetHoursElapsed > 24) estimatedSalvagePct = 10;
    else if (input.onsetHoursElapsed > 12) estimatedSalvagePct = 20;
    else if (input.onsetHoursElapsed > 6) estimatedSalvagePct = 60;

    const noUltrasoundDelayOrMandated = twist >= 5;

    if (noUltrasoundDelayOrMandated) {
      directives.push(
        `HIGH-RISK TESTICULAR TORSION (TWIST ${twist}/7 >= 5, ~100% PPV): IMMEDIATE UROLOGY OR ACTIVATION for emergent surgical detorsion & bilateral orchiopexy! Estimated salvage rate at ${input.onsetHoursElapsed}h: ~${estimatedSalvagePct}%.`
      );
      if (input.ultrasoundOrderedBeforeUrology) {
        directives.push(
          'NO-ULTRASOUND-DELAY GUARDRAIL: CANCEL/DO NOT DELAY OPERATING ROOM FOR DOPPLER ULTRASOUND when TWIST >= 5! Every minute of warm ischemia threatens testicular viability.'
        );
      }
      directives.push(
        'BEDSIDE BRIDGE: If OR delay > 30 min, attempt gentle Manual Detorsion ("Open the Book" — medial-to-lateral outward rotation) after IV analgesia; still requires definitive bilateral orchiopexy.'
      );
    } else if (twist >= 3) {
      directives.push(
        `INTERMEDIATE-RISK TWIST (${twist}/7): Obtain STAT Color Doppler Scrotal Ultrasound AND notify Urology concurrently.`
      );
    } else {
      directives.push(
        `Low-Risk TWIST (${twist}/7): Evaluate for epididymo-orchitis or torsion of appendix testis; maintain strict return precautions.`
      );
    }

    return {
      patientId: input.patientId,
      twistScore: twist,
      twistRiskTier,
      noUltrasoundDelayOrMandated,
      estimatedSalvagePct,
      urologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: TesticularTorsionInput): Promise<TesticularTorsionResult> {
    const result = this.evaluateTwist(input);

    const res = await query(
      `INSERT INTO testicular_torsion_twist_logs (
        patient_id, twist_score, twist_risk_tier, onset_hours_elapsed,
        no_ultrasound_delay_or_mandated, estimated_salvage_pct, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.twistScore,
        result.twistRiskTier,
        input.onsetHoursElapsed,
        result.noUltrasoundDelayOrMandated,
        result.estimatedSalvagePct,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
