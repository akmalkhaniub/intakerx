import { query } from '../db';

export interface ToxicAlcoholInput {
  patientId: number;
  measuredOsmolalityMosmKg: number;
  sodiumMeqL: number;
  chlorideMeqL: number;
  bicarbonateMeqL: number;
  glucoseMgDl: number;
  bunMgDl: number;
  ethanolMgDl: number;
  arterialPh: number;
  suspectedAgent: 'METHANOL' | 'ETHYLENE_GLYCOL' | 'UNKNOWN_TOXIC_ALCOHOL';
  visualDisturbanceOrPapilledema: boolean;
  akiOrCalciumOxalateCrystals: boolean;
  patientWeightKg: number;
}

export interface ToxicAlcoholResult {
  id?: number;
  patientId: number;
  calculatedOsmolality: number;
  osmolalGap: number;
  anionGap: number;
  toxicAlcoholSuspected: boolean;
  fomepizoleLoadMg: number;
  fomepizoleMaintenanceNote: string;
  extripHemodialysisIndicated: boolean;
  cofactorTherapy: string;
  toxicologyDirectives: string[];
}

export class ToxicAlcoholOsmolalGapService {
  public static evaluateToxicAlcohol(input: ToxicAlcoholInput): ToxicAlcoholResult {
    const directives: string[] = [];

    // 1. Calculated Osmolality = 2*Na + Glucose/18 + BUN/2.8 + Ethanol/4.6
    const calculatedOsmolality = Number(
      (2 * input.sodiumMeqL + input.glucoseMgDl / 18 + input.bunMgDl / 2.8 + input.ethanolMgDl / 4.6).toFixed(1)
    );
    const osmolalGap = Number((input.measuredOsmolalityMosmKg - calculatedOsmolality).toFixed(1));
    const anionGap = Number((input.sodiumMeqL - (input.chlorideMeqL + input.bicarbonateMeqL)).toFixed(1));

    const toxicAlcoholSuspected = osmolalGap >= 10 || (anionGap >= 16 && input.arterialPh < 7.30) || input.visualDisturbanceOrPapilledema || input.akiOrCalciumOxalateCrystals;

    // 2. Fomepizole Weight-Based Loading (15 mg/kg IV)
    const fomepizoleLoadMg = toxicAlcoholSuspected ? Math.round(15 * input.patientWeightKg) : 0;

    // 3. EXTRIP Emergent Hemodialysis Criteria
    const extripHemodialysisIndicated =
      input.arterialPh < 7.15 ||
      input.visualDisturbanceOrPapilledema ||
      input.akiOrCalciumOxalateCrystals ||
      (osmolalGap >= 25 && anionGap >= 20);

    const fomepizoleMaintenanceNote = extripHemodialysisIndicated
      ? `Then ${Math.round(10 * input.patientWeightKg)} mg IV q4h DURING Hemodialysis (fomepizole is dialyzed!).`
      : `Then ${Math.round(10 * input.patientWeightKg)} mg IV q12h x 4 doses, then 15 mg/kg q12h until toxic alcohol < 20 mg/dL.`;

    // 4. Cofactor Therapy Routing
    let cofactorTherapy = 'Folic Acid 50 mg IV q6h + Thiamine 100 mg IV + Pyridoxine 50 mg IV q6h (dual empiric coverage)';
    if (input.suspectedAgent === 'METHANOL') {
      cofactorTherapy = 'Leucovorin (Folinic Acid) or Folic Acid 50 mg IV q6h (accelerates formic acid metabolism to CO2 + H2O)';
    } else if (input.suspectedAgent === 'ETHYLENE_GLYCOL') {
      cofactorTherapy = 'Thiamine 100 mg IV q6h + Pyridoxine 50 mg IV q6h (shunts glyoxylic acid away from nephrotoxic oxalic acid)';
    }

    if (toxicAlcoholSuspected) {
      directives.push(
        `TOXIC ALCOHOL POISONING SUSPECTED (Osmolal Gap ${osmolalGap} mOsm/kg, Anion Gap ${anionGap} mEq/L, pH ${input.arterialPh}): Administer STAT Fomepizole ${fomepizoleLoadMg} mg IV (15 mg/kg) over 30 min to block Alcohol Dehydrogenase.`
      );
      directives.push(`MAINTENANCE DOSING: ${fomepizoleMaintenanceNote}`);
      directives.push(`COFACTOR THERAPY: ${cofactorTherapy}.`);
    } else {
      directives.push(`Normal osmolal gap (${osmolalGap}) and anion gap (${anionGap}): Low suspicion for acute toxic alcohol ingestion.`);
    }

    if (extripHemodialysisIndicated) {
      directives.push(
        'EXTRIP EMERGENT HEMODIALYSIS MANDATED: Severe acidemia (pH < 7.15), methanol optic toxicity, or ethylene glycol nephrotoxicity present. Activate Nephrology STAT for intermittent hemodialysis (preferred over CRRT for rapid toxin clearance).'
      );
    }

    if (input.arterialPh < 7.25) {
      directives.push('ACIDEMIA ADJUNCT: Infuse IV Sodium Bicarbonate targeting arterial pH > 7.30 to trap ionized formic/glycolic acid out of CNS & retina.');
    }

    return {
      patientId: input.patientId,
      calculatedOsmolality,
      osmolalGap,
      anionGap,
      toxicAlcoholSuspected,
      fomepizoleLoadMg,
      fomepizoleMaintenanceNote,
      extripHemodialysisIndicated,
      cofactorTherapy,
      toxicologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: ToxicAlcoholInput): Promise<ToxicAlcoholResult> {
    const result = this.evaluateToxicAlcohol(input);

    const res = await query(
      `INSERT INTO toxic_alcohol_osmolal_evals (
        patient_id, calculated_osmolality, osmolal_gap, anion_gap,
        fomepizole_load_mg, extrip_hemodialysis_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.calculatedOsmolality,
        result.osmolalGap,
        result.anionGap,
        result.fomepizoleLoadMg,
        result.extripHemodialysisIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
