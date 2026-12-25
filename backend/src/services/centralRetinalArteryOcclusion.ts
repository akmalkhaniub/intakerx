import { query } from '../db';

export interface CentralRetinalArteryOcclusionInput {
  patientId: number;
  patientAgeYears: number;
  hoursSinceVisionLoss: number; // <= 4.5h IV tPA window; <= 24h HBOT consideration
  painlessMonocularLossWithRapdOrCherryRedSpot: boolean;
  gcaRedFlagsPresent: boolean; // age >=50 + jaw claudication/headache/high ESR
  outpatientOphthoDischargeOrdered: boolean;
  aggressiveBpLoweringOrdered: boolean; // drops retinal perfusion pressure
}

export interface CentralRetinalArteryOcclusionResult {
  id?: number;
  patientId: number;
  craoEyeStrokeConfirmed: boolean;
  tpaWindowEligible: boolean;
  hbotWindowEligible: boolean;
  arteriticGcaScreenMandated: boolean;
  outpatientDischargeBlock: boolean;
  bpLoweringBlock: boolean;
  craoDirectives: string[];
}

export class CentralRetinalArteryOcclusionService {
  public static evaluateCrao(input: CentralRetinalArteryOcclusionInput): CentralRetinalArteryOcclusionResult {
    const directives: string[] = [];

    const craoEyeStrokeConfirmed = input.painlessMonocularLossWithRapdOrCherryRedSpot;
    const tpaWindowEligible = craoEyeStrokeConfirmed && input.hoursSinceVisionLoss <= 4.5;
    const hbotWindowEligible = craoEyeStrokeConfirmed && input.hoursSinceVisionLoss <= 24;
    const arteriticGcaScreenMandated = craoEyeStrokeConfirmed && (input.patientAgeYears >= 50 || input.gcaRedFlagsPresent);
    const outpatientDischargeBlock = craoEyeStrokeConfirmed && input.outpatientOphthoDischargeOrdered;
    const bpLoweringBlock = craoEyeStrokeConfirmed && input.aggressiveBpLoweringOrdered;

    if (craoEyeStrokeConfirmed) {
      directives.push(
        `ACUTE RETINAL ARTERY OCCLUSION ("EYE STROKE", ${input.hoursSinceVisionLoss}h): Activate STAT Stroke Code + Ophthalmology. Admit to Stroke Unit for urgent MRI brain/MRA/carotid duplex/echocardiogram (10–25% short-term risk of disabling hemispheric stroke).`
      );
      if (tpaWindowEligible) {
        directives.push(
          'IV THROMBOLYSIS WINDOW OPEN (<= 4.5h): Evaluate immediately for IV Alteplase/Tenecteplase per stroke center protocol (after non-contrast head CT rules out hemorrhage).'
        );
      } else if (hbotWindowEligible) {
        directives.push(
          'HYPERBARIC OXYGEN (HBOT) RESCUE WINDOW (<= 24h): Consider emergent HBOT (2.0–2.5 ATA) to oxygenate inner retina via choroidal diffusion while completing stroke workup.'
        );
      }
    } else {
      directives.push('Classic CRAO triad not met; evaluate retinal detachment, vitreous hemorrhage, and optic neuritis.');
    }

    if (arteriticGcaScreenMandated) {
      directives.push(
        `ARTERITIC CRAO (GCA) SCREEN MANDATED (Age ${input.patientAgeYears} >= 50): Draw STAT ESR/CRP/CBC immediately — if any GCA symptoms or elevated markers, give IV Methylprednisolone 1000 mg STAT to save the contralateral eye.`
      );
    }

    if (outpatientDischargeBlock) {
      directives.push(
        'STROKE-UNIT ADMISSION BLOCK: DO NOT DISCHARGE CRAO FOR OUTPATIENT OPHTHALMOLOGY FOLLOW-UP! CRAO is an acute cerebrovascular emergency carrying immediate risk of fatal/disabling ischemic stroke.'
      );
    }

    if (bpLoweringBlock) {
      directives.push(
        'RETINAL PERFUSION COLLAPSE BLOCK: AVOID AGGRESSIVE ACUTE BP LOWERING! Maintain permissive hypertension (unless IV thrombolysis requires < 185/110) so retinal arterial perfusion pressure does not collapse.'
      );
    }

    return {
      patientId: input.patientId,
      craoEyeStrokeConfirmed,
      tpaWindowEligible,
      hbotWindowEligible,
      arteriticGcaScreenMandated,
      outpatientDischargeBlock,
      bpLoweringBlock,
      craoDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: CentralRetinalArteryOcclusionInput
  ): Promise<CentralRetinalArteryOcclusionResult> {
    const result = this.evaluateCrao(input);

    const res = await query(
      `INSERT INTO crao_eye_stroke_logs (
        patient_id, hours_since_vision_loss, tpa_window_eligible,
        outpatient_discharge_block, bp_lowering_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.hoursSinceVisionLoss,
        result.tpaWindowEligible,
        result.outpatientDischargeBlock,
        result.bpLoweringBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
