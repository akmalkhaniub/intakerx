import { query } from '../db';

export interface IsoniazidPyridoxineSeizureInput {
  patientId: number;
  patientWeightKg: number;
  knownInhIngestedGrams: number; // 0 if unknown
  activeSeizuresOrComa: boolean;
  serumLactateMmolL: number;
  phenytoinOrFosphenytoinOrdered: boolean;
}

export interface IsoniazidPyridoxineSeizureResult {
  id?: number;
  patientId: number;
  pyridoxineStatMandated: boolean;
  pyridoxineDoseGrams: number; // gram-for-gram if known; else 5g adult (70 mg/kg peds max 5g)
  phenytoinIneffectiveBlock: boolean;
  benzodiazepineSynergyMandated: boolean;
  inhDirectives: string[];
}

export class IsoniazidPyridoxineSeizureService {
  public static evaluateIsoniazid(input: IsoniazidPyridoxineSeizureInput): IsoniazidPyridoxineSeizureResult {
    const directives: string[] = [];

    const pyridoxineStatMandated =
      input.activeSeizuresOrComa || input.knownInhIngestedGrams >= 1.5 || input.serumLactateMmolL >= 4.0;

    let pyridoxineDoseGrams = 0;
    if (pyridoxineStatMandated) {
      if (input.knownInhIngestedGrams > 0) {
        pyridoxineDoseGrams = Number(input.knownInhIngestedGrams.toFixed(1));
      } else {
        pyridoxineDoseGrams = Number(Math.min(5.0, (70 * input.patientWeightKg) / 1000).toFixed(1));
      }
    }

    const phenytoinIneffectiveBlock = input.phenytoinOrFosphenytoinOrdered;
    const benzodiazepineSynergyMandated = input.activeSeizuresOrComa;

    if (pyridoxineStatMandated) {
      const dosingBasis =
        input.knownInhIngestedGrams > 0
          ? `gram-for-gram match for ${input.knownInhIngestedGrams} g INH ingested`
          : 'unknown ingestion amount (70 mg/kg capped at 5.0 g empiric bolus)';
      directives.push(
        `STAT IV PYRIDOXINE (VITAMIN B6) MANDATED: Infuse ${pyridoxineDoseGrams} g IV over 5–10 minutes (${dosingBasis}). Repeat q5–20 min until seizures terminate — replenishes pyridoxal-5'-phosphate to restore CNS GABA synthesis.`
      );
    } else {
      directives.push(
        'Low-risk INH exposure without seizures or lactic acidosis; observe 6 hours with seizure precautions and check basic metabolic panel.'
      );
    }

    if (benzodiazepineSynergyMandated) {
      directives.push(
        'BENZODIAZEPINE SYNERGY DIRECTIVE: Co-administer IV Lorazepam 4 mg or Diazepam 10 mg alongside Pyridoxine — GABA restoration unlocks benzodiazepine efficacy.'
      );
    }

    if (phenytoinIneffectiveBlock) {
      directives.push(
        'INEFFECTIVE AED & CYP2C19 TOXICITY BLOCK: CANCEL PHENYTOIN / FOSPHENYTOIN! Phenytoin fails to halt GABA-depletion seizures and Isoniazid inhibits phenytoin clearance via CYP2C19.'
      );
    }

    if (input.serumLactateMmolL >= 8.0) {
      directives.push(
        `SEVERE SEIZURE-DRIVEN LACTIC ACIDOSIS (Lactate ${input.serumLactateMmolL} mmol/L): Acidosis typically clears rapidly once Pyridoxine terminates status epilepticus — prioritize B6 over aggressive sodium bicarbonate.`
      );
    }

    return {
      patientId: input.patientId,
      pyridoxineStatMandated,
      pyridoxineDoseGrams,
      phenytoinIneffectiveBlock,
      benzodiazepineSynergyMandated,
      inhDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: IsoniazidPyridoxineSeizureInput
  ): Promise<IsoniazidPyridoxineSeizureResult> {
    const result = this.evaluateIsoniazid(input);

    const res = await query(
      `INSERT INTO isoniazid_pyridoxine_logs (
        patient_id, pyridoxine_dose_grams, pyridoxine_stat_mandated,
        phenytoin_ineffective_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.pyridoxineDoseGrams,
        result.pyridoxineStatMandated,
        result.phenytoinIneffectiveBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
