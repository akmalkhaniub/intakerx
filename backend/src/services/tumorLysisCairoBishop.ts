import { query } from '../db';

export interface TumorLysisInput {
  patientId: number;
  uricAcidMgDl: number;
  potassiumMeqL: number;
  phosphorusMgDl: number;
  calciumMgDl: number;
  creatinineMgDl: number;
  baselineCreatinineMgDl: number;
  cardiacArrhythmiaPresent: boolean;
  seizureOrTetanyPresent: boolean;
  g6pdDeficiencyKnownOrSuspected: boolean;
  patientWeightKg: number;
}

export interface TumorLysisResult {
  id?: number;
  patientId: number;
  labTlsCriteriaMet: number; // 0-4
  labTlsPresent: boolean;
  clinicalTlsPresent: boolean;
  calciumPhosphateProduct: number;
  calciumRepletionProhibited: boolean;
  rasburicaseIndicated: boolean;
  rasburicaseDoseMg: number;
  g6pdContraindicationBlock: boolean;
  oncologyDirectives: string[];
}

export class TumorLysisCairoBishopService {
  public static evaluateTls(input: TumorLysisInput): TumorLysisResult {
    const directives: string[] = [];

    // 1. Cairo-Bishop Laboratory TLS Criteria (>= 2 criteria required)
    let labCriteria = 0;
    if (input.uricAcidMgDl >= 8.0) labCriteria++;
    if (input.potassiumMeqL >= 6.0) labCriteria++;
    if (input.phosphorusMgDl >= 4.5) labCriteria++;
    if (input.calciumMgDl <= 7.0) labCriteria++;

    const labTlsPresent = labCriteria >= 2;

    // 2. Cairo-Bishop Clinical TLS Criteria (Lab TLS + AKI / Arrhythmia / Seizure)
    const akiPresent = input.creatinineMgDl >= input.baselineCreatinineMgDl * 1.5 || input.creatinineMgDl >= 1.5;
    const clinicalTlsPresent = labTlsPresent && (akiPresent || input.cardiacArrhythmiaPresent || input.seizureOrTetanyPresent);

    // 3. Calcium-Phosphate Product Guardrail (> 60 mg^2/dL^2 causes metastatic calcification)
    const calciumPhosphateProduct = Number((input.calciumMgDl * input.phosphorusMgDl).toFixed(1));
    const calciumRepletionProhibited = !input.seizureOrTetanyPresent && !input.cardiacArrhythmiaPresent && calciumPhosphateProduct > 60.0;

    if (calciumRepletionProhibited) {
      directives.push(
        `METASTATIC NEPHROCALCINOSIS GUARDRAIL (Ca x PO4 = ${calciumPhosphateProduct} > 60): Asymptomatic hypocalcemia MUST NOT be treated with IV calcium! Lower serum phosphorus first with Sevelamer/CRRT.`
      );
    } else if (input.calciumMgDl <= 7.0 && (input.seizureOrTetanyPresent || input.cardiacArrhythmiaPresent)) {
      directives.push('SYMPTOMATIC HYPOCALCEMIA (Tetany/Seizure/Arrhythmia): Administer lowest effective IV Calcium Gluconate dose with continuous telemetry.');
    }

    // 4. Rasburicase vs G6PD Safety Block
    let rasburicaseIndicated = false;
    let rasburicaseDoseMg = 0;
    let g6pdContraindicationBlock = false;

    if (clinicalTlsPresent || input.uricAcidMgDl >= 8.0) {
      if (input.g6pdDeficiencyKnownOrSuspected) {
        g6pdContraindicationBlock = true;
        directives.push(
          'BLACK-BOX CONTRAINDICATION: RASBURICASE STRICTLY BLOCKED IN G6PD DEFICIENCY (risk of fatal oxidative hemolysis & methemoglobinemia)! Use high-dose Allopurinol + aggressive isotonic hydration + emergent CRRT/Hemodialysis.'
        );
      } else {
        rasburicaseIndicated = true;
        rasburicaseDoseMg = Number((0.2 * input.patientWeightKg).toFixed(1));
        directives.push(
          `RASBURICASE INDICATED: Administer ${rasburicaseDoseMg} mg IV (0.2 mg/kg, or fixed 3-6 mg adult protocol) over 30 min. Send subsequent uric acid samples ON ICE to prevent ex vivo enzymatic degradation.`
        );
      }
    }

    if (input.potassiumMeqL >= 6.0) {
      directives.push(`SEVERE HYPERKALEMIA (K+ ${input.potassiumMeqL} mEq/L): Immediate cardiac membrane stabilization if ECG changes, IV Regular Insulin + Dextrose, and emergent nephrology consult for hemodialysis.`);
    }

    if (clinicalTlsPresent) {
      directives.push(`CLINICAL TUMOR LYSIS SYNDROME CONFIRMED (${labCriteria}/4 lab criteria + organ toxicity): Aggressive IV crystalloid hydration (2-3 L/m²/day targeting UO >= 100 mL/m²/h); avoid urinary alkalinization (promotes calcium phosphate precipitation).`);
    } else if (labTlsPresent) {
      directives.push(`LABORATORY TLS DETECTED (${labCriteria}/4 criteria): Monitor electrolytes q4-6h and initiate aggressive IV hydration.`);
    } else {
      directives.push('TLS criteria not currently met; maintain prophylactic hydration and serial electrolyte surveillance.');
    }

    return {
      patientId: input.patientId,
      labTlsCriteriaMet: labCriteria,
      labTlsPresent,
      clinicalTlsPresent,
      calciumPhosphateProduct,
      calciumRepletionProhibited,
      rasburicaseIndicated,
      rasburicaseDoseMg,
      g6pdContraindicationBlock,
      oncologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: TumorLysisInput): Promise<TumorLysisResult> {
    const result = this.evaluateTls(input);

    const res = await query(
      `INSERT INTO tumor_lysis_syndrome_logs (
        patient_id, lab_tls_criteria_met, lab_tls_present, clinical_tls_present,
        calcium_phosphate_product, rasburicase_indicated, g6pd_contraindication_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`,
      [
        input.patientId,
        result.labTlsCriteriaMet,
        result.labTlsPresent,
        result.clinicalTlsPresent,
        result.calciumPhosphateProduct,
        result.rasburicaseIndicated,
        result.g6pdContraindicationBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
