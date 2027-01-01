import { query } from '../db';

export interface ReyesSyndromeAspirinGuardInput {
  patientId: number;
  patientAgeYears: number; // < 19 yrs pediatric salicylate prohibition
  viralIllnessInfluenzaOrVaricella: boolean;
  kawasakiDiseaseConfirmed: boolean;
  salicylateOrPeptoBismolOrdered: boolean; // Aspirin or Bismuth Subsalicylate
  acuteEncephalopathyWithHighAmmoniaNormalBili: boolean;
}

export interface ReyesSyndromeAspirinGuardResult {
  id?: number;
  patientId: number;
  reyesSuspected: boolean;
  pediatricSalicylateBlock: boolean;
  icpAndHypoglycemiaProtocolMandated: boolean;
  reyesDirectives: string[];
}

export class ReyesSyndromeAspirinGuardService {
  public static evaluateReyes(input: ReyesSyndromeAspirinGuardInput): ReyesSyndromeAspirinGuardResult {
    const directives: string[] = [];

    const reyesSuspected =
      input.patientAgeYears < 19 && input.acuteEncephalopathyWithHighAmmoniaNormalBili;
    const pediatricSalicylateBlock =
      input.patientAgeYears < 19 &&
      input.viralIllnessInfluenzaOrVaricella &&
      !input.kawasakiDiseaseConfirmed &&
      input.salicylateOrPeptoBismolOrdered;
    const icpAndHypoglycemiaProtocolMandated = reyesSuspected;

    if (icpAndHypoglycemiaProtocolMandated) {
      directives.push(
        'SUSPECTED REYE\'S SYNDROME PICU EMERGENCY (Acute Encephalopathy + Hyperammonemia + Normal Bilirubin): Start IV D10W infusion (target BG 100–150 mg/dL), elevate HOB 30°, initiate 3% Hypertonic Saline / Mannitol for cerebral edema, give IV Vitamin K + FFP for coagulopathy, and send STAT Inborn Error of Metabolism (urea cycle / FAO) screen!'
      );
    } else {
      directives.push(
        'No acute Reye\'s encephalopathy triad; use Acetaminophen or Ibuprofen for pediatric viral fever control.'
      );
    }

    if (pediatricSalicylateBlock) {
      directives.push(
        'PEDIATRIC REYE\'S SYNDROME SALICYLATE BLOCK: CANCEL ASPIRIN & BISMUTH SUBSALICYLATE (PEPTO-BISMOL)! Salicylates during viral illness (Influenza/Varicella) in patients < 19 years carry a high risk of fatal Reye\'s mitochondrial hepatocerebral necrosis.'
      );
    }

    return {
      patientId: input.patientId,
      reyesSuspected,
      pediatricSalicylateBlock,
      icpAndHypoglycemiaProtocolMandated,
      reyesDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: ReyesSyndromeAspirinGuardInput
  ): Promise<ReyesSyndromeAspirinGuardResult> {
    const result = this.evaluateReyes(input);

    const res = await query(
      `INSERT INTO reyes_syndrome_logs (
        patient_id, reyes_suspected, pediatric_salicylate_block,
        icp_hypoglycemia_protocol, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.reyesSuspected,
        result.pediatricSalicylateBlock,
        result.icpAndHypoglycemiaProtocolMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
