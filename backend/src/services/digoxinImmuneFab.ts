import { query } from '../db';

export interface DigoxinImmuneFabInput {
  patientId: number;
  digoxinLevelNgMl?: number;
  patientWeightKg: number;
  serumPotassiumMeqL: number; // > 5.0 => DigiFab mandated
  lifeThreateningArrhythmiaOrAvBlock: boolean;
  acuteUnknownIngestionArrest: boolean;
  ivCalciumOrderedForHyperkalemia: boolean;
}

export interface DigoxinImmuneFabResult {
  id?: number;
  patientId: number;
  digifabMandated: boolean;
  digifabVialsRequired: number;
  stoneHeartCalciumCaution: boolean;
  digoxinDirectives: string[];
}

export class DigoxinImmuneFabService {
  public static evaluateDigoxin(input: DigoxinImmuneFabInput): DigoxinImmuneFabResult {
    const directives: string[] = [];

    const digifabMandated =
      input.lifeThreateningArrhythmiaOrAvBlock ||
      input.serumPotassiumMeqL > 5.0 ||
      input.acuteUnknownIngestionArrest ||
      (input.digoxinLevelNgMl !== undefined && input.digoxinLevelNgMl >= 10.0);

    let digifabVialsRequired = 0;
    if (digifabMandated) {
      if (input.acuteUnknownIngestionArrest) {
        digifabVialsRequired = 10; // 10-20 vials empiric in acute arrest
      } else if (input.digoxinLevelNgMl !== undefined && input.digoxinLevelNgMl > 0) {
        // Vials = ceil((Digoxin ng/mL * Weight kg) / 100)
        digifabVialsRequired = Math.max(1, Math.ceil((input.digoxinLevelNgMl * input.patientWeightKg) / 100));
      } else {
        digifabVialsRequired = 6; // chronic empiric
      }
      directives.push(
        `STAT DIGOXIN IMMUNE FAB (DigiFab) MANDATED: Administer ${digifabVialsRequired} vials IV over 30 min (or IV push in cardiac arrest). Note: standard total serum digoxin assays become uninterpretable after Fab administration.`
      );
    } else {
      directives.push('No immediate DigiFab criteria met; hold digoxin, correct hypokalemia/hypomagnesemia, and maintain continuous telemetry.');
    }

    if (input.serumPotassiumMeqL > 5.0) {
      directives.push(
        `CRITICAL HYPERKALEMIA (K+ ${input.serumPotassiumMeqL} > 5.0 mEq/L): Marker of severe Na+/K+-ATPase poisoning carrying ~90% mortality without DigiFab! Treat with DigiFab + Insulin/Dextrose.`
      );
    }

    const stoneHeartCalciumCaution = digifabMandated && input.ivCalciumOrderedForHyperkalemia;
    if (stoneHeartCalciumCaution) {
      directives.push(
        'IV CALCIUM CAUTION ("Stone Heart" Risk): Prioritize STAT DigiFab and Insulin/Dextrose over IV Calcium for digoxin-induced hyperkalemia whenever DigiFab is immediately available.'
      );
    }

    return {
      patientId: input.patientId,
      digifabMandated,
      digifabVialsRequired,
      stoneHeartCalciumCaution,
      digoxinDirectives: directives
    };
  }

  public static async recordEvaluation(input: DigoxinImmuneFabInput): Promise<DigoxinImmuneFabResult> {
    const result = this.evaluateDigoxin(input);

    const res = await query(
      `INSERT INTO digoxin_immune_fab_logs (
        patient_id, digoxin_level_ng_ml, serum_potassium_meq_l,
        digifab_vials_required, digifab_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.digoxinLevelNgMl ?? null,
        input.serumPotassiumMeqL,
        result.digifabVialsRequired,
        result.digifabMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
