import { query } from '../db';

export interface HydrofluoricAcidCalciumInput {
  patientId: number;
  hfConcentrationPct: number; // >= 50% high-grade industrial HF
  tbsaBurnPct: number; // >= 2% with >=50% HF or >= 5% any HF = lethal systemic risk
  inhalationalOrIngestionExposure: boolean;
  ionizedCalciumMmolL: number; // < 1.0 critical hypocalcemia
  qtcMs: number; // >= 500 ms impending torsades/VF
  subqOrIaCalciumChlorideOrdered: boolean; // LETHAL digital necrosis; must use Ca Gluconate
  refractoryDigitalPain: boolean;
}

export interface HydrofluoricAcidCalciumResult {
  id?: number;
  patientId: number;
  systemicVfRiskHigh: boolean;
  ivCalciumGluconateStatMandated: boolean;
  intraArterialCalciumIndicated: boolean;
  subqCacl2NecrosisBlock: boolean;
  magnesiumAndPotassiumGuard: boolean;
  hfDirectives: string[];
}

export class HydrofluoricAcidCalciumService {
  public static evaluateHfBurn(input: HydrofluoricAcidCalciumInput): HydrofluoricAcidCalciumResult {
    const directives: string[] = [];

    const systemicVfRiskHigh =
      (input.hfConcentrationPct >= 50 && input.tbsaBurnPct >= 2) ||
      input.tbsaBurnPct >= 5 ||
      input.inhalationalOrIngestionExposure ||
      input.ionizedCalciumMmolL < 1.0 ||
      input.qtcMs >= 500;

    const ivCalciumGluconateStatMandated = systemicVfRiskHigh;
    const intraArterialCalciumIndicated = input.refractoryDigitalPain;
    const subqCacl2NecrosisBlock = input.subqOrIaCalciumChlorideOrdered;
    const magnesiumAndPotassiumGuard = systemicVfRiskHigh;

    if (ivCalciumGluconateStatMandated) {
      directives.push(
        `CRITICAL SYSTEMIC FLUORIDE TOXICITY / VF RISK (HF ${input.hfConcentrationPct}%, TBSA ${input.tbsaBurnPct}%, iCa ${input.ionizedCalciumMmolL} mmol/L, QTc ${input.qtcMs} ms): Place on continuous defibrillator pads, irrigate copiously, apply 2.5% Calcium Gluconate gel, and give STAT IV Calcium Gluconate 10% 10–20 mL (1–2 g) repeating q5–10 min to normalize QTc and iCa.`
      );
    } else {
      directives.push(
        `Localized low-concentration HF exposure (${input.hfConcentrationPct}%, TBSA ${input.tbsaBurnPct}%): Irrigate 15–30 min and massage 2.5% Calcium Gluconate gel into skin until pain resolves; obtain baseline ECG and ionized calcium.`
      );
    }

    if (intraArterialCalciumIndicated) {
      directives.push(
        'INTRA-ARTERIAL CALCIUM GLUCONATE INDICATED: For severe refractory hand/digital pain, infuse 10 mL of 10% Calcium Gluconate in 40 mL D5W via radial/brachial arterial catheter over 4 hours (avoids compartment pressure of digital infiltration).'
      );
    }

    if (subqCacl2NecrosisBlock) {
      directives.push(
        'DIGITAL NECROSIS BLOCK: STOP CALCIUM CHLORIDE FOR SUBCUTANEOUS OR INTRA-ARTERIAL USE! Calcium Chloride causes catastrophic tissue necrosis and vasospasm — ONLY Calcium Gluconate 10% may be used topically, subcutaneously, or intra-arterially.'
      );
    }

    if (magnesiumAndPotassiumGuard) {
      directives.push(
        'MAGNESIUM CHELATION & HYPERKALEMIA GUARD: Co-administer IV Magnesium Sulfate 2–4 g (fluoride chelates Mg2+ causing refractory VF) and monitor serum K+ closely (fluoride inhibits Na+/K+-ATPase causing sudden hyperkalemia).'
      );
    }

    return {
      patientId: input.patientId,
      systemicVfRiskHigh,
      ivCalciumGluconateStatMandated,
      intraArterialCalciumIndicated,
      subqCacl2NecrosisBlock,
      magnesiumAndPotassiumGuard,
      hfDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: HydrofluoricAcidCalciumInput
  ): Promise<HydrofluoricAcidCalciumResult> {
    const result = this.evaluateHfBurn(input);

    const res = await query(
      `INSERT INTO hydrofluoric_acid_logs (
        patient_id, hf_concentration_pct, systemic_vf_risk_high,
        subq_cacl2_necrosis_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        input.hfConcentrationPct,
        result.systemicVfRiskHigh,
        result.subqCacl2NecrosisBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
