import { query } from '../db';

export interface SympathomimeticStormGuardInput {
  patientId: number;
  coreTempC: number; // >= 40.0 => lethal hyperthermia rapid cooling
  systolicBpMmHg: number;
  heartRateBpm: number;
  severeAgitationOrCocaineChestPain: boolean;
  betaBlockerOrdered: boolean; // Propranolol/Metoprolol worsens cocaine coronary vasospasm
  haloperidolOrAnticholinergicOrdered: boolean; // impairs sweating, lowers seizure threshold, QT
}

export interface SympathomimeticStormGuardResult {
  id?: number;
  patientId: number;
  highDoseBenzodiazepineMandated: boolean;
  rapidCoolingMandated: boolean;
  betaBlockerVasospasmBlock: boolean;
  haloperidolAnticholBlock: boolean;
  sympathomimeticDirectives: string[];
}

export class SympathomimeticStormGuardService {
  public static evaluateStorm(input: SympathomimeticStormGuardInput): SympathomimeticStormGuardResult {
    const directives: string[] = [];

    const highDoseBenzodiazepineMandated =
      input.severeAgitationOrCocaineChestPain || input.systolicBpMmHg >= 180 || input.heartRateBpm >= 130;
    const rapidCoolingMandated = input.coreTempC >= 40.0;
    const betaBlockerVasospasmBlock = input.betaBlockerOrdered;
    const haloperidolAnticholBlock = input.haloperidolOrAnticholinergicOrdered;

    if (highDoseBenzodiazepineMandated) {
      directives.push(
        `SYMPATHOMIMETIC STORM FIRST-LINE PROTOCOL (BP ${input.systolicBpMmHg}, HR ${input.heartRateBpm}): Administer escalating IV Benzodiazepines (Diazepam 10 mg or Lorazepam 2–4 mg IV q5–10 min) for central sympatholysis; add IV Nitroglycerin or Phentolamine for refractory cocaine coronary vasospasm/hypertension.`
      );
    } else {
      directives.push(
        'Mild sympathomimetic toxicity: Supportive care, IV hydration, and monitor CK/ECG/temperature.'
      );
    }

    if (rapidCoolingMandated) {
      directives.push(
        `LETHAL HYPERTHERMIA RAPID COOLING MANDATED (Temp ${input.coreTempC}°C >= 40.0°C): Initiate immediate ice-water immersion or evaporative mist + fan cooling targeting < 38.5°C within 30 minutes. Antipyretics (acetaminophen/NSAIDs) are INEFFECTIVE for drug-induced hyperthermia.`
      );
    }

    if (betaBlockerVasospasmBlock) {
      directives.push(
        'CORONARY VASOSPASM BLOCK: AVOID BETA-BLOCKERS (Propranolol / Metoprolol)! Unopposed alpha-adrenergic stimulation during acute cocaine/sympathomimetic toxicity exacerbates coronary artery vasospasm and myocardial infarction.'
      );
    }

    if (haloperidolAnticholBlock) {
      directives.push(
        'HYPERTHERMIA & SEIZURE HAZARD BLOCK: STOP HALOPERIDOL / DROPERIDOL / ANTICHOLINERGICS! Butyrophenones and anticholinergics impair thermoregulatory sweating, lower the seizure threshold, and prolong the QT interval during sympathomimetic storm.'
      );
    }

    return {
      patientId: input.patientId,
      highDoseBenzodiazepineMandated,
      rapidCoolingMandated,
      betaBlockerVasospasmBlock,
      haloperidolAnticholBlock,
      sympathomimeticDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: SympathomimeticStormGuardInput
  ): Promise<SympathomimeticStormGuardResult> {
    const result = this.evaluateStorm(input);

    const res = await query(
      `INSERT INTO sympathomimetic_storm_logs (
        patient_id, core_temp_c, rapid_cooling_mandated,
        beta_blocker_vasospasm_block, haloperidol_antichol_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.coreTempC,
        result.rapidCoolingMandated,
        result.betaBlockerVasospasmBlock,
        result.haloperidolAnticholBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
