import { query } from '../db';

export interface CerebralVenousSinusThrombosisInput {
  patientId: number;
  ctvOrMrvConfirmedCvst: boolean;
  venousHemorrhagicInfarctOnCt: boolean;
  anticoagulationWithheldDueToHemorrhage: boolean;
  midlineShiftOrHerniationOrGcsLe8: boolean;
  routineSteroidsOrderedWithoutVasculitis: boolean;
}

export interface CerebralVenousSinusThrombosisResult {
  id?: number;
  patientId: number;
  therapeuticHeparinMandated: boolean;
  hemorrhageWithholdBlock: boolean;
  hemicraniectomyAlert: boolean;
  routineSteroidHarmAlert: boolean;
  cvstDirectives: string[];
}

export class CerebralVenousSinusThrombosisService {
  public static evaluateCvst(input: CerebralVenousSinusThrombosisInput): CerebralVenousSinusThrombosisResult {
    const directives: string[] = [];

    const therapeuticHeparinMandated = input.ctvOrMrvConfirmedCvst;
    const hemorrhageWithholdBlock =
      input.ctvOrMrvConfirmedCvst &&
      input.venousHemorrhagicInfarctOnCt &&
      input.anticoagulationWithheldDueToHemorrhage;
    const hemicraniectomyAlert = input.ctvOrMrvConfirmedCvst && input.midlineShiftOrHerniationOrGcsLe8;
    const routineSteroidHarmAlert = input.ctvOrMrvConfirmedCvst && input.routineSteroidsOrderedWithoutVasculitis;

    if (therapeuticHeparinMandated) {
      directives.push(
        `CONFIRMED CEREBRAL VENOUS SINUS THROMBOSIS (CVST): Initiate STAT therapeutic anticoagulation with LMWH (Enoxaparin 1 mg/kg SC q12h) or IV Unfractionated Heparin (UFH) — ${input.venousHemorrhagicInfarctOnCt ? 'INCLUDING IN THE PRESENCE OF VENOUS HEMORRHAGIC INFARCTION!' : 'to restore dural sinus outflow and prevent hemorrhagic progression.'}`
      );
    } else {
      directives.push(
        'CVST not yet confirmed: Obtain STAT CT Venogram (CTV) or MR Venogram (MRV) — non-contrast head CT is normal in up to 30% of CVST cases.'
      );
    }

    if (hemorrhageWithholdBlock) {
      directives.push(
        'VENOUS HEMORRHAGE ANTICOAGULATION BLOCK: DO NOT WITHHOLD HEPARIN/LMWH FOR VENOUS HEMORRHAGIC INFARCTION! Unlike arterial stroke, hemorrhagic transformation in CVST is driven by venous outflow obstruction and worsens fatally without therapeutic anticoagulation.'
      );
    }

    if (hemicraniectomyAlert) {
      directives.push(
        'EMERGENT DECOMPRESSIVE HEMICRANIECTOMY ALERT (Herniation / GCS <= 8): Activate Neurosurgery STAT — lifesaving decompressive surgery is Class I indicated for impending transtentorial herniation in CVST.'
      );
    }

    if (routineSteroidHarmAlert) {
      directives.push(
        'ROUTINE CORTICOSTEROID HARM ALERT: Avoid routine Dexamethasone in CVST (associated with worse outcomes and prothrombotic risk in ISCVT unless underlying Behçet\'s/autoimmune vasculitis).'
      );
    }

    return {
      patientId: input.patientId,
      therapeuticHeparinMandated,
      hemorrhageWithholdBlock,
      hemicraniectomyAlert,
      routineSteroidHarmAlert,
      cvstDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: CerebralVenousSinusThrombosisInput
  ): Promise<CerebralVenousSinusThrombosisResult> {
    const result = this.evaluateCvst(input);

    const res = await query(
      `INSERT INTO cvst_anticoag_logs (
        patient_id, therapeutic_heparin_mandated, hemorrhage_withhold_block,
        hemicraniectomy_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.therapeuticHeparinMandated,
        result.hemorrhageWithholdBlock,
        result.hemicraniectomyAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
