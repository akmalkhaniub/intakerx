import { query } from '../db';

export interface HyponatremiaOdsGuardInput {
  patientId: number;
  baselineNaMeqL: number;
  currentNaMeqL: number;
  severeNeuroSymptoms: boolean; // seizures, coma, obtundation, herniation
  highOdsRiskFactors: boolean; // chronic >48h, alcohol use, malnutrition, cirrhosis, Na <=105
  urineOutputMlHr: number; // > 100-150 mL/hr dilute aquaresis => rapid overcorrection
  urineOsmolalityMosmKg: number; // < 200 mOsm/kg = free water aquaresis
  serumPotassiumMeqL: number; // < 3.5 hypokalemia replacement raises Na+ mEq-for-mEq
}

export interface HyponatremiaOdsGuardResult {
  id?: number;
  patientId: number;
  naRise24hMeqL: number;
  safe24hCorrectionCapMeqL: number; // 8 mEq/L high-risk (goal 4-6), 10 mEq/L standard
  hypertonicSalineBolusMandated: boolean;
  ddavpAndD5wBrakeMandated: boolean;
  potassiumNaMultiplierAlert: boolean;
  hyponatremiaDirectives: string[];
}

export class HyponatremiaOdsGuardService {
  public static evaluateHyponatremia(input: HyponatremiaOdsGuardInput): HyponatremiaOdsGuardResult {
    const directives: string[] = [];

    const naRise24hMeqL = Number((input.currentNaMeqL - input.baselineNaMeqL).toFixed(1));
    const safe24hCorrectionCapMeqL = input.highOdsRiskFactors || input.baselineNaMeqL <= 105 ? 8 : 10;

    const hypertonicSalineBolusMandated = input.severeNeuroSymptoms && input.currentNaMeqL < 125;
    const aquaresisActive = input.urineOutputMlHr >= 150 && input.urineOsmolalityMosmKg < 200;
    const overcorrectionOccurred = naRise24hMeqL >= safe24hCorrectionCapMeqL;
    const ddavpAndD5wBrakeMandated = overcorrectionOccurred || aquaresisActive;
    const potassiumNaMultiplierAlert = input.serumPotassiumMeqL < 3.5;

    if (hypertonicSalineBolusMandated) {
      directives.push(
        `STAT 3% HYPERTONIC SALINE RESCUE (Na+ ${input.currentNaMeqL} mEq/L with severe neuro symptoms): Infuse 100–150 mL of 3% NaCl IV over 10–20 min (repeat up to 2x until seizures/coma abate; target immediate 4–6 mEq/L rise).`
      );
    } else {
      directives.push(
        `Serum Na+ ${input.currentNaMeqL} mEq/L (24h delta: +${naRise24hMeqL} mEq/L; cap <= ${safe24hCorrectionCapMeqL} mEq/L/24h): Trend BMP q2–4h and strictly monitor hourly urine output.`
      );
    }

    if (ddavpAndD5wBrakeMandated) {
      directives.push(
        `ODS OVERCORRECTION / AQUARESIS BRAKE ACTIVATED (Delta +${naRise24hMeqL} mEq/L, UOP ${input.urineOutputMlHr} mL/hr, Uosm ${input.urineOsmolalityMosmKg}): STOP all saline immediately! Administer Desmopressin (DDAVP) 2 mcg IV q6–8h to clamp free-water aquaresis AND infuse D5W (3 mL/kg/hr) to re-lower Na+ below the ${safe24hCorrectionCapMeqL} mEq/L 24h ceiling.`
      );
    }

    if (potassiumNaMultiplierAlert) {
      directives.push(
        `EDELMAN K+ MULTIPLIER ALERT (K+ ${input.serumPotassiumMeqL} mEq/L < 3.5): Replacing potassium raises serum Na+ nearly 1:1 mEq-for-mEq (K+ enters cells, shifting Na+ out) — factor KCl repletion into the 24h Na+ correction ceiling to prevent Osmotic Demyelination Syndrome.`
      );
    }

    return {
      patientId: input.patientId,
      naRise24hMeqL,
      safe24hCorrectionCapMeqL,
      hypertonicSalineBolusMandated,
      ddavpAndD5wBrakeMandated,
      potassiumNaMultiplierAlert,
      hyponatremiaDirectives: directives
    };
  }

  public static async recordEvaluation(input: HyponatremiaOdsGuardInput): Promise<HyponatremiaOdsGuardResult> {
    const result = this.evaluateHyponatremia(input);

    const res = await query(
      `INSERT INTO hyponatremia_ods_logs (
        patient_id, current_na_meq_l, na_rise_24h_meq_l,
        hypertonic_saline_mandated, ddavp_d5w_brake_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.currentNaMeqL,
        result.naRise24hMeqL,
        result.hypertonicSalineBolusMandated,
        result.ddavpAndD5wBrakeMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
