import { query } from '../db';

export interface LemierresSyndromeGuardInput {
  patientId: number;
  recentPharyngitisWithLateralNeckPainFever: boolean;
  ijvThrombosisOrCavitaryLungEmboli: boolean;
  cavernousSinusExtensionOrRefractoryBacteremia: boolean;
  macrolideOrSoloCephalosporinOrdered: boolean; // Fails against obligate anaerobe Fusobacterium necrophorum!
}

export interface LemierresSyndromeGuardResult {
  id?: number;
  patientId: number;
  lemierresSuspected: boolean;
  anaerobicCoverageFailureBlock: boolean;
  anticoagEscalationIndicated: boolean;
  recommendedAntibioticRegimen: string;
  lemierresDirectives: string[];
}

export class LemierresSyndromeGuardService {
  public static evaluateLemierres(input: LemierresSyndromeGuardInput): LemierresSyndromeGuardResult {
    const directives: string[] = [];

    const lemierresSuspected =
      input.ijvThrombosisOrCavitaryLungEmboli || input.recentPharyngitisWithLateralNeckPainFever;
    const anaerobicCoverageFailureBlock = lemierresSuspected && input.macrolideOrSoloCephalosporinOrdered;
    const anticoagEscalationIndicated =
      lemierresSuspected && input.cavernousSinusExtensionOrRefractoryBacteremia;

    const recommendedAntibioticRegimen =
      'IV Piperacillin-Tazobactam 4.5 g q6h OR IV Ceftriaxone 2 g + Metronidazole 500 mg q8h (beta-lactamase-stable + obligate anaerobic Fusobacterium necrophorum coverage × 4–6 weeks)';

    if (lemierresSuspected) {
      directives.push(
        `LEMIERRE'S SYNDROME (IJV SEPTIC THROMBOPHLEBITIS): Obtain STAT CT Neck & Chest with IV contrast (evaluate internal jugular thrombosis and cavitary septic pulmonary emboli) and start ${recommendedAntibioticRegimen}.`
      );
    } else {
      directives.push(
        'Low suspicion for Lemierre\'s syndrome; manage uncomplicated pharyngitis and provide return precautions for neck swelling or rigors.'
      );
    }

    if (anaerobicCoverageFailureBlock) {
      directives.push(
        'ANAEROBIC COVERAGE FAILURE BLOCK: STOP MACROLIDE (Azithromycin) OR SOLO CEPHALOSPORIN! Fusobacterium necrophorum is an obligate anaerobe that frequently produces beta-lactamase — MUST include Metronidazole or Piperacillin-Tazobactam / Meropenem.'
      );
    }

    if (anticoagEscalationIndicated) {
      directives.push(
        'THERAPEUTIC ANTICOAGULATION ESCALATION: Retrograde thrombus propagation into the cavernous sinus or persistent sepsis > 48–72h warrants therapeutic LMWH/UFH anticoagulation alongside prolonged IV antibiotics.'
      );
    }

    return {
      patientId: input.patientId,
      lemierresSuspected,
      anaerobicCoverageFailureBlock,
      anticoagEscalationIndicated,
      recommendedAntibioticRegimen,
      lemierresDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: LemierresSyndromeGuardInput
  ): Promise<LemierresSyndromeGuardResult> {
    const result = this.evaluateLemierres(input);

    const res = await query(
      `INSERT INTO lemierres_syndrome_logs (
        patient_id, lemierres_suspected, anaerobic_coverage_failure_block,
        anticoag_escalation_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.lemierresSuspected,
        result.anaerobicCoverageFailureBlock,
        result.anticoagEscalationIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
