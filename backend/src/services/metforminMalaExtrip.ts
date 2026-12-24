import { query } from '../db';

export interface MetforminMalaExtripInput {
  patientId: number;
  serumLactateMmolL: number; // > 20 recommended; 15-20 suggested with AKI/liver failure
  arterialPh: number; // <= 7.0 recommended; 7.0-7.1 suggested
  akiOrEgfrUnder30: boolean;
  shockOrStandardTherapyFailure: boolean;
  metforminOrNephrotoxinStillActive: boolean;
  crrtOrderedInsteadOfIhdWhileStable: boolean;
}

export interface MetforminMalaExtripResult {
  id?: number;
  patientId: number;
  extripIhdMandated: boolean;
  preferredModality: string;
  continuedMetforminBlock: boolean;
  crrtSuboptimalClearanceAlert: boolean;
  malaDirectives: string[];
}

export class MetforminMalaExtripService {
  public static evaluateMala(input: MetforminMalaExtripInput): MetforminMalaExtripResult {
    const directives: string[] = [];

    const extripStrong =
      input.serumLactateMmolL > 20.0 ||
      input.arterialPh <= 7.0 ||
      input.shockOrStandardTherapyFailure;

    const extripSuggested =
      (input.serumLactateMmolL >= 15.0 || input.arterialPh <= 7.1) && input.akiOrEgfrUnder30;

    const extripIhdMandated = extripStrong || extripSuggested;
    const preferredModality = input.shockOrStandardTherapyFailure
      ? 'High-flux Intermittent Hemodialysis (iHD) preferred if hemodynamically tolerated; otherwise high-dose CRRT'
      : 'Emergent Intermittent Hemodialysis (iHD) with bicarbonate bath (preferred over CRRT for rapid metformin & lactate clearance)';

    const continuedMetforminBlock = input.metforminOrNephrotoxinStillActive;
    const crrtSuboptimalClearanceAlert = extripIhdMandated && input.crrtOrderedInsteadOfIhdWhileStable;

    if (extripIhdMandated) {
      directives.push(
        `EXTRIP MALA HEMODIALYSIS MANDATED (Lactate ${input.serumLactateMmolL} mmol/L, pH ${input.arterialPh}): Activate Nephrology STAT for ${preferredModality}. Continue dialysis until lactate < 3.0 mmol/L and pH > 7.35.`
      );
      directives.push(
        'POST-HD LACTATE REBOUND GUARD: Metformin redistributes out of RBCs and intracellular compartments after dialysis — monitor serial arterial lactate and pH q2–4h post-HD as repeat sessions are frequently required.'
      );
    } else {
      directives.push(
        `Lactate ${input.serumLactateMmolL} mmol/L, pH ${input.arterialPh}: Below EXTRIP HD threshold — hold Metformin, optimize renal perfusion, and trend serial lactate/VBG.`
      );
    }

    if (continuedMetforminBlock) {
      directives.push(
        'LETHAL METFORMIN / NEPHROTOXIN CONTINUATION BLOCK: IMMEDIATELY STOP METFORMIN, NSAIDs, ACEi/ARBs & IV IODINATED CONTRAST! Ongoing renal accumulation drives fatal mitochondrial complex-I inhibition and refractory lactic acidosis.'
      );
    }

    if (crrtSuboptimalClearanceAlert) {
      directives.push(
        'MODALITY OPTIMIZATION ALERT: Intermittent Hemodialysis (iHD) clears metformin and corrects severe acidemia significantly faster than CRRT — prefer iHD as initial EXTRIP modality whenever hemodynamics permit.'
      );
    }

    return {
      patientId: input.patientId,
      extripIhdMandated,
      preferredModality,
      continuedMetforminBlock,
      crrtSuboptimalClearanceAlert,
      malaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: MetforminMalaExtripInput
  ): Promise<MetforminMalaExtripResult> {
    const result = this.evaluateMala(input);

    const res = await query(
      `INSERT INTO metformin_mala_extrip_logs (
        patient_id, serum_lactate_mmol_l, arterial_ph,
        extrip_ihd_mandated, continued_metformin_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.serumLactateMmolL,
        input.arterialPh,
        result.extripIhdMandated,
        result.continuedMetforminBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
