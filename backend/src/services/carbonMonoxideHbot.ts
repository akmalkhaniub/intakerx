import { query } from '../db';

export interface CarbonMonoxideInput {
  patientId: number;
  cohbPercentage: number;
  isPregnant: boolean;
  lossOfConsciousnessOrSyncope: boolean;
  neurologicDeficitOrConfusion: boolean;
  myocardialIschemiaOrElevatedTroponin: boolean;
  arterialPh: number;
}

export interface CarbonMonoxideResult {
  id?: number;
  patientId: number;
  cohbPercentage: number;
  hbotMandated: boolean;
  hbotIndicationsMet: string[];
  estimatedHalfLifeMinutes: {
    roomAir: number;
    highFlow100PctO2: number;
    hyperbaricO2_3ATA: number;
  };
  coToxicologyDirectives: string[];
}

export class CarbonMonoxideHbotService {
  public static evaluateCo(input: CarbonMonoxideInput): CarbonMonoxideResult {
    const directives: string[] = [];
    const indications: string[] = [];

    if (input.isPregnant && input.cohbPercentage >= 15.0) {
      indications.push(`Pregnancy with COHb ${input.cohbPercentage}% >= 15% (fetal HbF higher CO affinity & fetal hypoxia)`);
    } else if (input.cohbPercentage >= 25.0) {
      indications.push(`Severe COHb ${input.cohbPercentage}% >= 25%`);
    }

    if (input.lossOfConsciousnessOrSyncope) indications.push('Loss of consciousness / syncope');
    if (input.neurologicDeficitOrConfusion) indications.push('Acute neurologic deficit / cerebellar signs / confusion');
    if (input.myocardialIschemiaOrElevatedTroponin) indications.push('Myocardial ischemia / elevated troponin');
    if (input.arterialPh < 7.1) indications.push(`Severe metabolic acidemia (pH ${input.arterialPh} < 7.1)`);

    const hbotMandated = indications.length > 0;

    directives.push('IMMEDIATE OXYGENATION: Place on 100% FiO2 Non-Rebreather Mask (or ETT) immediately (reduces COHb half-life from ~300 min on room air to ~75 min).');
    directives.push('PULSE OXIMETRY WARNING: Standard 2-wavelength pulse oximetry CANNOT distinguish COHb from OxyHb (falsely normal SpO2 ~98-100%). Track COHb via arterial/venous co-oximetry only.');

    if (hbotMandated) {
      directives.push(
        `HYPERBARIC OXYGEN THERAPY (HBOT 2.5-3.0 ATA) MANDATED (${indications.join('; ')}): Reduces COHb half-life to ~23 min and decreases Delayed Neurologic Sequelae (DNS). Coordinate emergent dive chamber transfer.`
      );
    } else {
      directives.push('Continue 100% high-flow O2 until COHb < 3% and symptoms completely resolve; screen for co-existing Cyanide toxicity if closed-space house fire.');
    }

    return {
      patientId: input.patientId,
      cohbPercentage: input.cohbPercentage,
      hbotMandated,
      hbotIndicationsMet: indications,
      estimatedHalfLifeMinutes: {
        roomAir: 300,
        highFlow100PctO2: 75,
        hyperbaricO2_3ATA: 23
      },
      coToxicologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: CarbonMonoxideInput): Promise<CarbonMonoxideResult> {
    const result = this.evaluateCo(input);

    const res = await query(
      `INSERT INTO carbon_monoxide_hbot_logs (
        patient_id, cohb_percentage, is_pregnant,
        hbot_mandated, hbot_indications_count, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.cohbPercentage,
        input.isPregnant,
        result.hbotMandated,
        result.hbotIndicationsMet.length,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
