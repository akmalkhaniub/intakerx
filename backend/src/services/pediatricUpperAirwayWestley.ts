import { query } from '../db';

export interface PediatricUpperAirwayInput {
  patientId: number;
  patientWeightKg: number;
  stridorScore: 0 | 1 | 2; // 0 none, 1 w/ agitation, 2 at rest
  retractionsScore: 0 | 1 | 2 | 3; // 0 none, 1 mild, 2 moderate, 3 severe
  airEntryScore: 0 | 1 | 2; // 0 normal, 1 decreased, 2 markedly decreased
  cyanosisScore: 0 | 4 | 5; // 0 none, 4 w/ agitation, 5 at rest
  consciousnessScore: 0 | 5; // 0 normal, 5 disoriented/lethargic
  droolingTripodToxicAppearance: boolean; // Epiglottitis red flag
  muffledHotPotatoVoice: boolean;
}

export interface PediatricUpperAirwayResult {
  id?: number;
  patientId: number;
  westleyCroupScore: number; // 0-17
  croupSeverityTier: 'MILD (<=2)' | 'MODERATE (3-7)' | 'SEVERE (8-11)' | 'IMPENDING_RESPIRATORY_FAILURE (>=12)';
  epiglottitisSuspected: boolean;
  handsOffAirwayGuardActive: boolean;
  dexamethasoneDoseMg: number; // 0.6 mg/kg max 16 mg
  racemicEpinephrineIndicated: boolean;
  pediatricAirwayDirectives: string[];
}

export class PediatricUpperAirwayWestleyService {
  public static evaluateAirway(input: PediatricUpperAirwayInput): PediatricUpperAirwayResult {
    const directives: string[] = [];

    const westleyCroupScore =
      input.stridorScore +
      input.retractionsScore +
      input.airEntryScore +
      input.cyanosisScore +
      input.consciousnessScore;

    let croupSeverityTier: PediatricUpperAirwayResult['croupSeverityTier'] = 'MILD (<=2)';
    if (westleyCroupScore >= 12) croupSeverityTier = 'IMPENDING_RESPIRATORY_FAILURE (>=12)';
    else if (westleyCroupScore >= 8) croupSeverityTier = 'SEVERE (8-11)';
    else if (westleyCroupScore >= 3) croupSeverityTier = 'MODERATE (3-7)';

    const epiglottitisSuspected = input.droolingTripodToxicAppearance || input.muffledHotPotatoVoice;
    const handsOffAirwayGuardActive = epiglottitisSuspected;

    const dexamethasoneDoseMg = Number(Math.min(16.0, 0.6 * input.patientWeightKg).toFixed(1));
    const racemicEpinephrineIndicated = !epiglottitisSuspected && westleyCroupScore >= 3;

    if (epiglottitisSuspected) {
      directives.push(
        'ACUTE EPIGLOTTITIS / BACTERIAL TRACHEITIS SUSPECTED (Drooling/Tripod/Toxic/Muffled Voice): ACTIVATE HANDS-OFF AIRWAY GUARDRAIL! DO NOT insert tongue depressor, DO NOT agitate child with IV starts, DO NOT lay child supine!'
      );
      directives.push(
        'IMMEDIATE CONTROLLED OR INTUBATION: Keep child upright in parent lap with blow-by O2; mobilize Pediatric Anesthesia & ENT to Operating Room for inhalational intubation with rigid bronchoscopy/tracheostomy standby. Start Ceftriaxone + Vancomycin AFTER airway is secured.'
      );
    } else {
      directives.push(
        `VIRAL CROUP (Westley Score ${westleyCroupScore}/17 - ${croupSeverityTier}): Administer Dexamethasone ${dexamethasoneDoseMg} mg PO/IM/IV (0.6 mg/kg, max 16 mg) single dose.`
      );
      if (racemicEpinephrineIndicated) {
        directives.push(
          'NEBULIZED RACEMIC EPINEPHRINE INDICATED: 0.5 mL of 2.25% Racemic Epinephrine in 3 mL NS (or L-Epinephrine 0.5 mL/kg of 1:1000, max 5 mL). MANDATORY 3-4 HOUR OBSERVATION post-nebulizer to monitor for rebound stridor.'
        );
      }
      if (westleyCroupScore >= 12) {
        directives.push('IMPENDING RESPIRATORY FAILURE (Westley >= 12): Prepare for controlled intubation with ETT 0.5-1.0 mm smaller than age-predicted size; consider Heliox (70:30) bridge.');
      }
    }

    return {
      patientId: input.patientId,
      westleyCroupScore,
      croupSeverityTier,
      epiglottitisSuspected,
      handsOffAirwayGuardActive,
      dexamethasoneDoseMg,
      racemicEpinephrineIndicated,
      pediatricAirwayDirectives: directives
    };
  }

  public static async recordEvaluation(input: PediatricUpperAirwayInput): Promise<PediatricUpperAirwayResult> {
    const result = this.evaluateAirway(input);

    const res = await query(
      `INSERT INTO pediatric_upper_airway_logs (
        patient_id, westley_croup_score, croup_severity_tier,
        epiglottitis_suspected, hands_off_airway_guard_active,
        dexamethasone_dose_mg, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.westleyCroupScore,
        result.croupSeverityTier,
        result.epiglottitisSuspected,
        result.handsOffAirwayGuardActive,
        result.dexamethasoneDoseMg,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
