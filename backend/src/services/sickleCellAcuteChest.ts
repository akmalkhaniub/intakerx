import { query } from '../db';

export interface SickleCellAcsInput {
  patientId: number;
  hemoglobinGDl: number;
  targetHbOrderedGDl: number;
  spo2Pct: number;
  multilobarInfiltrates: boolean;
  priorSimpleTransfusionFailed: boolean;
  rapidHemoglobinDrop: boolean;
  severeHypoxemiaOrIntubated: boolean;
}

export interface SickleCellAcsResult {
  id?: number;
  patientId: number;
  exchangeTransfusionIndicated: boolean;
  simpleTransfusionIndicated: boolean;
  hyperviscosityHazardAlert: boolean;
  targetHbsPct: number;
  hematologyAcsDirectives: string[];
}

export class SickleCellAcuteChestService {
  public static evaluateAcs(input: SickleCellAcsInput): SickleCellAcsResult {
    const directives: string[] = [];

    // 1. Automated Red Cell Exchange (Erythrocytapheresis) Indications
    const exchangeTransfusionIndicated =
      input.severeHypoxemiaOrIntubated ||
      input.spo2Pct < 90 ||
      input.multilobarInfiltrates ||
      input.priorSimpleTransfusionFailed ||
      input.hemoglobinGDl >= 9.0; // simple transfusion at Hb >= 9 risks hyperviscosity!

    const simpleTransfusionIndicated = !exchangeTransfusionIndicated && input.hemoglobinGDl < 9.0;

    // 2. Hyperviscosity Guardrail (Hb > 10.5 g/dL in SCD precipitates stroke / vaso-occlusion)
    const hyperviscosityHazardAlert = input.targetHbOrderedGDl > 10.5 || input.hemoglobinGDl > 10.5;

    if (hyperviscosityHazardAlert) {
      directives.push(
        `SICKLE HYPERVISCOSITY STROKE GUARDRAIL (Target Hb ${input.targetHbOrderedGDl} g/dL > 10.5 g/dL): NEVER transfuse Sickle Cell patients above Hb 10.0-10.5 g/dL! Hyperviscosity acutely precipitates ischemic stroke and worsening vaso-occlusion.`
      );
    }

    if (exchangeTransfusionIndicated) {
      directives.push(
        'EMERGENT AUTOMATED RED CELL EXCHANGE (ERYTHROCYTAPHERESIS) MANDATED: Severe Acute Chest Syndrome or baseline Hb >= 9.0 g/dL. Activate Apheresis STAT targeting post-exchange HbS < 30% and Hb 9.5-10.0 g/dL (use Rh/Kell phenotypically matched, leukoreduced, HbS-negative units).'
      );
    } else if (simpleTransfusionIndicated) {
      directives.push(
        `SIMPLE PRBC TRANSFUSION INDICATED (Baseline Hb ${input.hemoglobinGDl} g/dL): Transfuse phenotypically matched (C, E, K) HbS-negative PRBCs to target Hb 9.0-10.0 g/dL (do NOT exceed 10.0 g/dL).`
      );
    }

    directives.push(
      'MANDATORY ACS SUPPORTIVE BUNDLE: 1) Dual Empiric Antibiotics (Ceftriaxone + Azithromycin for atypical & encapsulated pathogens). 2) Incentive Spirometry q2h + scheduled multimodal opioid analgesia (avoid respiratory depression). 3) Euvolemic hypotonic/balanced fluids (avoid pulmonary edema).'
    );

    return {
      patientId: input.patientId,
      exchangeTransfusionIndicated,
      simpleTransfusionIndicated,
      hyperviscosityHazardAlert,
      targetHbsPct: 30,
      hematologyAcsDirectives: directives
    };
  }

  public static async recordEvaluation(input: SickleCellAcsInput): Promise<SickleCellAcsResult> {
    const result = this.evaluateAcs(input);

    const res = await query(
      `INSERT INTO sickle_cell_acs_logs (
        patient_id, hemoglobin_g_dl, exchange_transfusion_indicated,
        hyperviscosity_hazard_alert, target_hbs_pct, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.hemoglobinGDl,
        result.exchangeTransfusionIndicated,
        result.hyperviscosityHazardAlert,
        result.targetHbsPct,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
