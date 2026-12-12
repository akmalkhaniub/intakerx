import { query } from '../db';

export interface PediatricDkaEdemaInput {
  patientId: number;
  patientWeightKg: number;
  arterialPh: number;
  headacheVomitingOrCushingBradycardia: boolean;
  alteredMentalStatusOrCranialNervePalsy: boolean;
  insulinBolusOrdered: boolean;
  sodiumBicarbonateOrdered: boolean;
}

export interface PediatricDkaEdemaResult {
  id?: number;
  patientId: number;
  cerebralEdemaSuspected: boolean;
  insulinBolusViolation: boolean;
  bicarbEdemaHazardAlert: boolean;
  hypertonicSaline3PctMl: number; // 5 mL/kg IV over 10-15 min
  safeInsulinRateUnitsHr: number; // 0.05-0.1 U/kg/hr (after 1-2h fluids)
  pedsDkaDirectives: string[];
}

export class PediatricDkaCerebralEdemaService {
  public static evaluatePedsDka(input: PediatricDkaEdemaInput): PediatricDkaEdemaResult {
    const directives: string[] = [];

    const cerebralEdemaSuspected =
      input.headacheVomitingOrCushingBradycardia || input.alteredMentalStatusOrCranialNervePalsy;
    const insulinBolusViolation = input.insulinBolusOrdered;
    const bicarbEdemaHazardAlert = input.sodiumBicarbonateOrdered && input.arterialPh >= 6.9;

    const hypertonicSaline3PctMl = cerebralEdemaSuspected ? Math.round(5 * input.patientWeightKg) : 0;
    const safeInsulinRateUnitsHr = Number((0.1 * input.patientWeightKg).toFixed(2));

    if (cerebralEdemaSuspected) {
      directives.push(
        `PEDIATRIC DKA CEREBRAL EDEMA EMERGENCY: Administer STAT 3% Hypertonic Saline ${hypertonicSaline3PctMl} mL IV (5 mL/kg) over 10-15 min (or Mannitol 0.5-1 g/kg IV)! Elevate HOB 30°, reduce IV fluid rate by 1/3, and DO NOT delay treatment for head CT.`
      );
    }

    if (insulinBolusViolation) {
      directives.push(
        `ISPAD INSULIN BOLUS GUARDRAIL: CANCEL IV INSULIN BOLUS! Bolus insulin accelerates osmotic shifts and causes pediatric cerebral edema. Start continuous Regular Insulin at ${safeInsulinRateUnitsHr} U/hr (0.05-0.1 U/kg/hr) ONLY 1-2 hours AFTER initial isotonic fluid resuscitation.`
      );
    } else {
      directives.push(`Safe Pediatric Insulin Infusion: ${safeInsulinRateUnitsHr} U/hr (0.1 U/kg/hr) initiated 1-2h post-fluid bolus; add dextrose when glucose < 250-300 mg/dL.`);
    }

    if (bicarbEdemaHazardAlert) {
      directives.push(
        `BICARBONATE CEREBRAL EDEMA GUARDRAIL (pH ${input.arterialPh}): HOLD SODIUM BICARBONATE! Bicarbonate increases risk of cerebral edema and paradoxical CNS acidosis in pediatric DKA.`
      );
    }

    return {
      patientId: input.patientId,
      cerebralEdemaSuspected,
      insulinBolusViolation,
      bicarbEdemaHazardAlert,
      hypertonicSaline3PctMl,
      safeInsulinRateUnitsHr,
      pedsDkaDirectives: directives
    };
  }

  public static async recordEvaluation(input: PediatricDkaEdemaInput): Promise<PediatricDkaEdemaResult> {
    const result = this.evaluatePedsDka(input);

    const res = await query(
      `INSERT INTO pediatric_dka_edema_logs (
        patient_id, cerebral_edema_suspected, insulin_bolus_violation,
        bicarb_edema_hazard_alert, hypertonic_saline_ml, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.cerebralEdemaSuspected,
        result.insulinBolusViolation,
        result.bicarbEdemaHazardAlert,
        result.hypertonicSaline3PctMl,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
