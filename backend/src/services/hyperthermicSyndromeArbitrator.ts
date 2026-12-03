import { query } from '../db';

export interface HyperthermicSyndromeInput {
  patientId: number;
  coreTemperatureC: number;
  volatileAnestheticOrSuccinylcholineExposure: boolean;
  serotonergicAgentExposure: boolean;
  dopamineAntagonistExposure: boolean;
  endTidalCo2Mmhg: number;
  masseterSpasmOrGeneralizedRigidity: boolean;
  leadPipeRigidity: boolean;
  spontaneousOrInducibleClonus: boolean;
  ocularClonusOrHyperreflexia: boolean;
  creatineKinaseUL: number;
  patientWeightKg: number;
}

export interface HyperthermicSyndromeResult {
  id?: number;
  patientId: number;
  primarySyndrome: 'MALIGNANT_HYPERTHERMIA' | 'SEROTONIN_SYNDROME' | 'NEUROLEPTIC_MALIGNANT_SYNDROME' | 'UNDIFFERENTIATED_HYPERTHERMIA';
  larachMhScore: number;
  hunterSsPositive: boolean;
  nmsLikelihood: 'HIGH' | 'MODERATE' | 'LOW';
  dantroleneIndicated: boolean;
  dantroleneInitialDoseMg: number;
  cyproheptadineIndicated: boolean;
  bromocriptineIndicated: boolean;
  syndromeDirectives: string[];
}

