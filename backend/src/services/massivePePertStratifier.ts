import { query } from '../db';

export interface MassivePePertInput {
  patientId: number;
  ageYears: number;
  activeCancer: boolean;
  chronicCardiopulmonaryDisease: boolean;
  heartRateBpm: number;
  systolicBpMmhg: number;
  spo2Pct: number;
  onVasopressorsOrArrest: boolean;
  rvToLvRatio: number; // >= 0.9 indicates RV strain
  troponinElevated: boolean;
  bnpElevated: boolean;
  absoluteBleedingContraindication: boolean;
  fluidBolusGivenMl: number;
}

export interface MassivePePertResult {
  id?: number;
  patientId: number;
  spesiScore: number; // 0-6
  shockIndex: number;
  peRiskCategory: 'LOW_RISK' | 'INTERMEDIATE_LOW' | 'INTERMEDIATE_HIGH_SUBMASSIVE' | 'HIGH_RISK_MASSIVE';
  rvStrainPresent: boolean;
  reperfusionStrategy: string;
  rvFluidCautionAlert: boolean;
  pertDirectives: string[];
}

export class MassivePePertStratifierService {
  public static evaluatePe(input: MassivePePertInput): MassivePePertResult {
    const directives: string[] = [];

    // 1. Simplified PESI (sPESI) 0-6
    let spesi = 0;
    if (input.ageYears > 80) spesi++;
    if (input.activeCancer) spesi++;
    if (input.chronicCardiopulmonaryDisease) spesi++;
    if (input.heartRateBpm >= 110) spesi++;
    if (input.systolicBpMmhg < 100) spesi++;
    if (input.spo2Pct < 90) spesi++;

    // 2. Shock Index
    const shockIndex = input.systolicBpMmhg > 0
      ? Number((input.heartRateBpm / input.systolicBpMmhg).toFixed(2))
      : 9.99;

    const rvStrainPresent = input.rvToLvRatio >= 0.9;
    const biomarkerPositive = input.troponinElevated || input.bnpElevated;

    // 3. ESC / AHA Risk Stratification
    let peRiskCategory: MassivePePertResult['peRiskCategory'] = 'LOW_RISK';
    let reperfusionStrategy = 'Anticoagulation Alone (DOAC or LMWH)';

    if (input.onVasopressorsOrArrest || input.systolicBpMmhg < 90) {
      peRiskCategory = 'HIGH_RISK_MASSIVE';
      if (input.absoluteBleedingContraindication) {
        reperfusionStrategy = 'Emergent Mechanical Thrombectomy (Inari FlowTriever / Penumbra) + VA-ECMO Standby';
        directives.push(
          'HIGH-RISK MASSIVE PE WITH BLEEDING CONTRAINDICATION: Systemic tPA prohibited! Activate PERT STAT for percutaneous large-bore mechanical thrombectomy and VA-ECMO cannulation standby.'
        );
      } else {
        reperfusionStrategy = 'STAT Systemic Thrombolysis (Alteplase 100 mg IV over 2h; or 50 mg IV bolus in cardiac arrest)';
        directives.push(
          `HIGH-RISK MASSIVE PE (SBP ${input.systolicBpMmhg} mmHg, Shock Index ${shockIndex}): Activate PERT & administer STAT Systemic Thrombolysis (Alteplase 100 mg IV / Tenecteplase) + unfractionated heparin.`
        );
      }
    } else if (spesi >= 1 && rvStrainPresent && biomarkerPositive) {
      peRiskCategory = 'INTERMEDIATE_HIGH_SUBMASSIVE';
      reperfusionStrategy = 'Unfractionated Heparin + ICU Telemetry + PERT Evaluation for Catheter-Directed Therapy';
      directives.push(
        `INTERMEDIATE-HIGH (SUBMASSIVE) PE (sPESI ${spesi}, RV/LV ${input.rvToLvRatio}, +Biomarker): Admit to ICU, start UFH infusion, and mobilize PERT for catheter-directed thrombolysis/thrombectomy if clinical deterioration occurs.`
      );
    } else if (spesi >= 1 || rvStrainPresent || biomarkerPositive) {
      peRiskCategory = 'INTERMEDIATE_LOW';
      reperfusionStrategy = 'Therapeutic Anticoagulation (LMWH/UFH) + Monitored Telemetry Bed';
      directives.push(`Intermediate-Low Risk PE (sPESI ${spesi}): Initiate therapeutic anticoagulation and monitor for hemodynamic drift.`);
    } else {
      directives.push('Low-Risk PE (sPESI 0, no RV strain): Eligible for direct oral anticoagulation (DOAC) and early discharge pathway.');
    }

    // 4. RV Preload / Interventricular Dependence Guardrail
    const rvFluidCautionAlert = (rvStrainPresent || peRiskCategory === 'HIGH_RISK_MASSIVE') && input.fluidBolusGivenMl > 500;
    if (rvFluidCautionAlert) {
      directives.push(
        `RV OVERDISTENSION GUARDRAIL (${input.fluidBolusGivenMl} mL given): STOP aggressive IV fluid boluses! Excess preload distends the failing RV, bowing the interventricular septum into the LV and causing obstructive collapse. Use Norepinephrine early to maintain RV coronary perfusion pressure.`
      );
    }

    if (shockIndex >= 1.0 && peRiskCategory !== 'HIGH_RISK_MASSIVE') {
      directives.push(`ELEVATED SHOCK INDEX (${shockIndex} >= 1.0): High risk of imminent decompensation; avoid endotracheal intubation unless absolutely mandatory (positive pressure abolishes RV venous return).`);
    }

    return {
      patientId: input.patientId,
      spesiScore: spesi,
      shockIndex,
      peRiskCategory,
      rvStrainPresent,
      reperfusionStrategy,
      rvFluidCautionAlert,
      pertDirectives: directives
    };
  }

  public static async recordEvaluation(input: MassivePePertInput): Promise<MassivePePertResult> {
    const result = this.evaluatePe(input);

    const res = await query(
      `INSERT INTO massive_pe_pert_evals (
        patient_id, spesi_score, shock_index, pe_risk_category,
        reperfusion_strategy, rv_fluid_caution_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.spesiScore,
        result.shockIndex,
        result.peRiskCategory,
        result.reperfusionStrategy,
        result.rvFluidCautionAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
