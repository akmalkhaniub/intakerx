import { query } from '../db';

export interface SpinalEpiduralAbscessInput {
  patientId: number;
  severeLocalizedBackPain: boolean;
  ivduOrBacteremiaOrEpiduralProcedure: boolean;
  feverOrElevatedEsrCrp: boolean;
  neurologicDeficitOrSepsisPresent: boolean;
  lumbarPunctureOrdered: boolean; // Seeds purulent meningitis & risks coning!
  antibioticsHeldWaitingForBiopsy: boolean;
}

export interface SpinalEpiduralAbscessResult {
  id?: number;
  patientId: number;
  statMriAndNeurosurgMandated: boolean;
  lumbarPunctureSeedingBlock: boolean;
  abxDelayForBiopsyBlock: boolean;
  empiricAntibioticRegimen: string;
  seaDirectives: string[];
}

export class SpinalEpiduralAbscessService {
  public static evaluateSea(input: SpinalEpiduralAbscessInput): SpinalEpiduralAbscessResult {
    const directives: string[] = [];

    const statMriAndNeurosurgMandated =
      input.severeLocalizedBackPain &&
      (input.ivduOrBacteremiaOrEpiduralProcedure || input.feverOrElevatedEsrCrp || input.neurologicDeficitOrSepsisPresent);

    const lumbarPunctureSeedingBlock = statMriAndNeurosurgMandated && input.lumbarPunctureOrdered;
    const abxDelayForBiopsyBlock =
      statMriAndNeurosurgMandated && input.neurologicDeficitOrSepsisPresent && input.antibioticsHeldWaitingForBiopsy;

    const empiricAntibioticRegimen =
      'IV Vancomycin (15–20 mg/kg, MRSA coverage) + IV Cefepime 2 g q8h (or Meropenem 2 g q8h for Gram-negative/Pseudomonas coverage)';

    if (statMriAndNeurosurgMandated) {
      directives.push(
        `SPINAL EPIDURAL ABSCESS (SEA) EMERGENCY: Obtain STAT MRI of the ENTIRE spine with and without gadolinium (skip lesions occur in 10–20%) and consult Neurosurgery STAT for emergent decompression. Draw 2 sets of blood cultures.`
      );
      directives.push(`EMPIRIC ANTIMICROBIALS: ${empiricAntibioticRegimen}.`);
    } else {
      directives.push(
        'Low pre-test probability for SEA; obtain ESR/CRP if risk factors emerge and provide strict neurologic return precautions.'
      );
    }

    if (lumbarPunctureSeedingBlock) {
      directives.push(
        'PURULENT MENINGITIS SEEDING BLOCK: CANCEL LUMBAR PUNCTURE (LP)! Passing an LP needle through an infected epidural space seeds purulent meningitis directly into the CSF and risks acute neurologic deterioration/herniation.'
      );
    }

    if (abxDelayForBiopsyBlock) {
      directives.push(
        'NEUROLOGIC / SEPSIS ANTIBIOTIC DELAY BLOCK: DO NOT HOLD ANTIBIOTICS WAITING FOR CT-GUIDED BIOPSY! Active neurologic deficit or sepsis mandates immediate IV Vancomycin + Cefepime/Meropenem after blood cultures.'
      );
    }

    return {
      patientId: input.patientId,
      statMriAndNeurosurgMandated,
      lumbarPunctureSeedingBlock,
      abxDelayForBiopsyBlock,
      empiricAntibioticRegimen,
      seaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: SpinalEpiduralAbscessInput
  ): Promise<SpinalEpiduralAbscessResult> {
    const result = this.evaluateSea(input);

    const res = await query(
      `INSERT INTO spinal_epidural_abscess_logs (
        patient_id, stat_mri_neurosurg_mandated, lumbar_puncture_seeding_block,
        abx_delay_for_biopsy_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.statMriAndNeurosurgMandated,
        result.lumbarPunctureSeedingBlock,
        result.abxDelayForBiopsyBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
