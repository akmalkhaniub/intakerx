import { query } from '../db';

export interface CaudaEquinaDecompressionInput {
  patientId: number;
  saddleAnesthesiaOrPerinealNumbness: boolean;
  bilateralSciaticaOrMotorWeakness: boolean;
  postVoidResidualMl: number; // >= 200 high risk; >= 500 urinary retention (CES-R)
  urinaryOrBowelIncontinence: boolean;
  normalRectalToneDocumented: boolean; // False-reassurance trap: sensitivity < 50%
  outpatientMriOrDischargeOrdered: boolean;
}

export interface CaudaEquinaDecompressionResult {
  id?: number;
  patientId: number;
  cesClassification: 'NON_CES_LOW_RISK' | 'CES_INCOMPLETE (CES-I)' | 'CES_RETENTION (CES-R)';
  emergentMriAndSpineMandated: boolean;
  outpatientMriDelayBlock: boolean;
  normalRectalToneTrapWarning: boolean;
  cesDirectives: string[];
}

export class CaudaEquinaDecompressionService {
  public static evaluateCaudaEquina(input: CaudaEquinaDecompressionInput): CaudaEquinaDecompressionResult {
    const directives: string[] = [];

    const hasRedFlags =
      input.saddleAnesthesiaOrPerinealNumbness ||
      input.bilateralSciaticaOrMotorWeakness ||
      input.urinaryOrBowelIncontinence ||
      input.postVoidResidualMl >= 200;

    let cesClassification: CaudaEquinaDecompressionResult['cesClassification'] = 'NON_CES_LOW_RISK';
    if (input.postVoidResidualMl >= 500 || (input.urinaryOrBowelIncontinence && input.saddleAnesthesiaOrPerinealNumbness)) {
      cesClassification = 'CES_RETENTION (CES-R)';
    } else if (hasRedFlags) {
      cesClassification = 'CES_INCOMPLETE (CES-I)';
    }

    const emergentMriAndSpineMandated = cesClassification !== 'NON_CES_LOW_RISK';
    const outpatientMriDelayBlock = emergentMriAndSpineMandated && input.outpatientMriOrDischargeOrdered;
    const normalRectalToneTrapWarning = emergentMriAndSpineMandated && input.normalRectalToneDocumented;

    if (emergentMriAndSpineMandated) {
      directives.push(
        `EMERGENT CAUDA EQUINA PROTOCOL (${cesClassification}, PVR ${input.postVoidResidualMl} mL): Order STAT whole-lumbar MRI without contrast and activate Neurosurgery / Ortho-Spine immediately for surgical laminectomy decompression within 24–48 hours.`
      );
    } else {
      directives.push(
        `No Cauda Equina red flags (PVR ${input.postVoidResidualMl} mL < 200 mL): Provide strict return precautions for saddle numbness, bilateral leg weakness, or urinary retention.`
      );
    }

    if (outpatientMriDelayBlock) {
      directives.push(
        'PERMANENT PARAPLEGIA / INCONTINENCE DELAY BLOCK: CANCEL OUTPATIENT MRI & DISCHARGE! Suspected Cauda Equina Syndrome requires immediate inpatient/ED STAT MRI — delaying decompression past 24–48h causes irreversible bowel, bladder, and motor loss.'
      );
    }

    if (normalRectalToneTrapWarning) {
      directives.push(
        'NORMAL RECTAL TONE DIAGNOSTIC TRAP: Normal resting anal sphincter tone has < 50% sensitivity and NEVER rules out early Cauda Equina Syndrome (CES-I) — proceed with STAT MRI.'
      );
    }

    return {
      patientId: input.patientId,
      cesClassification,
      emergentMriAndSpineMandated,
      outpatientMriDelayBlock,
      normalRectalToneTrapWarning,
      cesDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: CaudaEquinaDecompressionInput
  ): Promise<CaudaEquinaDecompressionResult> {
    const result = this.evaluateCaudaEquina(input);

    const res = await query(
      `INSERT INTO cauda_equina_logs (
        patient_id, pvr_bladder_ml, ces_classification,
        emergent_mri_mandated, outpatient_mri_delay_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.postVoidResidualMl,
        result.cesClassification,
        result.emergentMriAndSpineMandated,
        result.outpatientMriDelayBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
