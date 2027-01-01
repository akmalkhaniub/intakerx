import { query } from '../db';

export interface PostErcpPancreatitisGuardInput {
  patientId: number;
  highRiskPatientOrProcedure: boolean; // SOD, prior PEP, female <40, difficult cannulation, PD wire/contrast
  nsaidAllergyOrActiveGiBleedOrSevereAki: boolean;
  inadvertentPancreaticDuctCannulation: boolean;
  oralNsaidOrderedInsteadOfRectal: boolean;
  normalSalineOrderedInsteadOfLr: boolean;
}

export interface PostErcpPancreatitisGuardResult {
  id?: number;
  patientId: number;
  highRiskPep: boolean;
  rectalIndomethacinMandated: boolean;
  prophylacticPdStentMandated: boolean;
  oralNsaidSubstitutionBlock: boolean;
  lrFluidUpgradeAlert: boolean;
  pepDirectives: string[];
}

export class PostErcpPancreatitisGuardService {
  public static evaluatePepProphylaxis(
    input: PostErcpPancreatitisGuardInput
  ): PostErcpPancreatitisGuardResult {
    const directives: string[] = [];

    const highRiskPep = input.highRiskPatientOrProcedure || input.inadvertentPancreaticDuctCannulation;
    const rectalIndomethacinMandated = highRiskPep && !input.nsaidAllergyOrActiveGiBleedOrSevereAki;
    const prophylacticPdStentMandated = input.inadvertentPancreaticDuctCannulation;
    const oralNsaidSubstitutionBlock = rectalIndomethacinMandated && input.oralNsaidOrderedInsteadOfRectal;
    const lrFluidUpgradeAlert = highRiskPep && input.normalSalineOrderedInsteadOfLr;

    if (rectalIndomethacinMandated) {
      directives.push(
        'HIGH-RISK POST-ERCP PANCREATITIS (PEP) PROPHYLAXIS: Administer STAT Rectal Indomethacin 100 mg suppository immediately pre- or post-ERCP (slashes moderate-to-severe PEP by >50% per NEJM Elmunzer trial).'
      );
    } else if (highRiskPep) {
      directives.push(
        'NSAID CONTRAINDICATED IN HIGH-RISK PEP: Rely on aggressive peri-procedural Lactated Ringer\'s hydration + prophylactic 5-Fr pancreatic duct stenting.'
      );
    } else {
      directives.push(
        'Average-risk ERCP: Rectal Indomethacin 100 mg still recommended unless contraindicated.'
      );
    }

    if (prophylacticPdStentMandated) {
      directives.push(
        'PROPHYLACTIC PANCREATIC DUCT STENT MANDATED: Place temporary 5-Fr pancreatic duct stent for inadvertent PD wire/contrast cannulation to prevent severe necrotizing PEP.'
      );
    }

    if (oralNsaidSubstitutionBlock) {
      directives.push(
        'INEFFECTIVE ROUTE BLOCK: DO NOT SUBSTITUTE ORAL NSAIDs FOR RECTAL INDOMETHACIN 100 mg! Oral NSAIDs lack rapid peak bioavailability and have NOT been shown to prevent post-ERCP pancreatitis.'
      );
    }

    if (lrFluidUpgradeAlert) {
      directives.push(
        'FLUID OPTIMIZATION ALERT: Switch from 0.9% Normal Saline to LACTATED RINGER\'S (3 mL/kg/hr during ERCP + 20 mL/kg bolus post-ERCP) — LR prevents hyperchloremic metabolic acidosis that activates pancreatic zymogens.'
      );
    }

    return {
      patientId: input.patientId,
      highRiskPep,
      rectalIndomethacinMandated,
      prophylacticPdStentMandated,
      oralNsaidSubstitutionBlock,
      lrFluidUpgradeAlert,
      pepDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: PostErcpPancreatitisGuardInput
  ): Promise<PostErcpPancreatitisGuardResult> {
    const result = this.evaluatePepProphylaxis(input);

    const res = await query(
      `INSERT INTO post_ercp_pancreatitis_logs (
        patient_id, high_risk_pep, rectal_indomethacin_mandated,
        oral_nsaid_substitution_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.highRiskPep,
        result.rectalIndomethacinMandated,
        result.oralNsaidSubstitutionBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
