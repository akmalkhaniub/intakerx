import { query } from '../db';

export interface NecrotizingFasciitisInput {
  patientId: number;
  crpMgL: number; // >= 150 => +4
  wbcK: number; // 15-25 => +1, > 25 => +2
  hemoglobinGDl: number; // 11-13.5 => +1, < 11 => +2
  sodiumMeqL: number; // < 135 => +2
  creatinineMgDl: number; // > 1.6 => +2
  glucoseMgDl: number; // > 180 => +1
  crepitusOrSubcutaneousGas: boolean;
  hemorrhagicBullaeOrSkinNecrosis: boolean;
  painOutOfProportion: boolean;
  septicShockOrHypotension: boolean;
  suspectedGroupAStrepToxicShock: boolean;
}

export interface NecrotizingFasciitisResult {
  id?: number;
  patientId: number;
  lrinecScore: number; // 0-13
  lrinecRiskTier: 'LOW_RISK (<6)' | 'INTERMEDIATE_RISK (6-7)' | 'HIGH_RISK (>=8)';
  hardSignsOverride: boolean;
  emergentDebridementMandated: boolean;
  empiricAntibioticRegimen: string;
  surgicalInfectiousDirectives: string[];
}

export class NecrotizingFasciitisLrinecService {
  public static evaluateNsti(input: NecrotizingFasciitisInput): NecrotizingFasciitisResult {
    const directives: string[] = [];

    // 1. Validated LRINEC Score (0-13)
    let score = 0;
    if (input.crpMgL >= 150) score += 4;
    if (input.wbcK > 25) score += 2;
    else if (input.wbcK >= 15) score += 1;

    if (input.hemoglobinGDl < 11.0) score += 2;
    else if (input.hemoglobinGDl <= 13.5) score += 1;

    if (input.sodiumMeqL < 135) score += 2;
    if (input.creatinineMgDl > 1.6) score += 2;
    if (input.glucoseMgDl > 180) score += 1;

    const lrinecRiskTier: NecrotizingFasciitisResult['lrinecRiskTier'] =
      score >= 8 ? 'HIGH_RISK (>=8)' : score >= 6 ? 'INTERMEDIATE_RISK (6-7)' : 'LOW_RISK (<6)';

    // 2. Hard Clinical Signs Override (LRINEC has low sensitivity; clinical signs ALWAYS override)
    const hardSignsOverride =
      input.crepitusOrSubcutaneousGas ||
      input.hemorrhagicBullaeOrSkinNecrosis ||
      input.painOutOfProportion ||
      input.septicShockOrHypotension;

    const emergentDebridementMandated = hardSignsOverride || score >= 6;

    const empiricAntibioticRegimen =
      'Vancomycin (or Linezolid) + Piperacillin-Tazobactam (or Meropenem) + Clindamycin 900 mg IV q8h (ribosomal antitoxin suppression)';

    if (hardSignsOverride) {
      directives.push(
        `HARD-SIGNS CLINICAL OVERRIDE (LRINEC ${score}/13): Immediate Operating Room activation for radical surgical debridement (< 6 hours)! Do NOT delay surgery for CT, MRI, or a low LRINEC score.`
      );
    } else if (score >= 8) {
      directives.push(
        `HIGH-RISK NSTI (LRINEC ${score}/13 >= 8, >= 75% PPV): Urgent General/Orthopedic Surgery consultation for operative fascial inspection and debridement.`
      );
    } else if (score >= 6) {
      directives.push(
        `INTERMEDIATE-RISK NSTI (LRINEC ${score}/13): Urgent surgical evaluation, serial bedside skin border marking q1h, and immediate broad-spectrum + antitoxin IV antibiotics.`
      );
    } else {
      directives.push(`Low LRINEC score (${score}/13) without hard signs: Continue close serial exams (LRINEC cannot safely rule out early NSTI alone).`);
    }

    directives.push(`EMPIRIC ANTIMICROBIAL + ANTITOXIN BUNDLE: ${empiricAntibioticRegimen}.`);

    if (input.suspectedGroupAStrepToxicShock) {
      directives.push(
        'STREPTOCOCCAL TOXIC SHOCK SYNDROME ADJUNCT: Consider IVIG (1 g/kg Day 1, then 0.5 g/kg Days 2-3) to neutralize Group A Strep superantigen exotoxins.'
      );
    }

    return {
      patientId: input.patientId,
      lrinecScore: score,
      lrinecRiskTier,
      hardSignsOverride,
      emergentDebridementMandated,
      empiricAntibioticRegimen,
      surgicalInfectiousDirectives: directives
    };
  }

  public static async recordEvaluation(input: NecrotizingFasciitisInput): Promise<NecrotizingFasciitisResult> {
    const result = this.evaluateNsti(input);

    const res = await query(
      `INSERT INTO necrotizing_fasciitis_lrinec_logs (
        patient_id, lrinec_score, lrinec_risk_tier, hard_signs_override,
        emergent_debridement_mandated, clindamycin_antitoxin_included, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.lrinecScore,
        result.lrinecRiskTier,
        result.hardSignsOverride,
        result.emergentDebridementMandated,
        true,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
