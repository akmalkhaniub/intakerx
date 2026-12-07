import { query } from '../db';

export interface HypercalcemicCrisisInput {
  patientId: number;
  measuredCalciumMgDl: number;
  serumAlbuminGDl: number;
  creatinineClearanceMlMin: number; // < 30 blocks Zoledronic acid -> Denosumab
  encephalopathyOrShortQtc: boolean;
  volumeOverloadOrHeartFailure: boolean;
  loopDiureticOrderedWithoutOverload: boolean;
  granulomatousOrLymphomaEtiology: boolean;
}

export interface HypercalcemicCrisisResult {
  id?: number;
  patientId: number;
  correctedCalciumMgDl: number;
  crisisSeverityTier: 'MILD' | 'MODERATE' | 'SEVERE_HYPERCALCEMIC_CRISIS';
  calcitoninIndicated: boolean;
  bisphosphonateRenalBlocked: boolean;
  denosumabPreferred: boolean;
  emergentHdIndicated: boolean;
  loopDiureticHazardAlert: boolean;
  metabolicDirectives: string[];
}

export class HypercalcemicCrisisRescueService {
  public static evaluateHypercalcemia(input: HypercalcemicCrisisInput): HypercalcemicCrisisResult {
    const directives: string[] = [];

    // Corrected Calcium = Measured Ca + 0.8 * (4.0 - Albumin)
    const correctedCalciumMgDl = Number(
      (input.measuredCalciumMgDl + 0.8 * (4.0 - input.serumAlbuminGDl)).toFixed(1)
    );

    let crisisSeverityTier: HypercalcemicCrisisResult['crisisSeverityTier'] = 'MILD';
    if (correctedCalciumMgDl >= 14.0 || input.encephalopathyOrShortQtc) {
      crisisSeverityTier = 'SEVERE_HYPERCALCEMIC_CRISIS';
    } else if (correctedCalciumMgDl >= 12.0) {
      crisisSeverityTier = 'MODERATE';
    }

    const calcitoninIndicated = crisisSeverityTier === 'SEVERE_HYPERCALCEMIC_CRISIS';
    const bisphosphonateRenalBlocked = input.creatinineClearanceMlMin < 30;
    const denosumabPreferred = bisphosphonateRenalBlocked && crisisSeverityTier !== 'MILD';
    const emergentHdIndicated = correctedCalciumMgDl >= 18.0 || (crisisSeverityTier === 'SEVERE_HYPERCALCEMIC_CRISIS' && input.creatinineClearanceMlMin < 15);
    const loopDiureticHazardAlert = input.loopDiureticOrderedWithoutOverload && !input.volumeOverloadOrHeartFailure;

    // Tier 1: Immediate Saline + Calcitonin
    if (crisisSeverityTier === 'SEVERE_HYPERCALCEMIC_CRISIS') {
      directives.push(
        `TIER 1 IMMEDIATE (0-6h, Corrected Ca ${correctedCalciumMgDl} mg/dL): Aggressive 0.9% NaCl at 200-300 mL/h targeting UO 100-150 mL/h + Calcitonin 4 IU/kg IM/SC q12h (rapid 1-2 mg/dL drop in 4-6h; tachyphylaxis develops by 48h).`
      );
    }

    // Tier 2: Bisphosphonate vs Renally-Safe Denosumab
    if (denosumabPreferred) {
      directives.push(
        `TIER 2 RENAL GUARDRAIL (CrCl ${input.creatinineClearanceMlMin} mL/min < 30): Zoledronic Acid BLOCKED due to acute tubular necrosis risk! Administer Denosumab 120 mg SC (renally cleared-independent RANKL inhibitor; monitor for delayed hypocalcemia).`
      );
    } else if (crisisSeverityTier !== 'MILD') {
      directives.push(
        'TIER 2 DEFINITIVE (24-72h): Administer Zoledronic Acid 4 mg IV over 15-30 min (or Pamidronate 60-90 mg IV) to achieve durable osteoclastic blockade.'
      );
    }

    // Loop Diuretic Guardrail
    if (loopDiureticHazardAlert) {
      directives.push(
        'LOOP DIURETIC GUARDRAIL: HOLD FUROSEMIDE! Routine loop diuretics in non-overloaded hypercalcemia worsen volume depletion and paradoxically worsen calcium reabsorption. Reserve Furosemide strictly for overt pulmonary edema/volume overload.'
      );
    }

    if (input.granulomatousOrLymphomaEtiology) {
      directives.push('CALCITRIOL-MEDIATED HYPERCALCEMIA (Lymphoma/Sarcoid): Add Hydrocortisone 200-400 mg/day IV (or Prednisone 40-60 mg/day) to suppress 1-alpha-hydroxylase.');
    }

    if (emergentHdIndicated) {
      directives.push(
        `EMERGENT LOW-CALCIUM HEMODIALYSIS MANDATED (Corrected Ca ${correctedCalciumMgDl} mg/dL): Activate Nephrology STAT for calcium-free/low-calcium dialysate hemodialysis.`
      );
    }

    return {
      patientId: input.patientId,
      correctedCalciumMgDl,
      crisisSeverityTier,
      calcitoninIndicated,
      bisphosphonateRenalBlocked,
      denosumabPreferred,
      emergentHdIndicated,
      loopDiureticHazardAlert,
      metabolicDirectives: directives
    };
  }

  public static async recordEvaluation(input: HypercalcemicCrisisInput): Promise<HypercalcemicCrisisResult> {
    const result = this.evaluateHypercalcemia(input);

    const res = await query(
      `INSERT INTO hypercalcemic_crisis_logs (
        patient_id, corrected_calcium_mg_dl, crisis_severity_tier,
        bisphosphonate_renal_blocked, denosumab_preferred, emergent_hd_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.correctedCalciumMgDl,
        result.crisisSeverityTier,
        result.bisphosphonateRenalBlocked,
        result.denosumabPreferred,
        result.emergentHdIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
