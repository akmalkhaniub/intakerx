import { query } from '../db';

export interface WernickeThiamineEncephalopathyInput {
  patientId: number;
  dietaryDeficiencyOrAlcoholOrBariatric: boolean; // Caine criterion 1
  oculomotorAbnormalities: boolean; // nystagmus, CN VI palsy, conjugate gaze palsy (Caine 2)
  cerebellarDysfunctionAtaxia: boolean; // Caine criterion 3
  alteredMentalStatusOrMemoryImpairment: boolean; // Caine criterion 4
  serumMagnesiumMgDl: number; // < 1.8 blocks thiamine cofactor activation
  lowDose100MgOrOralThiamineOrdered: boolean;
  ivDextroseOrderedBeforeThiamine: boolean;
  severeHypoglycemiaUnder60: boolean;
}

export interface WernickeThiamineEncephalopathyResult {
  id?: number;
  patientId: number;
  caineCriteriaScore: number; // 0-4; >= 2 presumptive Wernicke
  highDoseIvThiamineMandated: boolean;
  underdosingOrOralBlock: boolean;
  dextroseBeforeThiamineBlock: boolean;
  magnesiumCofactorRepletionRequired: boolean;
  wernickeDirectives: string[];
}

export class WernickeThiamineEncephalopathyService {
  public static evaluateWernicke(input: WernickeThiamineEncephalopathyInput): WernickeThiamineEncephalopathyResult {
    const directives: string[] = [];

    const caineCriteriaScore =
      (input.dietaryDeficiencyOrAlcoholOrBariatric ? 1 : 0) +
      (input.oculomotorAbnormalities ? 1 : 0) +
      (input.cerebellarDysfunctionAtaxia ? 1 : 0) +
      (input.alteredMentalStatusOrMemoryImpairment ? 1 : 0);

    const highDoseIvThiamineMandated = caineCriteriaScore >= 2;
    const underdosingOrOralBlock = highDoseIvThiamineMandated && input.lowDose100MgOrOralThiamineOrdered;
    const dextroseBeforeThiamineBlock =
      highDoseIvThiamineMandated && input.ivDextroseOrderedBeforeThiamine && !input.severeHypoglycemiaUnder60;
    const magnesiumCofactorRepletionRequired = input.serumMagnesiumMgDl < 1.8;

    if (highDoseIvThiamineMandated) {
      directives.push(
        `PRESUMPTIVE WERNICKE ENCEPHALOPATHY (Caine Score ${caineCriteriaScore}/4 >= 2): STAT High-Dose IV Thiamine 500 mg IV over 30 min TID × 2–3 days, then 250 mg IV daily × 5 days. Do NOT wait for MRI or whole-blood thiamine levels.`
      );
    } else {
      directives.push(
        `Caine Score ${caineCriteriaScore}/4 (< 2): If malnutrition/alcohol use present, give prophylactic Thiamine 100–250 mg IV/IM daily.`
      );
    }

    if (underdosingOrOralBlock) {
      directives.push(
        'SUBTHERAPEUTIC THIAMINE DOSE BLOCK: UPGRADE FROM 100 mg / ORAL THIAMINE TO 500 mg IV TID! Oral bioavailability is severely impaired in alcohol use/bariatric surgery/hyperemesis, and 100 mg IV fails to achieve passive blood-brain barrier diffusion in acute Wernicke.'
      );
    }

    if (dextroseBeforeThiamineBlock) {
      directives.push(
        'KORSAKOFF PRECIPITATION BLOCK: ADMINISTER IV THIAMINE BEFORE NON-EMERGENT IV DEXTROSE! Unopposed glucose loading exhausts residual thiamine pyrophosphate and precipitates irreversible Wernicke-Korsakoff psychosis (if BG < 60 mg/dL, give dextrose immediately alongside IV Thiamine).'
      );
    }

    if (magnesiumCofactorRepletionRequired) {
      directives.push(
        `HYPOMAGNESEMIA COFACTOR GUARD (Mg2+ ${input.serumMagnesiumMgDl} mg/dL < 1.8): Administer IV Magnesium Sulfate 2 g immediately — Magnesium is an obligatory cofactor for thiamine-dependent transketolase and pyruvate dehydrogenase.`
      );
    }

    return {
      patientId: input.patientId,
      caineCriteriaScore,
      highDoseIvThiamineMandated,
      underdosingOrOralBlock,
      dextroseBeforeThiamineBlock,
      magnesiumCofactorRepletionRequired,
      wernickeDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: WernickeThiamineEncephalopathyInput
  ): Promise<WernickeThiamineEncephalopathyResult> {
    const result = this.evaluateWernicke(input);

    const res = await query(
      `INSERT INTO wernicke_thiamine_logs (
        patient_id, caine_criteria_score, high_dose_iv_thiamine_mandated,
        underdosing_or_oral_block, dextrose_before_thiamine_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.caineCriteriaScore,
        result.highDoseIvThiamineMandated,
        result.underdosingOrOralBlock,
        result.dextroseBeforeThiamineBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
