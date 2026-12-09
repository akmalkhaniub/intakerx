import { query } from '../db';

export interface BetaBlockerCcbHietInput {
  patientId: number;
  toxidromeClass: 'CALCIUM_CHANNEL_BLOCKER' | 'BETA_BLOCKER' | 'MIXED_BB_CCB';
  patientWeightKg: number;
  heartRateBpm: number;
  systolicBpMmhg: number;
  bloodGlucoseMgDl: number;
  serumPotassiumMeqL: number;
  refractoryToVasopressors: boolean;
  lipophilicAgentPresent: boolean; // Propranolol, Verapamil, Diltiazem
}

export interface BetaBlockerCcbHietResult {
  id?: number;
  patientId: number;
  toxidromeClass: string;
  hietBolusUnits: number; // 1.0 U/kg IV Regular Insulin
  hietInfusionUnitsPerHr: number; // 1.0 U/kg/h (titrate up to 10 U/kg/h)
  dextroseSupplementNeeded: boolean;
  potassiumRepletionNeeded: boolean;
  glucagonIndicated: boolean;
  calciumIndicated: boolean;
  lipidRescueConsidered: boolean;
  vaEcmoIndicated: boolean;
  cardiotoxDirectives: string[];
}

export class BetaBlockerCcbHietService {
  public static evaluateOverdose(input: BetaBlockerCcbHietInput): BetaBlockerCcbHietResult {
    const directives: string[] = [];

    const severeShock = input.systolicBpMmhg < 90 || input.heartRateBpm < 50 || input.refractoryToVasopressors;
    const hietBolusUnits = severeShock ? Math.round(1.0 * input.patientWeightKg) : 0;
    const hietInfusionUnitsPerHr = severeShock ? Math.round(1.0 * input.patientWeightKg) : 0;

    const dextroseSupplementNeeded = input.bloodGlucoseMgDl < 250;
    const potassiumRepletionNeeded = input.serumPotassiumMeqL < 3.0;
    const glucagonIndicated = input.toxidromeClass === 'BETA_BLOCKER' || input.toxidromeClass === 'MIXED_BB_CCB';
    const calciumIndicated = input.toxidromeClass === 'CALCIUM_CHANNEL_BLOCKER' || input.toxidromeClass === 'MIXED_BB_CCB';
    const lipidRescueConsidered = input.lipophilicAgentPresent && input.refractoryToVasopressors;
    const vaEcmoIndicated = input.refractoryToVasopressors && input.systolicBpMmhg < 75;

    if (severeShock) {
      directives.push(
        `HIGH-DOSE INSULIN EUGLYCEMIC THERAPY (HIET): Push ${hietBolusUnits} Units Regular Insulin IV bolus (1 U/kg), then start ${hietInfusionUnitsPerHr} U/hr infusion (1 U/kg/h, titrate up to 10 U/kg/h every 30 min for refractory cardiogenic shock).`
      );
      if (dextroseSupplementNeeded) {
        directives.push(
          `DEXTROSE GUARDRAIL (Glucose ${input.bloodGlucoseMgDl} < 250 mg/dL): Infuse D10W/D50W (0.5 g/kg/hr) and check fingerstick glucose q15-30min targeting 100-200 mg/dL.`
        );
      }
      if (potassiumRepletionNeeded) {
        directives.push(`POTASSIUM REPLETION NEEDED (K+ ${input.serumPotassiumMeqL} < 3.0 mEq/L): Replete KCl cautiously targeting 3.0-3.5 mEq/L.`);
      } else {
        directives.push(`POTASSIUM GUARDRAIL (K+ ${input.serumPotassiumMeqL} >= 3.0 mEq/L): Do NOT over-replete K+; HIET causes intracellular shift rather than true depletion.`);
      }
    }

    if (calciumIndicated) {
      directives.push('IV CALCIUM (CCB First-Line): Calcium Chloride 1-2 g IV via central line (or Calcium Gluconate 3-6 g peripheral) q15-20min targeting ionized Ca 1.5-2.0x normal.');
    }
    if (glucagonIndicated) {
      directives.push('IV GLUCAGON (Beta-Blocker First-Line): Glucagon 3-5 mg IV slow bolus over 2 min, then 3-5 mg/hr continuous infusion (bypasses beta-1 receptor via adenylate cyclase).');
    }
    if (lipidRescueConsidered) {
      directives.push('20% LIPID EMULSION ADJUNCT: Consider Intralipid 1.5 mL/kg bolus for refractory lipophilic BB/CCB toxicity.');
    }
    if (vaEcmoIndicated) {
      directives.push('VA-ECMO CONSULTATION STAT: Refractory cardiogenic shock despite HIET & pressors — initiate ECLS bridge to drug clearance.');
    }

    return {
      patientId: input.patientId,
      toxidromeClass: input.toxidromeClass,
      hietBolusUnits,
      hietInfusionUnitsPerHr,
      dextroseSupplementNeeded,
      potassiumRepletionNeeded,
      glucagonIndicated,
      calciumIndicated,
      lipidRescueConsidered,
      vaEcmoIndicated,
      cardiotoxDirectives: directives
    };
  }

  public static async recordEvaluation(input: BetaBlockerCcbHietInput): Promise<BetaBlockerCcbHietResult> {
    const result = this.evaluateOverdose(input);

    const res = await query(
      `INSERT INTO bb_ccb_hiet_rescue_logs (
        patient_id, toxidrome_class, hiet_bolus_units,
        hiet_infusion_u_hr, va_ecmo_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.toxidromeClass,
        result.hietBolusUnits,
        result.hietInfusionUnitsPerHr,
        result.vaEcmoIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
