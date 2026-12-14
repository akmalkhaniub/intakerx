import { query } from '../db';

export type HyperkalemiaEcgStage =
  | 'NONE'
  | 'PEAKED_T'
  | 'PR_PROLONGATION_FLATTENED_P'
  | 'WIDENED_QRS'
  | 'SINE_WAVE_OR_ARREST';

export interface HyperkalemiaCardioprotectionInput {
  patientId: number;
  serumPotassiumMeqL: number;
  ecgStage: HyperkalemiaEcgStage;
  centralLineAvailable: boolean;
  calciumChlorideOrdered: boolean;
  baselineGlucoseMgDl: number;
  egfrMlMin: number; // < 30 ESRD/CKD4-5 high insulin hypoglycemia risk
  kayexalateOrdered: boolean;
  anuricOrEsrd: boolean;
}

export interface HyperkalemiaCardioprotectionResult {
  id?: number;
  patientId: number;
  ivCalciumMandated: boolean;
  recommendedCalciumOrder: string;
  peripheralCacl2ExtravasationBlock: boolean;
  recommendedInsulinUnits: number; // 5 units if glucose <250 or eGFR <30; else 10 units
  recommendedDextroseGrams: number; // 50g if glucose <250; 25g if 250-300; 0 if >300
  insulinHypoglycemiaGuard: boolean;
  kayexalateNecrosisBlock: boolean;
  emergentDialysisIndicated: boolean;
  hyperkalemiaDirectives: string[];
}

export class HyperkalemiaCardioprotectionService {
  public static evaluateHyperkalemia(input: HyperkalemiaCardioprotectionInput): HyperkalemiaCardioprotectionResult {
    const directives: string[] = [];

    const hasEcgChanges = input.ecgStage !== 'NONE';
    const ivCalciumMandated = hasEcgChanges || input.serumPotassiumMeqL >= 6.5;

    const peripheralCacl2ExtravasationBlock =
      input.calciumChlorideOrdered &&
      !input.centralLineAvailable &&
      input.ecgStage !== 'SINE_WAVE_OR_ARREST';

    let recommendedCalciumOrder = 'None — no ECG changes and K+ < 6.5 mEq/L';
    if (ivCalciumMandated) {
      if (input.centralLineAvailable || input.ecgStage === 'SINE_WAVE_OR_ARREST') {
        recommendedCalciumOrder = 'Calcium Chloride 10% 1 g IV over 2–5 min (central line / arrest; 3x elemental Ca2+)';
      } else {
        recommendedCalciumOrder = 'Calcium Gluconate 10% 2–3 g IV over 5 min via peripheral IV (repeat q5–10 min until QRS narrows)';
      }
      directives.push(
        `STAT MEMBRANE STABILIZATION (K+ ${input.serumPotassiumMeqL} mEq/L, ECG: ${input.ecgStage}): ${recommendedCalciumOrder}. Calcium stabilizes myocardium within 1–3 minutes but does NOT lower serum K+.`
      );
    }

    if (peripheralCacl2ExtravasationBlock) {
      directives.push(
        'PERIPHERAL CALCIUM CHLORIDE EXTRAVASATION BLOCK: Do NOT infuse 10% Calcium Chloride via peripheral IV outside active cardiac arrest (causes severe skin/tissue necrosis) — switch to IV Calcium Gluconate 10%.'
      );
    }

    const insulinHypoglycemiaGuard = input.baselineGlucoseMgDl < 250 || input.egfrMlMin < 30;
    const recommendedInsulinUnits = insulinHypoglycemiaGuard ? 5 : 10;
    const recommendedDextroseGrams =
      input.baselineGlucoseMgDl < 250 ? 50 : input.baselineGlucoseMgDl <= 300 ? 25 : 0;

    if (input.serumPotassiumMeqL >= 5.5 || hasEcgChanges) {
      directives.push(
        `INTRACELLULAR SHIFT: Regular Insulin ${recommendedInsulinUnits} units IV + Dextrose ${recommendedDextroseGrams} g IV (${insulinHypoglycemiaGuard ? 'REDUCED 5-UNIT RENAL/LOW-GLUCOSE PROTOCOL to prevent severe delayed hypoglycemia' : 'standard 10-unit protocol'}) + Albuterol 10–20 mg nebulized. Check POC glucose q30–60 min x 4–6h.`
      );
    }

    const kayexalateNecrosisBlock = input.kayexalateOrdered;
    if (kayexalateNecrosisBlock) {
      directives.push(
        'COLONIC NECROSIS BLOCK: STOP KAYEXALATE (Sodium Polystyrene Sulfonate)! Associated with fatal intestinal necrosis and slow/unreliable onset — use Sodium Zirconium Cyclosilicate (Lokelma 10 g TID) or Patiromer instead.'
      );
    }

    const emergentDialysisIndicated =
      input.anuricOrEsrd && (input.serumPotassiumMeqL >= 6.0 || hasEcgChanges);
    if (emergentDialysisIndicated) {
      directives.push(
        'EMERGENT HEMODIALYSIS MANDATED: Anuric/ESRD patient with dangerous hyperkalemia — activate Nephrology STAT for low-K+ dialysate HD (definitive elimination).'
      );
    }

    return {
      patientId: input.patientId,
      ivCalciumMandated,
      recommendedCalciumOrder,
      peripheralCacl2ExtravasationBlock,
      recommendedInsulinUnits,
      recommendedDextroseGrams,
      insulinHypoglycemiaGuard,
      kayexalateNecrosisBlock,
      emergentDialysisIndicated,
      hyperkalemiaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: HyperkalemiaCardioprotectionInput
  ): Promise<HyperkalemiaCardioprotectionResult> {
    const result = this.evaluateHyperkalemia(input);

    const res = await query(
      `INSERT INTO hyperkalemia_cardioprotection_logs (
        patient_id, serum_potassium_meq_l, iv_calcium_mandated,
        peripheral_cacl2_block, insulin_hypoglycemia_guard, kayexalate_necrosis_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        input.serumPotassiumMeqL,
        result.ivCalciumMandated,
        result.peripheralCacl2ExtravasationBlock,
        result.insulinHypoglycemiaGuard,
        result.kayexalateNecrosisBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
