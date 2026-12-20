import { query } from '../db';

export interface LeukostasisHyperviscosityInput {
  patientId: number;
  wbcCountK: number; // x10^3 /uL; >= 100k (or >= 50k AML with symptoms)
  hemoglobinGDl: number;
  cnsOrPulmonaryOrRetinalSymptoms: boolean;
  suspectedAplM3: boolean; // Acute Promyelocytic Leukemia => leukapheresis contraindicated
  prbcTransfusionOrdered: boolean;
  leukapheresisOrdered: boolean;
}

export interface LeukostasisHyperviscosityResult {
  id?: number;
  patientId: number;
  leukostasisCrisisActive: boolean;
  cytoreductionHydroxyureaMandated: boolean;
  prbcViscosityBlock: boolean;
  aplLeukapheresisBlock: boolean;
  leukocyteLarcenyAbgWarning: boolean;
  leukostasisDirectives: string[];
}

export class LeukostasisHyperviscosityService {
  public static evaluateLeukostasis(input: LeukostasisHyperviscosityInput): LeukostasisHyperviscosityResult {
    const directives: string[] = [];

    const leukostasisCrisisActive =
      input.wbcCountK >= 100 || (input.wbcCountK >= 50 && input.cnsOrPulmonaryOrRetinalSymptoms);

    const cytoreductionHydroxyureaMandated = leukostasisCrisisActive;
    const prbcViscosityBlock =
      leukostasisCrisisActive && input.prbcTransfusionOrdered && input.hemoglobinGDl >= 7.0;
    const aplLeukapheresisBlock = input.suspectedAplM3 && input.leukapheresisOrdered;
    const leukocyteLarcenyAbgWarning = input.wbcCountK >= 50;

    if (leukostasisCrisisActive) {
      directives.push(
        `HEMATOLOGIC LEUKOSTASIS EMERGENCY (WBC ${input.wbcCountK}k/µL): Start STAT cytoreduction with Hydroxyurea (50–100 mg/kg/day), aggressive IV hydration, and Tumor Lysis Syndrome prophylaxis (Allopurinol / Rasburicase). ${input.suspectedAplM3 ? 'START ATRA IMMEDIATELY for suspected APL!' : 'Activate Apheresis / Hematology STAT for urgent leukapheresis if symptomatic.'}`
      );
    } else {
      directives.push(
        `WBC ${input.wbcCountK}k/µL without leukostasis threshold: Review peripheral smear for Auer rods/blasts and trend TLS labs.`
      );
    }

    if (prbcViscosityBlock) {
      directives.push(
        `HYPERVISCOSITY STROKE CATASTROPHE BLOCK: HOLD PACKED RBC TRANSFUSION (Hgb ${input.hemoglobinGDl} g/dL >= 7.0)! Transfusing RBCs during hyperleukocytosis spikes whole-blood viscosity exponentially and triggers fatal cerebral/pulmonary infarction — defer transfusion until WBC cytoreduced.`
      );
    }

    if (aplLeukapheresisBlock) {
      directives.push(
        'APL (M3) LEUKAPHERESIS CONTRAINDICATION BLOCK: CANCEL LEUKAPHERESIS IN SUSPECTED ACUTE PROMYELOCYTIC LEUKEMIA! Leukapheresis exacerbates catastrophic DIC and fatal intracranial hemorrhage in APL — treat immediately with ATRA + cryoprecipitate/platelets.'
      );
    }

    if (leukocyteLarcenyAbgWarning) {
      directives.push(
        'LEUKOCYTE LARCENY DIAGNOSTIC TRAP: High WBC consumes O2 rapidly in warm ABG syringes, causing spurious hypoxemia — verify true oxygenation with pulse oximetry (SpO2) and transport ABG on ice immediately.'
      );
    }

    return {
      patientId: input.patientId,
      leukostasisCrisisActive,
      cytoreductionHydroxyureaMandated,
      prbcViscosityBlock,
      aplLeukapheresisBlock,
      leukocyteLarcenyAbgWarning,
      leukostasisDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: LeukostasisHyperviscosityInput
  ): Promise<LeukostasisHyperviscosityResult> {
    const result = this.evaluateLeukostasis(input);

    const res = await query(
      `INSERT INTO leukostasis_hyperviscosity_logs (
        patient_id, wbc_count_k, leukostasis_crisis_active,
        prbc_viscosity_block, apl_leukapheresis_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.wbcCountK,
        result.leukostasisCrisisActive,
        result.prbcViscosityBlock,
        result.aplLeukapheresisBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
