import { query } from '../db';

export interface MethemoglobinemiaInput {
  patientId: number;
  methbPercentage: number; // co-oximetry %
  pulseOxSpo2Pct: number; // classically ~85%
  arterialPao2Mmhg: number; // classically > 150 on 100% O2
  symptomaticHypoxiaOrIschemia: boolean;
  g6pdDeficiencyKnownOrSuspected: boolean;
  activeSerotonergicMedications: boolean; // SSRI/SNRI/MAOI
  patientWeightKg: number;
  offendingAgent: string; // e.g. Benzocaine, Dapsone, Nitrites
}

export interface MethemoglobinemiaResult {
  id?: number;
  patientId: number;
  methbPercentage: number;
  saturationGapDetected: boolean;
  methyleneBlueIndicated: boolean;
  methyleneBlueDoseMg: number;
  g6pdBlockActive: boolean;
  serotoninInteractionWarning: boolean;
  alternativeTherapy: string;
  toxicologyDirectives: string[];
}

export class MethemoglobinemiaCooximetryService {
  public static evaluateMetHb(input: MethemoglobinemiaInput): MethemoglobinemiaResult {
    const directives: string[] = [];

    const saturationGapDetected = input.pulseOxSpo2Pct <= 88 && input.arterialPao2Mmhg >= 120;
    const treatmentThresholdMet = input.methbPercentage >= 20.0 || (input.methbPercentage >= 10.0 && input.symptomaticHypoxiaOrIschemia);

    let methyleneBlueIndicated = false;
    let methyleneBlueDoseMg = 0;
    let g6pdBlockActive = false;
    let alternativeTherapy = 'High-flow 100% O2 & remove offending oxidizing agent';

    if (saturationGapDetected) {
      directives.push(
        `CLASSIC SATURATION GAP DETECTED (Pulse Ox ${input.pulseOxSpo2Pct}% vs PaO2 ${input.arterialPao2Mmhg} mmHg): Confirms dyshemoglobinemia (chocolate-brown blood refractory to O2). Confirm via arterial co-oximetry.`
      );
    }

    if (treatmentThresholdMet) {
      if (input.g6pdDeficiencyKnownOrSuspected) {
        g6pdBlockActive = true;
        alternativeTherapy = 'High-Dose IV Ascorbic Acid (Vitamin C 1.5 - 10 g IV q6h) + Exchange Transfusion / Hyperbaric O2 if life-threatening';
        directives.push(
          'G6PD DEFICIENCY BLOCK: METHYLENE BLUE STRICTLY CONTRAINDICATED! Requires NADPH (deficient in G6PD) and causes severe oxidative hemolysis. Administer High-Dose IV Ascorbic Acid + prepare Exchange Transfusion.'
        );
      } else {
        methyleneBlueIndicated = true;
        methyleneBlueDoseMg = Number((1.5 * input.patientWeightKg).toFixed(1));
        directives.push(
          `METHYLENE BLUE INDICATED (MetHb ${input.methbPercentage}%): Administer ${methyleneBlueDoseMg} mg IV (1-2 mg/kg of 1% solution) over 5 min; repeat 1 mg/kg in 30-60 min if MetHb remains > 20% (MAX cumulative 7 mg/kg).`
        );
      }
    } else {
      directives.push(`Mild Methemoglobinemia (${input.methbPercentage}%): Discontinue ${input.offendingAgent || 'oxidizing agent'}, administer 100% O2, and recheck co-oximetry q1-2h.`);
    }

    const serotoninInteractionWarning = methyleneBlueIndicated && input.activeSerotonergicMedications;
    if (serotoninInteractionWarning) {
      directives.push(
        'MAO-A INHIBITOR INTERACTION ALERT: Methylene Blue is a potent reversible MAO-A inhibitor! Patient is on serotonergic therapy — monitor closely for Serotonin Syndrome (clonus, hyperthermia, agitation) and use lowest effective dose.'
      );
    }

    return {
      patientId: input.patientId,
      methbPercentage: input.methbPercentage,
      saturationGapDetected,
      methyleneBlueIndicated,
      methyleneBlueDoseMg,
      g6pdBlockActive,
      serotoninInteractionWarning,
      alternativeTherapy,
      toxicologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: MethemoglobinemiaInput): Promise<MethemoglobinemiaResult> {
    const result = this.evaluateMetHb(input);

    const res = await query(
      `INSERT INTO methemoglobinemia_coox_logs (
        patient_id, methb_percentage, saturation_gap_detected,
        methylene_blue_indicated, g6pd_block_active, serotonin_interaction_warning, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        input.methbPercentage,
        result.saturationGapDetected,
        result.methyleneBlueIndicated,
        result.g6pdBlockActive,
        result.serotoninInteractionWarning,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
