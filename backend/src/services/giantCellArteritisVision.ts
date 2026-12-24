import { query } from '../db';

export interface GiantCellArteritisVisionInput {
  patientId: number;
  patientAgeYears: number; // >= 50 required classic threshold
  temporalHeadacheOrJawClaudication: boolean;
  elevatedEsrOrCrp: boolean;
  visualLossOrAmaurosisOrDiplopia: boolean;
  steroidsHeldWaitingForBiopsy: boolean;
  oralPrednisoneOnlyOrderedWithVisualThreat: boolean;
}

export interface GiantCellArteritisVisionResult {
  id?: number;
  patientId: number;
  gcaSuspected: boolean;
  ivMethylpredPulseMandated: boolean;
  recommendedSteroidRegimen: string;
  biopsyWaitBlindnessBlock: boolean;
  oralOnlyVisualThreatBlock: boolean;
  gcaDirectives: string[];
}

export class GiantCellArteritisVisionService {
  public static evaluateGca(input: GiantCellArteritisVisionInput): GiantCellArteritisVisionResult {
    const directives: string[] = [];

    const gcaSuspected =
      input.patientAgeYears >= 50 &&
      (input.temporalHeadacheOrJawClaudication || input.visualLossOrAmaurosisOrDiplopia) &&
      (input.elevatedEsrOrCrp || input.visualLossOrAmaurosisOrDiplopia);

    const ivMethylpredPulseMandated = gcaSuspected && input.visualLossOrAmaurosisOrDiplopia;
    const recommendedSteroidRegimen = ivMethylpredPulseMandated
      ? 'STAT IV Methylprednisolone 1000 mg daily × 3 days (to protect the contralateral eye from irreversible blindness), followed by oral Prednisone 60 mg/day + Tocilizumab evaluation'
      : gcaSuspected
      ? 'Oral Prednisone 40–60 mg daily immediately + schedule Temporal Artery Biopsy within 1–2 weeks'
      : 'GCA criteria not met; evaluate alternative headache/visual etiologies';

    const biopsyWaitBlindnessBlock = gcaSuspected && input.steroidsHeldWaitingForBiopsy;
    const oralOnlyVisualThreatBlock = ivMethylpredPulseMandated && input.oralPrednisoneOnlyOrderedWithVisualThreat;

    if (gcaSuspected) {
      directives.push(`GIANT CELL ARTERITIS (GCA) VISION-SAVING PROTOCOL: ${recommendedSteroidRegimen}.`);
    } else {
      directives.push(recommendedSteroidRegimen);
    }

    if (biopsyWaitBlindnessBlock) {
      directives.push(
        'IRREVERSIBLE BLINDNESS DELAY BLOCK: DO NOT WAIT FOR TEMPORAL ARTERY BIOPSY OR ULTRASOUND BEFORE STARTING STEROIDS! Biopsy histopathology remains diagnostic for >= 2 weeks after steroid initiation, whereas delaying treatment risks permanent bilateral AION blindness within hours.'
      );
    }

    if (oralOnlyVisualThreatBlock) {
      directives.push(
        'VISUAL-THREAT UNDERDOSING BLOCK: ESCALATE FROM ORAL PREDNISONE TO STAT IV METHYLPREDNISOLONE 500–1000 mg PULSE! Active visual loss, amaurosis fugax, or diplopia requires immediate high-dose IV pulse corticosteroids to salvage the fellow eye.'
      );
    }

    return {
      patientId: input.patientId,
      gcaSuspected,
      ivMethylpredPulseMandated,
      recommendedSteroidRegimen,
      biopsyWaitBlindnessBlock,
      oralOnlyVisualThreatBlock,
      gcaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: GiantCellArteritisVisionInput
  ): Promise<GiantCellArteritisVisionResult> {
    const result = this.evaluateGca(input);

    const res = await query(
      `INSERT INTO giant_cell_arteritis_logs (
        patient_id, iv_methylpred_pulse_mandated, biopsy_wait_blindness_block,
        oral_only_visual_threat_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.ivMethylpredPulseMandated,
        result.biopsyWaitBlindnessBlock,
        result.oralOnlyVisualThreatBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
