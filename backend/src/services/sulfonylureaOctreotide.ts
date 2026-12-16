import { query } from '../db';

export interface SulfonylureaOctreotideInput {
  patientId: number;
  patientWeightKg: number;
  nadirGlucoseMgDl: number;
  d50BolusesGivenCount: number;
  octreotideAlreadyStarted: boolean;
  renalImpairmentOrElderlyOrToddler: boolean;
  hoursObservedOffDextroseAndOctreotide: number;
  edDischargeRequestedNow: boolean;
}

export interface SulfonylureaOctreotideResult {
  id?: number;
  patientId: number;
  octreotideMandated: boolean;
  octreotideDoseMcg: number; // 50 mcg adult; 1.5 mcg/kg peds max 50 mcg q6h
  d50ReboundTrapAlert: boolean;
  prematureDischargeBlock: boolean;
  sulfonylureaDirectives: string[];
}

export class SulfonylureaOctreotideService {
  public static evaluateSulfonylurea(input: SulfonylureaOctreotideInput): SulfonylureaOctreotideResult {
    const directives: string[] = [];

    const octreotideMandated =
      input.nadirGlucoseMgDl < 70 || input.d50BolusesGivenCount >= 1 || input.renalImpairmentOrElderlyOrToddler;

    const octreotideDoseMcg = octreotideMandated
      ? Math.min(50, Math.round(1.5 * input.patientWeightKg))
      : 0;

    const d50ReboundTrapAlert = input.d50BolusesGivenCount >= 2 && !input.octreotideAlreadyStarted;
    const prematureDischargeBlock =
      input.edDischargeRequestedNow && input.hoursObservedOffDextroseAndOctreotide < 24;

    if (octreotideMandated) {
      directives.push(
        `STAT OCTREOTIDE ANTIDOTE MANDATED (Nadir BG ${input.nadirGlucoseMgDl} mg/dL): Administer Octreotide ${octreotideDoseMcg} mcg SC/IV q6h × 24 hours to inhibit pancreatic beta-cell insulin exocytosis. Maintain gentle D10W infusion targeting BG 100–150 mg/dL.`
      );
    } else {
      directives.push(
        'No hypoglycemia yet; admit for 24-hour serial POC glucose monitoring (sulfonylurea onset can be delayed up to 16–24 hours).'
      );
    }

    if (d50ReboundTrapAlert) {
      directives.push(
        `REPEATED D50W REBOUND INSULIN-SURGE TRAP (${input.d50BolusesGivenCount} D50W boluses without Octreotide): STOP giving isolated D50W boluses! Hyperglycemic spikes trigger massive endogenous insulin surges causing worse refractory rebound hypoglycemia — initiate Octreotide immediately.`
      );
    }

    if (prematureDischargeBlock) {
      directives.push(
        `PREMATURE DISCHARGE BLOCK (Observed ${input.hoursObservedOffDextroseAndOctreotide}h < 24h): DO NOT DISCHARGE! Sulfonylureas (especially glyburide/glipizide in CKD or pediatric ingestions) require >= 24 hours of inpatient euglycemia off IV dextrose and >= 12–24 hours post-last Octreotide dose.`
      );
    }

    return {
      patientId: input.patientId,
      octreotideMandated,
      octreotideDoseMcg,
      d50ReboundTrapAlert,
      prematureDischargeBlock,
      sulfonylureaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: SulfonylureaOctreotideInput
  ): Promise<SulfonylureaOctreotideResult> {
    const result = this.evaluateSulfonylurea(input);

    const res = await query(
      `INSERT INTO sulfonylurea_octreotide_logs (
        patient_id, nadir_glucose_mg_dl, octreotide_mandated,
        d50_rebound_trap_alert, premature_discharge_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.nadirGlucoseMgDl,
        result.octreotideMandated,
        result.d50ReboundTrapAlert,
        result.prematureDischargeBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
