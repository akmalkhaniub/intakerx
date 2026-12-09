import { query } from '../db';

export interface ExtremeHypothermiaInput {
  patientId: number;
  coreTempC: number;
  cardiacArrestPresent: boolean;
  serumPotassiumMeqL: number;
  avalancheAsphyxiaBurial: boolean;
  shocksAlreadyDeliveredBelow30C: number;
}

export interface ExtremeHypothermiaResult {
  id?: number;
  patientId: number;
  coreTempC: number;
  swissStage: 'NORMOTHERMIC' | 'HT_I (32-35C)' | 'HT_II (28-32C)' | 'HT_III (24-28C)' | 'HT_IV (<24C)';
  vaEcmoRewarmingIndicated: boolean;
  holdAclsDrugsBelow30C: boolean;
  maxShocksReachedBelow30C: boolean;
  irreversibleLysisFutility: boolean;
  hypothermiaDirectives: string[];
}

export class ExtremeHypothermiaSwissService {
  public static evaluateHypothermia(input: ExtremeHypothermiaInput): ExtremeHypothermiaResult {
    const directives: string[] = [];

    let swissStage: ExtremeHypothermiaResult['swissStage'] = 'NORMOTHERMIC';
    if (input.coreTempC < 24.0) swissStage = 'HT_IV (<24C)';
    else if (input.coreTempC < 28.0) swissStage = 'HT_III (24-28C)';
    else if (input.coreTempC < 32.0) swissStage = 'HT_II (28-32C)';
    else if (input.coreTempC < 35.0) swissStage = 'HT_I (32-35C)';

    const potassiumFutilityCutoff = input.avalancheAsphyxiaBurial ? 10.0 : 12.0;
    const irreversibleLysisFutility = input.cardiacArrestPresent && input.serumPotassiumMeqL > potassiumFutilityCutoff;

    const vaEcmoRewarmingIndicated =
      !irreversibleLysisFutility &&
      (input.cardiacArrestPresent || input.coreTempC < 28.0);

    const holdAclsDrugsBelow30C = input.coreTempC < 30.0;
    const maxShocksReachedBelow30C = input.coreTempC < 30.0 && input.shocksAlreadyDeliveredBelow30C >= 3;

    if (irreversibleLysisFutility) {
      directives.push(
        `FUTILITY BIOMARKER (K+ ${input.serumPotassiumMeqL} > ${potassiumFutilityCutoff} mEq/L): Indicates irreversible hypoxic cell lysis prior to cooling; ECLS resuscitation unlikely to succeed.`
      );
    } else if (vaEcmoRewarmingIndicated) {
      directives.push(
        `SWISS STAGE ${swissStage} (${input.coreTempC}°C): Activate VA-ECMO / Cardiopulmonary Bypass STAT for active core rewarming (target 4-8°C/hr) with continuous mechanical CPR.`
      );
    } else {
      directives.push(`Swiss Stage ${swissStage}: Active external rewarming (forced-air Bair Hugger) + warmed IV crystalloids (40-42°C). Handle gently to avoid triggering VF.`);
    }

    if (holdAclsDrugsBelow30C) {
      directives.push(
        'HYPOTHERMIC ACLS GUARDRAIL (Core < 30°C): WITHHOLD routine Epinephrine & Amiodarone! Cold myocardium is unresponsive and drugs accumulate to toxic levels upon rewarming. Resume at double dosing intervals between 30-35°C.'
      );
    }

    if (maxShocksReachedBelow30C) {
      directives.push(
        `DEFIBRILLATION CEILING REACHED (${input.shocksAlreadyDeliveredBelow30C} shocks < 30°C): Defer further shocks until core temperature is rewarmed > 30°C.`
      );
    }

    directives.push('RULE OF REWARMING: Patient is NOT dead until warm (>= 32°C) and dead — continue CPR during transport to ECLS center.');

    return {
      patientId: input.patientId,
      coreTempC: input.coreTempC,
      swissStage,
      vaEcmoRewarmingIndicated,
      holdAclsDrugsBelow30C,
      maxShocksReachedBelow30C,
      irreversibleLysisFutility,
      hypothermiaDirectives: directives
    };
  }

  public static async recordEvaluation(input: ExtremeHypothermiaInput): Promise<ExtremeHypothermiaResult> {
    const result = this.evaluateHypothermia(input);

    const res = await query(
      `INSERT INTO extreme_hypothermia_swiss_logs (
        patient_id, core_temp_c, swiss_stage,
        va_ecmo_rewarming_indicated, hold_acls_drugs_below_30c, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.coreTempC,
        result.swissStage,
        result.vaEcmoRewarmingIndicated,
        result.holdAclsDrugsBelow30C,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
