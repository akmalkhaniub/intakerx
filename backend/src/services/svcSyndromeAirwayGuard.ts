import { query } from '../db';

export interface SvcSyndromeAirwayGuardInput {
  patientId: number;
  stridorOrLaryngealEdema: boolean; // Yu Grade 4 emergency
  cerebralEdemaOrConfusionOrSyncope: boolean; // Yu Grade 4 emergency
  histologicTissueDiagnosisConfirmed: boolean;
  empiricSteroidsOrRadiationOrderedBeforeBiopsy: boolean;
  upperExtremityIvOrCentralLineOrdered: boolean;
}

export interface SvcSyndromeAirwayGuardResult {
  id?: number;
  patientId: number;
  yuGrade4Emergency: boolean;
  statEndovascularStentMandated: boolean;
  preBiopsySteroidBlock: boolean;
  upperExtremityIvBlock: boolean;
  svcDirectives: string[];
}

export class SvcSyndromeAirwayGuardService {
  public static evaluateSvc(input: SvcSyndromeAirwayGuardInput): SvcSyndromeAirwayGuardResult {
    const directives: string[] = [];

    const yuGrade4Emergency = input.stridorOrLaryngealEdema || input.cerebralEdemaOrConfusionOrSyncope;
    const statEndovascularStentMandated = yuGrade4Emergency;
    const preBiopsySteroidBlock =
      !yuGrade4Emergency &&
      !input.histologicTissueDiagnosisConfirmed &&
      input.empiricSteroidsOrRadiationOrderedBeforeBiopsy;
    const upperExtremityIvBlock = input.upperExtremityIvOrCentralLineOrdered;

    if (yuGrade4Emergency) {
      directives.push(
        'YU GRADE 4 LIFE-THREATENING SVC SYNDROME (Airway / Cerebral Edema): Elevate head of bed 45–90°, prepare difficult-airway equipment, and activate Interventional Radiology STAT for emergent endovascular SVC stenting (provides symptomatic relief within 24 hours without ruining histology).'
      );
    } else {
      directives.push(
        'Stable SVC Syndrome (Yu Grade 1–3): Elevate head of bed, obtain CT chest with contrast, and prioritize rapid tissue biopsy (lymphoma vs SCLC vs NSCLC) BEFORE starting definitive therapy.'
      );
    }

    if (preBiopsySteroidBlock) {
      directives.push(
        'HISTOLOGY-DESTRUCTION BLOCK: HOLD EMPIRIC STEROIDS & RADIATION BEFORE TISSUE BIOPSY IN STABLE SVC SYNDROME! Corticosteroids/RT rapidly lyse undiagnosed lymphoma/thymoma cells, destroying pathologic staging and curative chemotherapy selection.'
      );
    }

    if (upperExtremityIvBlock) {
      directives.push(
        'UPPER-EXTREMITY VENOUS ACCESS BLOCK: AVOID UPPER-EXTREMITY IV INFUSIONS, BP CUFFS & CENTRAL LINES! High venous back-pressure above the SVC obstruction causes severe extravasation, unpredictable drug delivery, and thrombosis — use LOWER-EXTREMITY / FEMORAL venous access.'
      );
    }

    return {
      patientId: input.patientId,
      yuGrade4Emergency,
      statEndovascularStentMandated,
      preBiopsySteroidBlock,
      upperExtremityIvBlock,
      svcDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: SvcSyndromeAirwayGuardInput
  ): Promise<SvcSyndromeAirwayGuardResult> {
    const result = this.evaluateSvc(input);

    const res = await query(
      `INSERT INTO svc_syndrome_logs (
        patient_id, yu_grade_4_emergency, pre_biopsy_steroid_block,
        upper_extremity_iv_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.yuGrade4Emergency,
        result.preBiopsySteroidBlock,
        result.upperExtremityIvBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