export class HyperthermicSyndromeArbitratorService {
  public static evaluateSyndrome(input: HyperthermicSyndromeInput): HyperthermicSyndromeResult {
    const directives: string[] = [];

    // 1. Larach Malignant Hyperthermia Clinical Grading Scale (simplified core indicators)
    let larachMhScore = 0;
    if (input.masseterSpasmOrGeneralizedRigidity && input.volatileAnestheticOrSuccinylcholineExposure) larachMhScore += 15;
    if (input.creatineKinaseUL > 20000) larachMhScore += 15;
    else if (input.creatineKinaseUL > 10000) larachMhScore += 10;
    if (input.endTidalCo2Mmhg > 55) larachMhScore += 15;
    if (input.coreTemperatureC > 38.8) larachMhScore += 15;

    // 2. Hunter Serotonin Toxicity Criteria
    const hunterSsPositive =
      input.serotonergicAgentExposure &&
      (input.spontaneousOrInducibleClonus ||
        (input.ocularClonusOrHyperreflexia && input.coreTemperatureC > 38.0));

    // 3. Neuroleptic Malignant Syndrome Likelihood
    let nmsLikelihood: HyperthermicSyndromeResult['nmsLikelihood'] = 'LOW';
    if (input.dopamineAntagonistExposure && input.leadPipeRigidity && input.coreTemperatureC >= 38.0) {
      nmsLikelihood = input.creatineKinaseUL >= 1000 ? 'HIGH' : 'MODERATE';
    } else if (input.dopamineAntagonistExposure && input.leadPipeRigidity) {
      nmsLikelihood = 'MODERATE';
    }

    // 4. Primary Syndrome Arbitration & Targeted Antidotes
    let primarySyndrome: HyperthermicSyndromeResult['primarySyndrome'] = 'UNDIFFERENTIATED_HYPERTHERMIA';
    let dantroleneIndicated = false;
    let dantroleneInitialDoseMg = 0;
    let cyproheptadineIndicated = false;
    let bromocriptineIndicated = false;

    if (input.volatileAnestheticOrSuccinylcholineExposure && larachMhScore >= 35) {
      primarySyndrome = 'MALIGNANT_HYPERTHERMIA';
      dantroleneIndicated = true;
      dantroleneInitialDoseMg = Number((2.5 * input.patientWeightKg).toFixed(1));
      directives.push(
        `MALIGNANT HYPERTHERMIA CRISIS (Larach Score ${larachMhScore}): STOP all volatile anesthetics & succinylcholine immediately. Hyperventilate with 100% O2 at >= 10 L/min.`
      );
      directives.push(
        `STAT DANTROLENE: Administer ${dantroleneInitialDoseMg} mg IV (2.5 mg/kg) rapid push; repeat q5min up to 10 mg/kg until EtCO2, rigidity, and hyperthermia resolve.`
      );
      directives.push('Monitor for lethal hyperkalemia, rhabdomyolysis, and DIC; avoid calcium channel blockers (risk of cardiovascular collapse with dantrolene).');
    } else if (hunterSsPositive) {
      primarySyndrome = 'SEROTONIN_SYNDROME';
      cyproheptadineIndicated = true;
      directives.push(
        'SEROTONIN SYNDROME (Hunter Criteria POSITIVE): Neuromuscular excitation with clonus/hyperreflexia. Discontinue all serotonergic agents.'
      );
      directives.push(
        'FIRST-LINE THERAPY: Aggressive IV Benzodiazepines (Lorazepam/Diazepam) for agitation & autonomic control + Cyproheptadine 12 mg PO/NG load, then 2 mg q2h until clinical response.'
      );
      directives.push('PROHIBITED: Do NOT administer Bromocriptine (worsens serotonergic tone) or Succinylcholine (hyperkalemia risk). If temp > 41.1°C, intubate with non-depolarizing paralytic (Rocuronium).');
    } else if (nmsLikelihood === 'HIGH' || nmsLikelihood === 'MODERATE') {
      primarySyndrome = 'NEUROLEPTIC_MALIGNANT_SYNDROME';
      bromocriptineIndicated = true;
      if (input.coreTemperatureC >= 40.0 || input.creatineKinaseUL >= 10000) {
        dantroleneIndicated = true;
        dantroleneInitialDoseMg = Number((1.5 * input.patientWeightKg).toFixed(1));
      }
      directives.push(
        `NEUROLEPTIC MALIGNANT SYNDROME (${nmsLikelihood} Likelihood): Lead-pipe rigidity + dopamine blockade (CK ${input.creatineKinaseUL} U/L). Stop all antipsychotics / restart abruptly withdrawn levodopa.`
      );
      directives.push(
        'TARGETED PHARMACOTHERAPY: Bromocriptine 2.5 - 5 mg PO/NG q8h (dopamine D2 agonist) + IV Benzodiazepines.'
      );
      if (dantroleneIndicated) {
        directives.push(`SEVERE NMS ADJUNCT: Dantrolene ${dantroleneInitialDoseMg} mg IV (1.5 mg/kg) for extreme rigidity and hyperthermia.`);
      }
    } else {
      directives.push('Undifferentiated severe hyperthermia: Initiate active evaporative/ice-pack cooling, rule out heat stroke, thyroid storm, and CNS infection.');
    }

    return {
      patientId: input.patientId,
      primarySyndrome,
      larachMhScore,
      hunterSsPositive,
      nmsLikelihood,
      dantroleneIndicated,
      dantroleneInitialDoseMg,
      cyproheptadineIndicated,
      bromocriptineIndicated,
      syndromeDirectives: directives
    };
  }

  public static async recordEvaluation(input: HyperthermicSyndromeInput): Promise<HyperthermicSyndromeResult> {
    const result = this.evaluateSyndrome(input);

    const res = await query(
      `INSERT INTO hyperthermic_syndrome_evals (
        patient_id, primary_syndrome, larach_mh_score, hunter_ss_positive,
        nms_likelihood, dantrolene_indicated, cyproheptadine_indicated,
        bromocriptine_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id`,
      [
        input.patientId,
        result.primarySyndrome,
        result.larachMhScore,
        result.hunterSsPositive,
        result.nmsLikelihood,
        result.dantroleneIndicated,
        result.cyproheptadineIndicated,
        result.bromocriptineIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
