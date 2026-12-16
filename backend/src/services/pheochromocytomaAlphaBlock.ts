import { query } from '../db';

export interface PheochromocytomaAlphaBlockInput {
  patientId: number;
  systolicBpMmHg: number;
  diastolicBpMmHg: number;
  heartRateBpm: number;
  classicTriadOrKnownPheo: boolean; // headache, diaphoresis, tachycardia or known adrenal mass/metanephrines
  adequateAlphaBlockadeEstablished: boolean;
  betaBlockerOrderedNow: boolean; // labetalol, esmolol, metoprolol, propranolol
  metoclopramideOrSteroidOrHaloperidolOrdered: boolean;
}

export interface PheochromocytomaAlphaBlockResult {
  id?: number;
  patientId: number;
  alphaBlockadeMandated: boolean;
  recommendedFirstLineAgent: string;
  unopposedBetaBlockerBlock: boolean;
  crisisTriggerDrugBlock: boolean;
  pheoDirectives: string[];
}

export class PheochromocytomaAlphaBlockService {
  public static evaluatePheoCrisis(input: PheochromocytomaAlphaBlockInput): PheochromocytomaAlphaBlockResult {
    const directives: string[] = [];

    const severeHypertension = input.systolicBpMmHg >= 180 || input.diastolicBpMmHg >= 110;
    const alphaBlockadeMandated = input.classicTriadOrKnownPheo && (severeHypertension || input.heartRateBpm >= 110);

    const recommendedFirstLineAgent = alphaBlockadeMandated
      ? 'IV Phentolamine 5 mg bolus q5–15 min (or Nicardipine 5–15 mg/hr / Clevidipine IV titration) for immediate alpha-adrenergic vasodilation'
      : 'Initiate oral Phenoxybenzamine or Doxazosin with high-sodium/IV fluid volume expansion 7–14 days pre-op';

    const unopposedBetaBlockerBlock =
      input.classicTriadOrKnownPheo && input.betaBlockerOrderedNow && !input.adequateAlphaBlockadeEstablished;

    const crisisTriggerDrugBlock =
      input.classicTriadOrKnownPheo && input.metoclopramideOrSteroidOrHaloperidolOrdered;

    if (alphaBlockadeMandated) {
      directives.push(
        `PHEOCHROMOCYTOMA CATECHOLAMINE CRISIS (BP ${input.systolicBpMmHg}/${input.diastolicBpMmHg} mmHg, HR ${input.heartRateBpm}): ${recommendedFirstLineAgent}. Follow with IV isotonic crystalloid volume resuscitation once alpha-blockade unmasks contracted intravascular volume.`
      );
    } else {
      directives.push(
        `BP ${input.systolicBpMmHg}/${input.diastolicBpMmHg} mmHg: ${recommendedFirstLineAgent}.`
      );
    }

    if (unopposedBetaBlockerBlock) {
      directives.push(
        'UNOPPOSED ALPHA-ADRENERGIC CATASTROPHE BLOCK: STOP BETA-BLOCKER (including Labetalol, Esmolol, Metoprolol, Propranolol)! Blocking beta-2 vasodilation prior to alpha-blockade causes lethal unopposed alpha-1 vasoconstriction, hypertensive crisis, MI, and flash pulmonary edema.'
      );
    }

    if (crisisTriggerDrugBlock) {
      directives.push(
        'CATECHOLAMINE SURGE TRIGGER BLOCK: CANCEL METOCLOPRAMIDE / HALOPERIDOL / SYSTEMIC CORTICOSTEROIDS! Dopamine D2 antagonists and steroids trigger massive acute catecholamine release from chromaffin tumors.'
      );
    }

    return {
      patientId: input.patientId,
      alphaBlockadeMandated,
      recommendedFirstLineAgent,
      unopposedBetaBlockerBlock,
      crisisTriggerDrugBlock,
      pheoDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: PheochromocytomaAlphaBlockInput
  ): Promise<PheochromocytomaAlphaBlockResult> {
    const result = this.evaluatePheoCrisis(input);

    const res = await query(
      `INSERT INTO pheochromocytoma_crisis_logs (
        patient_id, systolic_bp_mmhg, alpha_blockade_mandated,
        unopposed_beta_blocker_block, crisis_trigger_drug_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.systolicBpMmHg,
        result.alphaBlockadeMandated,
        result.unopposedBetaBlockerBlock,
        result.crisisTriggerDrugBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
