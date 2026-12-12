import { query } from '../db';

export interface LithiumExtripInput {
  patientId: number;
  lithiumLevelMeqL: number;
  toxicityPattern: 'ACUTE' | 'ACUTE_ON_CHRONIC' | 'CHRONIC';
  egfrMlMin: number;
  alteredConsciousnessOrSeizuresOrArrhythmia: boolean;
  loopOrThiazideDiureticActive: boolean;
  sustainedReleaseAcuteIngestion: boolean;
}

export interface LithiumExtripResult {
  id?: number;
  patientId: number;
  lithiumLevelMeqL: number;
  toxicityPattern: string;
  extripHdMandated: boolean;
  diureticReabsorptionAlert: boolean;
  wholeBowelIrrigationConsidered: boolean;
  lithiumDirectives: string[];
}

export class LithiumExtripNeurotoxicityService {
  public static evaluateLithium(input: LithiumExtripInput): LithiumExtripResult {
    const directives: string[] = [];

    // Validated EXTRIP Lithium Hemodialysis Criteria
    const extripHdMandated =
      input.lithiumLevelMeqL > 5.0 ||
      (input.lithiumLevelMeqL > 4.0 && input.egfrMlMin < 45) ||
      input.alteredConsciousnessOrSeizuresOrArrhythmia;

    const diureticReabsorptionAlert = input.loopOrThiazideDiureticActive;
    const wholeBowelIrrigationConsidered = input.toxicityPattern !== 'CHRONIC' && input.sustainedReleaseAcuteIngestion;

    if (extripHdMandated) {
      directives.push(
        `EXTRIP EMERGENT HEMODIALYSIS MANDATED (Li ${input.lithiumLevelMeqL} mEq/L, eGFR ${input.egfrMlMin}, Neuro/Cardiac: ${input.alteredConsciousnessOrSeizuresOrArrhythmia}): Activate Nephrology STAT for Intermittent Hemodialysis (target Li < 1.0 mEq/L; recheck 6h post-HD for intracellular rebound!).`
      );
    } else {
      directives.push(
        `Supportive Clearance (${input.toxicityPattern}, Li ${input.lithiumLevelMeqL} mEq/L): Administer 0.9% NaCl IV to restore GFR & sodium-mediated proximal tubule clearance; check serial Li q4h.`
      );
    }

    if (input.toxicityPattern === 'CHRONIC' && input.lithiumLevelMeqL >= 1.5) {
      directives.push(
        'CHRONIC LITHIUM NEUROTOXICITY WARNING: Chronic exposure saturates CNS tissue — severe irreversible neurotoxicity (SILENT syndrome, cerebellar ataxia) occurs even at modest levels (1.5-2.5 mEq/L). Treat based on clinical exam, NOT level alone!'
      );
    }

    if (diureticReabsorptionAlert) {
      directives.push(
        'DIURETIC HAZARD: STOP Thiazide / Loop Diuretics & NSAIDs/ACEi immediately! Volume contraction increases proximal tubule lithium reabsorption and worsens toxicity.'
      );
    }

    if (wholeBowelIrrigationConsidered) {
      directives.push('SUSTAINED-RELEASE DECONTAMINATION: Activated charcoal does NOT bind lithium! Consider Whole Bowel Irrigation (PEG 1-2 L/h) if airway is protected.');
    }

    return {
      patientId: input.patientId,
      lithiumLevelMeqL: input.lithiumLevelMeqL,
      toxicityPattern: input.toxicityPattern,
      extripHdMandated,
      diureticReabsorptionAlert,
      wholeBowelIrrigationConsidered,
      lithiumDirectives: directives
    };
  }

  public static async recordEvaluation(input: LithiumExtripInput): Promise<LithiumExtripResult> {
    const result = this.evaluateLithium(input);

    const res = await query(
      `INSERT INTO lithium_extrip_logs (
        patient_id, lithium_level_meq_l, toxicity_pattern,
        extrip_hd_mandated, diuretic_reabsorption_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.lithiumLevelMeqL,
        result.toxicityPattern,
        result.extripHdMandated,
        result.diureticReabsorptionAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
