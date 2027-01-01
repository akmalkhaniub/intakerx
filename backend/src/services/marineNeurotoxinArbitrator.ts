import { query } from '../db';

export interface MarineNeurotoxinArbitratorInput {
  patientId: number;
  pufferfishOrBlueRingOctopusParalysis: boolean; // Tetrodotoxin
  reefFishColdAllodyniaOrBradycardia: boolean; // Ciguatera
  darkMeatFishFlushingPepperyTaste: boolean; // Scombroid
  dehydratedOrHypotensivePresent: boolean;
  ivMannitolOrderedBeforeRehydration: boolean; // Dangerous in dehydrated Ciguatera
  trueIgeFishAllergyMislabeled: boolean;
}

export interface MarineNeurotoxinArbitratorResult {
  id?: number;
  patientId: number;
  likelyToxinSyndrome:
    | 'TETRODOTOXIN_PARALYSIS'
    | 'CIGUATERA_NEUROTOXIN'
    | 'SCOMBROID_HISTAMINE'
    | 'UNDETERMINED_MARINE';
  airwayVentilatoryAlert: boolean;
  mannitolDehydrationBlock: boolean;
  scombroidMislabelingAlert: boolean;
  marineDirectives: string[];
}

export class MarineNeurotoxinArbitratorService {
  public static evaluateMarineToxin(
    input: MarineNeurotoxinArbitratorInput
  ): MarineNeurotoxinArbitratorResult {
    const directives: string[] = [];

    let likelyToxinSyndrome: MarineNeurotoxinArbitratorResult['likelyToxinSyndrome'] = 'UNDETERMINED_MARINE';
    if (input.pufferfishOrBlueRingOctopusParalysis) {
      likelyToxinSyndrome = 'TETRODOTOXIN_PARALYSIS';
    } else if (input.reefFishColdAllodyniaOrBradycardia) {
      likelyToxinSyndrome = 'CIGUATERA_NEUROTOXIN';
    } else if (input.darkMeatFishFlushingPepperyTaste) {
      likelyToxinSyndrome = 'SCOMBROID_HISTAMINE';
    }

    const airwayVentilatoryAlert = likelyToxinSyndrome === 'TETRODOTOXIN_PARALYSIS';
    const mannitolDehydrationBlock =
      likelyToxinSyndrome === 'CIGUATERA_NEUROTOXIN' &&
      input.dehydratedOrHypotensivePresent &&
      input.ivMannitolOrderedBeforeRehydration;
    const scombroidMislabelingAlert =
      likelyToxinSyndrome === 'SCOMBROID_HISTAMINE' && input.trueIgeFishAllergyMislabeled;

    if (likelyToxinSyndrome === 'TETRODOTOXIN_PARALYSIS') {
      directives.push(
        'TETRODOTOXIN VOLTAGE-GATED Na+-CHANNEL BLOCKADE EMERGENCY: No specific antidote exists — prepare for IMMEDIATE endotracheal intubation and ICU mechanical ventilation (patients remain fully conscious while paralyzed; provide sedation/analgesia!).'
      );
    } else if (likelyToxinSyndrome === 'CIGUATERA_NEUROTOXIN') {
      directives.push(
        'CIGUATERA REEF-FISH NEUROTOXIN PROTOCOL: Treat severe bradycardia/hypotension with IV crystalloids + Atropine. Consider IV Mannitol (1 g/kg over 45 min) within 48–72h ONLY after complete volume resuscitation; advise avoiding alcohol/fish/nuts for 3–6 months.'
      );
    } else if (likelyToxinSyndrome === 'SCOMBROID_HISTAMINE') {
      directives.push(
        'SCOMBROID EXOGENOUS HISTAMINE POISONING: Administer H1 + H2 blockers (Diphenhydramine 25–50 mg IV/PO + Famotidine 20 mg IV/PO) — symptoms typically resolve within 4–12 hours.'
      );
    } else {
      directives.push('Undetermined seafood exposure: Provide supportive care and report suspected clusters to public health.');
    }

    if (mannitolDehydrationBlock) {
      directives.push(
        'HYPOVOLEMIC SHOCK MANNITOL BLOCK: HOLD IV MANNITOL UNTIL VOLUME RESUSCITATION IS COMPLETE! Administering osmotic Mannitol to a dehydrated/hypotensive Ciguatera patient precipitates renal failure and shock.'
      );
    }

    if (scombroidMislabelingAlert) {
      directives.push(
        'FALSE FISH-ALLERGY MISLABELING ALERT: Scombroid is bacterial histamine spoilage (NOT true IgE fish allergy) — remove erroneous lifelong fish allergy label and report restaurant/supplier to Health Department.'
      );
    }

    return {
      patientId: input.patientId,
      likelyToxinSyndrome,
      airwayVentilatoryAlert,
      mannitolDehydrationBlock,
      scombroidMislabelingAlert,
      marineDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: MarineNeurotoxinArbitratorInput
  ): Promise<MarineNeurotoxinArbitratorResult> {
    const result = this.evaluateMarineToxin(input);

    const res = await query(
      `INSERT INTO marine_neurotoxin_logs (
        patient_id, likely_toxin_syndrome, airway_ventilatory_alert,
        mannitol_dehydration_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.likelyToxinSyndrome,
        result.airwayVentilatoryAlert,
        result.mannitolDehydrationBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
