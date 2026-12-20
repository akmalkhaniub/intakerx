import { query } from '../db';

export interface RabiesPepRigGuardInput {
  patientId: number;
  patientWeightKg: number;
  category3BiteOrBatExposure: boolean;
  previouslyFullyVaccinated: boolean;
  daysSinceFirstVaccineDose: number; // HRIG contraindicated if > 7 days post-first vaccine
  hrigOrderedAtSameSiteOrSyringeAsVaccine: boolean;
  vaccineOrderedInGlutealRegion: boolean;
}

export interface RabiesPepRigGuardResult {
  id?: number;
  patientId: number;
  hrigIndicated: boolean;
  hrigDoseIu: number; // 20 IU/kg for unvaccinated Cat III within <= 7 days
  vaccineSchedule: string;
  sameSiteNeutralizationBlock: boolean;
  glutealVaccineBlock: boolean;
  hrigAfterDay7Block: boolean;
  rabiesDirectives: string[];
}

export class RabiesPepRigGuardService {
  public static evaluateRabiesPep(input: RabiesPepRigGuardInput): RabiesPepRigGuardResult {
    const directives: string[] = [];

    const hrigAfterDay7Block = !input.previouslyFullyVaccinated && input.daysSinceFirstVaccineDose > 7;
    const hrigIndicated =
      input.category3BiteOrBatExposure && !input.previouslyFullyVaccinated && !hrigAfterDay7Block;
    const hrigDoseIu = hrigIndicated ? Math.round(20 * input.patientWeightKg) : 0;

    const vaccineSchedule = input.previouslyFullyVaccinated
      ? '2-Dose Booster Schedule: Rabies Vaccine IM on Days 0 and 3 (NO HRIG — HRIG suppresses anamnestic response)'
      : '4-Dose Primary Schedule: Rabies Vaccine IM on Days 0, 3, 7, and 14 (add Day 28 if immunocompromised) + HRIG on Day 0';

    const sameSiteNeutralizationBlock = input.hrigOrderedAtSameSiteOrSyringeAsVaccine;
    const glutealVaccineBlock = input.vaccineOrderedInGlutealRegion;

    if (input.category3BiteOrBatExposure) {
      directives.push(
        `WHO CATEGORY III RABIES PEP PROTOCOL: Perform vigorous 15-minute soap-and-water wound irrigation immediately. ${vaccineSchedule}.`
      );
      if (hrigIndicated) {
        directives.push(
          `HRIG WOUND INFILTRATION MANDATED: Administer Human Rabies Immune Globulin ${hrigDoseIu} IU (20 IU/kg) — infiltrate full calculated volume DIRECTLY into and around the wound(s); inject any remaining volume IM at a site distant from the vaccine.`
        );
      } else if (input.previouslyFullyVaccinated) {
        directives.push(
          'PREVIOUSLY VACCINATED GUARD: DO NOT administer HRIG — give Day 0 & Day 3 IM vaccine boosters only.'
        );
      }
    } else {
      directives.push(
        'No Category III transdermal/mucosal/bat exposure documented; assess animal observation/quarantine eligibility.'
      );
    }

    if (sameSiteNeutralizationBlock) {
      directives.push(
        'VACCINE NEUTRALIZATION BLOCK: NEVER administer HRIG and Rabies Vaccine in the SAME SYRINGE or SAME ANATOMIC SITE! HRIG directly neutralizes the vaccine antigen and causes fatal PEP failure.'
      );
    }

    if (glutealVaccineBlock) {
      directives.push(
        'GLUTEAL VACCINE FAILURE BLOCK: CANCEL GLUTEAL (BUTTOCK) RABIES VACCINE INJECTION! Gluteal adipose administration causes documented immunogenicity failure — inject IM into the DELTOID (adults) or ANTEROLATERAL THIGH (young children).'
      );
    }

    if (hrigAfterDay7Block) {
      directives.push(
        `HRIG DAY > 7 CUTOFF GUARD (${input.daysSinceFirstVaccineDose} days > 7): Do NOT administer HRIG more than 7 days after the first vaccine dose — active endogenous antibody production is already established and HRIG may impair it.`
      );
    }

    return {
      patientId: input.patientId,
      hrigIndicated,
      hrigDoseIu,
      vaccineSchedule,
      sameSiteNeutralizationBlock,
      glutealVaccineBlock,
      hrigAfterDay7Block,
      rabiesDirectives: directives
    };
  }

  public static async recordEvaluation(input: RabiesPepRigGuardInput): Promise<RabiesPepRigGuardResult> {
    const result = this.evaluateRabiesPep(input);

    const res = await query(
      `INSERT INTO rabies_pep_rig_logs (
        patient_id, hrig_dose_iu, hrig_indicated,
        same_site_neutralization_block, gluteal_vaccine_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.hrigDoseIu,
        result.hrigIndicated,
        result.sameSiteNeutralizationBlock,
        result.glutealVaccineBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
