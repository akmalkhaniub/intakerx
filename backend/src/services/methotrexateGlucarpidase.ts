import { query } from '../db';

export interface MethotrexateGlucarpidaseInput {
  patientId: number;
  patientWeightKg: number;
  hoursPostInfusion: 24 | 48 | 72;
  serumMtxUmolL: number; // >=10 at 24h, >=1.0 at 48h, >=0.1 at 72h = delayed clearance
  creatinineRiseGe50PctOrAki: boolean;
  urinePh: number; // must be >= 7.0 to prevent crystal nephropathy
  folicAcidOrderedInsteadOfLeucovorin: boolean;
  nsaidOrPpiOrTmpSmxOrdered: boolean;
}

export interface MethotrexateGlucarpidaseResult {
  id?: number;
  patientId: number;
  delayedClearancePresent: boolean;
  highDoseLeucovorinMandated: boolean;
  glucarpidaseMandated: boolean;
  glucarpidaseDoseUnits: number; // 50 units/kg IV single dose
  urinaryAlkalinizationNeeded: boolean;
  folicAcidSubstitutionBlock: boolean;
  nephrotoxicClearanceBlock: boolean;
  mtxDirectives: string[];
}

export class MethotrexateGlucarpidaseService {
  public static evaluateMethotrexate(input: MethotrexateGlucarpidaseInput): MethotrexateGlucarpidaseResult {
    const directives: string[] = [];

    const delayedClearancePresent =
      (input.hoursPostInfusion === 24 && input.serumMtxUmolL >= 10.0) ||
      (input.hoursPostInfusion === 48 && input.serumMtxUmolL >= 1.0) ||
      (input.hoursPostInfusion === 72 && input.serumMtxUmolL >= 0.1);

    const highDoseLeucovorinMandated = delayedClearancePresent || input.creatinineRiseGe50PctOrAki;
    const glucarpidaseMandated = delayedClearancePresent && input.creatinineRiseGe50PctOrAki;
    const glucarpidaseDoseUnits = glucarpidaseMandated ? Math.round(50 * input.patientWeightKg) : 0;
    const urinaryAlkalinizationNeeded = input.urinePh < 7.0;
    const folicAcidSubstitutionBlock = input.folicAcidOrderedInsteadOfLeucovorin;
    const nephrotoxicClearanceBlock = input.nsaidOrPpiOrTmpSmxOrdered;

    if (glucarpidaseMandated) {
      directives.push(
        `STAT GLUCARPIDASE (VORAXAZE) MANDATED (MTX ${input.serumMtxUmolL} µmol/L at ${input.hoursPostInfusion}h + AKI): Administer ${glucarpidaseDoseUnits} units (50 units/kg) IV over 5 minutes — rapidly hydrolyzes >95% of plasma MTX into inactive DAMPA.`
      );
      directives.push(
        'LEUCOVORIN 2-HOUR SEPARATION GUARD: Do NOT administer IV Leucovorin within 2 hours before or after Glucarpidase (Glucarpidase also cleaves Leucovorin); resume high-dose IV Leucovorin 2 hours post-dose and use HPLC assay (immunoassays cross-react with DAMPA for 48h).'
      );
    } else if (highDoseLeucovorinMandated) {
      directives.push(
        `HIGH-DOSE IV LEUCOVORIN (FOLINIC ACID) RESCUE MANDATED (MTX ${input.serumMtxUmolL} µmol/L at ${input.hoursPostInfusion}h): Escalate IV Leucovorin to 100 mg/m² q6h (bypassing DHFR block) and trend MTX/Cr q12–24h until MTX < 0.05 µmol/L.`
      );
    } else {
      directives.push(
        `MTX clearance within expected nomogram (${input.serumMtxUmolL} µmol/L at ${input.hoursPostInfusion}h); continue standard Leucovorin rescue and hydration.`
      );
    }

    if (urinaryAlkalinizationNeeded) {
      directives.push(
        `URINARY ALKALINIZATION MANDATED (Urine pH ${input.urinePh} < 7.0): Infuse isotonic IV Sodium Bicarbonate + aggressive IV hydration (2.5–3 L/m²/day) to maintain Urine pH >= 7.0 (increases MTX solubility 10-fold and prevents crystal AKI).`
      );
    }

    if (folicAcidSubstitutionBlock) {
      directives.push(
        'FATAL ANTIDOTE SUBSTITUTION BLOCK: STOP PLAIN FOLIC ACID — SWITCH TO IV LEUCOVORIN (FOLINIC ACID)! Methotrexate irreversibly blocks DHFR, so plain Folic Acid CANNOT be activated to tetrahydrofolate.'
      );
    }

    if (nephrotoxicClearanceBlock) {
      directives.push(
        'MTX CLEARANCE INTERACTION BLOCK: HOLD ALL NSAIDs, PPIs, PENICILLINS & TMP-SMX! These agents block renal tubular secretion of Methotrexate (OAT3/MRP2) or cause synergistic fatal bone marrow aplasia.'
      );
    }

    return {
      patientId: input.patientId,
      delayedClearancePresent,
      highDoseLeucovorinMandated,
      glucarpidaseMandated,
      glucarpidaseDoseUnits,
      urinaryAlkalinizationNeeded,
      folicAcidSubstitutionBlock,
      nephrotoxicClearanceBlock,
      mtxDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: MethotrexateGlucarpidaseInput
  ): Promise<MethotrexateGlucarpidaseResult> {
    const result = this.evaluateMethotrexate(input);

    const res = await query(
      `INSERT INTO methotrexate_glucarpidase_logs (
        patient_id, serum_mtx_umol_l, glucarpidase_mandated,
        folic_acid_substitution_block, nephrotoxic_clearance_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.serumMtxUmolL,
        result.glucarpidaseMandated,
        result.folicAcidSubstitutionBlock,
        result.nephrotoxicClearanceBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
