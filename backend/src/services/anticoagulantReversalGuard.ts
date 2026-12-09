import { query } from '../db';

export interface AnticoagulantReversalInput {
  patientId: number;
  anticoagulantClass: 'WARFARIN' | 'DABIGATRAN' | 'FACTOR_XA_DOAC' | 'UNFRACTIONATED_HEPARIN' | 'ENOXAPARIN_LMWH';
  patientWeightKg: number;
  inr?: number;
  ufhUnitsLast3Hrs?: number;
  enoxaparinDoseMg?: number;
  hoursSinceLastDose: number;
  lifeThreateningBleedOrIch: boolean;
}

export interface AnticoagulantReversalResult {
  id?: number;
  patientId: number;
  anticoagulantClass: string;
  reversalAgent: string;
  calculatedDose: string;
  reversalDirectives: string[];
}

export class AnticoagulantReversalGuardService {
  public static evaluateReversal(input: AnticoagulantReversalInput): AnticoagulantReversalResult {
    const directives: string[] = [];
    const weightCapped100 = Math.min(100, input.patientWeightKg);
    let reversalAgent = '';
    let calculatedDose = '';

    switch (input.anticoagulantClass) {
      case 'WARFARIN': {
        const inr = input.inr ?? 3.5;
        const unitsPerKg = inr >= 6.0 ? 50 : inr >= 4.0 ? 35 : 25;
        const totalUnits = Math.round(unitsPerKg * weightCapped100);
        reversalAgent = '4-Factor PCC (Kcentra) + Vitamin K 10 mg IV';
        calculatedDose = `${totalUnits} Units IV (${unitsPerKg} U/kg, max ${unitsPerKg * 100} U) + Vitamin K 10 mg IV over 30 min`;
        directives.push(`WARFARIN REVERSAL (INR ${inr}): Infuse 4F-PCC STAT (${calculatedDose}). Strictly preferred over FFP (faster INR normalization & zero volume overload).`);
        break;
      }
      case 'DABIGATRAN': {
        reversalAgent = 'Idarucizumab (Praxbind)';
        calculatedDose = '5 g IV (two consecutive 2.5 g IV boluses)';
        directives.push('DABIGATRAN REVERSAL: Administer Idarucizumab 5 g IV STAT (specific monoclonal Fab binding dabigatran with 350x affinity). Consider Hemodialysis if unavailable.');
        break;
      }
      case 'FACTOR_XA_DOAC': {
        const pccDose = Math.round(50 * weightCapped100);
        reversalAgent = 'Andexanet Alfa OR 4-Factor PCC (50 U/kg)';
        calculatedDose = input.hoursSinceLastDose <= 8
          ? `Andexanet Alfa High/Low Dose (based on dose) OR 4F-PCC ${pccDose} U IV (50 U/kg, max 5000 U)`
          : `Andexanet Alfa Low Dose (400 mg bolus + 4 mg/min x 120m) OR 4F-PCC ${pccDose} U IV`;
        directives.push(`FACTOR Xa INHIBITOR REVERSAL (Apixaban/Rivaroxaban, ${input.hoursSinceLastDose}h post-dose): ${calculatedDose}. Give Activated Charcoal 50 g PO if ingestion < 2-4 hours.`);
        break;
      }
      case 'UNFRACTIONATED_HEPARIN': {
        const units = input.ufhUnitsLast3Hrs ?? 5000;
        const protamineMg = Math.min(50, Math.round(units / 100));
        reversalAgent = 'Protamine Sulfate';
        calculatedDose = `${protamineMg} mg IV slow push over 10 min (1 mg per 100 U UFH, max 50 mg)`;
        directives.push(`UFH REVERSAL: Infuse Protamine ${calculatedDose}. NEVER rapid IV push (risk of severe hypotension, anaphylactoid reaction, and acute pulmonary hypertension).`);
        break;
      }
      case 'ENOXAPARIN_LMWH': {
        const doseMg = input.enoxaparinDoseMg ?? 80;
        const ratio = input.hoursSinceLastDose <= 8 ? 1.0 : 0.5;
        const protamineMg = Math.min(50, Math.round(doseMg * ratio));
        reversalAgent = 'Protamine Sulfate (Partial ~60% Anti-Xa Reversal)';
        calculatedDose = `${protamineMg} mg IV slow push over 10 min (${ratio} mg per 1 mg enoxaparin)`;
        directives.push(`LMWH REVERSAL (${input.hoursSinceLastDose}h post-dose): ${calculatedDose}. Note Protamine only partially neutralizes anti-Xa activity.`);
        break;
      }
    }

    if (input.lifeThreateningBleedOrIch) {
      directives.push('LIFE-THREATENING HEMORRHAGE: Hold all anticoagulants/antiplatelets, check serial anti-Xa/INR/aPTT 30 min post-reversal, and consider Tranexamic Acid 1 g IV.');
    }

    return {
      patientId: input.patientId,
      anticoagulantClass: input.anticoagulantClass,
      reversalAgent,
      calculatedDose,
      reversalDirectives: directives
    };
  }

  public static async recordEvaluation(input: AnticoagulantReversalInput): Promise<AnticoagulantReversalResult> {
    const result = this.evaluateReversal(input);

    const res = await query(
      `INSERT INTO anticoagulant_reversal_logs (
        patient_id, anticoagulant_class, reversal_agent, calculated_dose, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.anticoagulantClass,
        result.reversalAgent,
        result.calculatedDose,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
