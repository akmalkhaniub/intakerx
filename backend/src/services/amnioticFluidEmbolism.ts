import { query } from '../db';

export interface AmnioticFluidEmbolismInput {
  patientId: number;
  suddenCardiorespiratoryCollapse: boolean;
  onsetDuringLaborOrWithin30MinDelivery: boolean;
  temperatureC: number; // < 38.0 required by Clark research criteria
  plateletsK: number; // <50 => +2, 50-100 => +1
  ptProlongationRatio: number; // >1.5 => +2, 1.25-1.5 => +1
  fibrinogenMgDl: number; // <200 => +1 (Modified Obstetric ISTH DIC)
  patientUndeliveredGestationalWeeks: number; // >= 20 triggers 4-min perimortem cesarean
  cardiacArrestMinutesElapsed: number;
}

export interface AmnioticFluidEmbolismResult {
  id?: number;
  patientId: number;
  obstetricIsthDicScore: number; // 0-5 (Modified Clark/ISTH >= 3 = Overt Obstetric DIC)
  overtObstetricDicPresent: boolean;
  afeCriteriaMet: boolean;
  perimortemCesareanIndicated: boolean;
  fibrinogenTargetMet: boolean;
  aokAdjunctProtocol: string;
  obstetricCriticalDirectives: string[];
}

export class AmnioticFluidEmbolismService {
  public static evaluateAfe(input: AmnioticFluidEmbolismInput): AmnioticFluidEmbolismResult {
    const directives: string[] = [];

    // 1. Modified Obstetric ISTH DIC Score (Clark 2016: >= 3 indicates overt DIC in pregnancy)
    let obDic = 0;
    if (input.plateletsK < 50) obDic += 2;
    else if (input.plateletsK < 100) obDic += 1;

    if (input.ptProlongationRatio > 1.5) obDic += 2;
    else if (input.ptProlongationRatio >= 1.25) obDic += 1;

    if (input.fibrinogenMgDl < 200) obDic += 1;

    const overtObstetricDicPresent = obDic >= 3;
    const afebrile = input.temperatureC < 38.0;

    // 2. SMFM / Clark AFE Criteria
    const afeCriteriaMet =
      input.suddenCardiorespiratoryCollapse &&
      overtObstetricDicPresent &&
      input.onsetDuringLaborOrWithin30MinDelivery &&
      afebrile;

    const fibrinogenTargetMet = input.fibrinogenMgDl >= 200;

    // 3. Perimortem Cesarean Delivery (Resuscitative Hysterotomy) 4-Minute Rule
    const perimortemCesareanIndicated =
      input.suddenCardiorespiratoryCollapse &&
      input.patientUndeliveredGestationalWeeks >= 20 &&
      input.cardiacArrestMinutesElapsed >= 4;

    if (afeCriteriaMet) {
      directives.push(
        `AMNIOTIC FLUID EMBOLISM (SMFM/Clark Criteria MET, Obstetric DIC Score ${obDic}/5): Catastrophic pulmonary vasospasm, RV failure, and consumptive coagulopathy! Activate Massive Transfusion Protocol (1:1:1 PRBC:FFP:Platelets) + Tranexamic Acid (TXA) 1 g IV STAT.`
      );
    } else if (input.suddenCardiorespiratoryCollapse) {
      directives.push(
        `ACUTE PERIPARTUM COLLAPSE (Ob-DIC ${obDic}/5, Temp ${input.temperatureC}°C): Treat empirically for AFE while excluding PE, high spinal, local anesthetic systemic toxicity (LAST), and septic shock.`
      );
    }

    if (!fibrinogenTargetMet) {
      directives.push(
        `CRITICAL OBSTETRIC HYPOFIBRINOGENEMIA (${input.fibrinogenMgDl} mg/dL < 200 mg/dL): Infuse Cryoprecipitate (10 units) or Fibrinogen Concentrate (3-4 g) STAT to maintain Fibrinogen > 200 mg/dL.`
      );
    }

    if (perimortemCesareanIndicated) {
      directives.push(
        `4-MINUTE RESUSCITATIVE HYSTEROTOMY MANDATED (Undelivered ${input.patientUndeliveredGestationalWeeks}w, ${input.cardiacArrestMinutesElapsed} min arrest): Perform bedside Perimortem Cesarean Delivery IMMEDIATELY while maintaining manual Left Uterine Displacement (LUD) to relieve aortocaval compression and restore maternal venous return.`
      );
    } else if (input.patientUndeliveredGestationalWeeks >= 20 && input.suddenCardiorespiratoryCollapse) {
      directives.push(
        `MATERNAL RESUSCITATION: Maintain continuous manual Left Uterine Displacement (LUD); prepare scalpel at bedside for Resuscitative Hysterotomy if no ROSC by minute 4.`
      );
    }

    directives.push(
      'ACUTE RV FAILURE SUPPORT: Avoid fluid overload; support RV with Norepinephrine + Inhaled Epoprostenol / Nitric Oxide + Milrinone or Dobutamine; early VA-ECMO consultation if refractory.'
    );

    const aokAdjunctProtocol =
      'Optional A-OK Adjunct (Pulmonary Vasospasm/Serotonin-Thromboxane Blockade): Atropine 1 mg IV + Ondansetron 8 mg IV + Ketorolac 30 mg IV (avoid Ketorolac if severe ongoing hemorrhage/AKI).';

    return {
      patientId: input.patientId,
      obstetricIsthDicScore: obDic,
      overtObstetricDicPresent,
      afeCriteriaMet,
      perimortemCesareanIndicated,
      fibrinogenTargetMet,
      aokAdjunctProtocol,
      obstetricCriticalDirectives: directives
    };
  }

  public static async recordEvaluation(input: AmnioticFluidEmbolismInput): Promise<AmnioticFluidEmbolismResult> {
    const result = this.evaluateAfe(input);

    const res = await query(
      `INSERT INTO amniotic_fluid_embolism_logs (
        patient_id, obstetric_isth_dic_score, afe_criteria_met,
        perimortem_cesarean_indicated, fibrinogen_target_met, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.obstetricIsthDicScore,
        result.afeCriteriaMet,
        result.perimortemCesareanIndicated,
        result.fibrinogenTargetMet,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
