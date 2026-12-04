import { query } from '../db';

export interface HypertensiveEmergencyInput {
  patientId: number;
  emergencyPhenotype:
    | 'ACUTE_AORTIC_DISSECTION'
    | 'PHEOCHROMOCYTOMA_CRISIS'
    | 'PRES_OR_ENCEPHALOPATHY'
    | 'ACUTE_ISCHEMIC_STROKE_TPA'
    | 'ACUTE_ISCHEMIC_STROKE_NO_TPA'
    | 'INTRACEREBRAL_HEMORRHAGE';
  systolicBpMmhg: number;
  diastolicBpMmhg: number;
  heartRateBpm: number;
  vasodilatorStartedBeforeBetaBlocker: boolean;
  betaBlockerStartedBeforeAlphaBlocker: boolean;
}

export interface HypertensiveEmergencyResult {
  id?: number;
  patientId: number;
  emergencyPhenotype: string;
  currentMapMmhg: number;
  targetSbpCeilingMmhg: number;
  targetMapFloor1HrMmhg: number;
  sequenceSafetyViolation: boolean;
  firstLineAgent: string;
  hypertensionDirectives: string[];
}

export class HypertensiveEmergencyTargetsService {
  public static evaluateEmergency(input: HypertensiveEmergencyInput): HypertensiveEmergencyResult {
    const directives: string[] = [];
    const currentMapMmhg = Math.round((input.systolicBpMmhg + 2 * input.diastolicBpMmhg) / 3);
    const maxSafeDrop25PctMap = Math.round(currentMapMmhg * 0.75);

    let targetSbpCeilingMmhg = 160;
    let targetMapFloor1HrMmhg = maxSafeDrop25PctMap;
    let sequenceSafetyViolation = false;
    let firstLineAgent = 'Nicardipine 5-15 mg/h IV or Clevidipine 1-16 mg/h IV';

    switch (input.emergencyPhenotype) {
      case 'ACUTE_AORTIC_DISSECTION':
        targetSbpCeilingMmhg = 120;
        targetMapFloor1HrMmhg = 65;
        firstLineAgent = 'Esmolol IV infusion (50-200 mcg/kg/min) FIRST -> then Nicardipine / Clevidipine';
        if (input.vasodilatorStartedBeforeBetaBlocker) {
          sequenceSafetyViolation = true;
          directives.push(
            'CRITICAL SEQUENCE VIOLATION (AORTIC DISSECTION): Vasodilator started BEFORE Beta-Blocker! Unopposed vasodilation triggers reflex tachycardia and increases aortic wall shear stress (dP/dt), propagating dissection flap. Start Esmolol/Labetalol IMMEDIATELY to achieve HR < 60 bpm before titrating Nicardipine.'
          );
        }
        directives.push(
          `ANTI-IMPULSE TARGET (Within 20 min): Reduce HR < 60 bpm and SBP < 120 mmHg (current ${input.systolicBpMmhg}/${input.diastolicBpMmhg}, HR ${input.heartRateBpm}).`
        );
        break;

      case 'PHEOCHROMOCYTOMA_CRISIS':
        targetSbpCeilingMmhg = 140;
        targetMapFloor1HrMmhg = maxSafeDrop25PctMap;
        firstLineAgent = 'Phentolamine 5-15 mg IV bolus (or Nicardipine) ALPHA-BLOCKADE FIRST -> then Esmolol';
        if (input.betaBlockerStartedBeforeAlphaBlocker) {
          sequenceSafetyViolation = true;
          directives.push(
            'CRITICAL SEQUENCE VIOLATION (PHEOCHROMOCYTOMA): Beta-blocker started BEFORE Alpha-blockade! Blocks beta-2 vasodilation leaving unopposed alpha-1 catecholamine storm, causing malignant hypertension, pulmonary edema, and cardiac arrest. Administer IV Phentolamine STAT!'
          );
        }
        directives.push('Establish full alpha-adrenergic blockade prior to adding any beta-blocker for tachyarrhythmias.');
        break;

      case 'PRES_OR_ENCEPHALOPATHY':
        targetSbpCeilingMmhg = Math.round(input.systolicBpMmhg * 0.8);
        targetMapFloor1HrMmhg = maxSafeDrop25PctMap;
        firstLineAgent = 'Nicardipine 5-15 mg/h IV or Labetalol IV infusion (avoid Nitroprusside due to ICP rise)';
        directives.push(
          `PRES / HYPERTENSIVE ENCEPHALOPATHY GUARDRAIL: Lower MAP by MAX 20-25% in the first hour (do NOT drop MAP below ${maxSafeDrop25PctMap} mmHg) to preserve cerebral autoregulation and prevent watershed infarction.`
        );
        break;

      case 'ACUTE_ISCHEMIC_STROKE_TPA':
        targetSbpCeilingMmhg = 185;
        targetMapFloor1HrMmhg = maxSafeDrop25PctMap;
        firstLineAgent = 'Labetalol 10-20 mg IV push or Nicardipine 5-15 mg/h IV';
        directives.push(
          'ISCHEMIC STROKE (THROMBOLYSIS CANDIDATE): Reduce BP gently to < 185/110 mmHg prior to Alteplase/Tenecteplase and maintain < 180/105 mmHg for 24 hours post-infusion.'
        );
        break;

      case 'ACUTE_ISCHEMIC_STROKE_NO_TPA':
        targetSbpCeilingMmhg = 220;
        targetMapFloor1HrMmhg = Math.round(currentMapMmhg * 0.85);
        firstLineAgent = 'PERMISSIVE HYPERTENSION (No antihypertensive unless BP >= 220/120 mmHg)';
        directives.push(
          'ISCHEMIC STROKE (NO THROMBOLYSIS): Enforce permissive hypertension up to 220/120 mmHg to protect ischemic penumbra collateral flow. If >= 220/120, reduce by max 15% over 24h.'
        );
        break;

      case 'INTRACEREBRAL_HEMORRHAGE':
        targetSbpCeilingMmhg = 140;
        targetMapFloor1HrMmhg = 85;
        firstLineAgent = 'Nicardipine or Clevidipine IV infusion (smooth titration, avoid SBP < 130 mmHg)';
        directives.push(
          'ACUTE INTRACEREBRAL HEMORRHAGE (INTERACT2 / ATACH-2): Smoothly titrate SBP to 130-140 mmHg within 1 hour to limit hematoma expansion; avoid abrupt SBP drops > 60 mmHg or < 130 mmHg (worsens renal/cerebral ischemia).'
        );
        break;
    }

    return {
      patientId: input.patientId,
      emergencyPhenotype: input.emergencyPhenotype,
      currentMapMmhg,
      targetSbpCeilingMmhg,
      targetMapFloor1HrMmhg,
      sequenceSafetyViolation,
      firstLineAgent,
      hypertensionDirectives: directives
    };
  }

  public static async recordEvaluation(input: HypertensiveEmergencyInput): Promise<HypertensiveEmergencyResult> {
    const result = this.evaluateEmergency(input);

    const res = await query(
      `INSERT INTO hypertensive_emergency_evals (
        patient_id, emergency_phenotype, current_map_mmhg,
        target_sbp_ceiling_mmhg, sequence_safety_violation,
        first_line_agent, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.emergencyPhenotype,
        result.currentMapMmhg,
        result.targetSbpCeilingMmhg,
        result.sequenceSafetyViolation,
        result.firstLineAgent,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
