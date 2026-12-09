import { query } from '../db';

export interface CompartmentSyndromeInput {
  patientId: number;
  diastolicBpMmhg: number;
  compartmentPressureMmhg: number;
  painWithPassiveStretch: boolean;
  distalPulsePalpable: boolean;
  limbElevatedAboveHeart: boolean;
  constrictiveCastOrDressingInPlace: boolean;
}

export interface CompartmentSyndromeResult {
  id?: number;
  patientId: number;
  deltaPMmhg: number; // DBP - Compartment Pressure (<= 30 mandates fasciotomy)
  emergentFasciotomyMandated: boolean;
  limbElevationHazardAlert: boolean;
  palpablePulseTrapWarning: boolean;
  orthoDirectives: string[];
}

export class CompartmentSyndromeDeltaPService {
  public static evaluateCompartment(input: CompartmentSyndromeInput): CompartmentSyndromeResult {
    const directives: string[] = [];

    const deltaPMmhg = input.diastolicBpMmhg - input.compartmentPressureMmhg;
    const emergentFasciotomyMandated =
      deltaPMmhg <= 30 || (input.compartmentPressureMmhg >= 30 && input.painWithPassiveStretch);

    const limbElevationHazardAlert = input.limbElevatedAboveHeart;
    const palpablePulseTrapWarning = emergentFasciotomyMandated && input.distalPulsePalpable;

    if (emergentFasciotomyMandated) {
      directives.push(
        `EMERGENT FASCIOTOMY MANDATED (Delta-P ${deltaPMmhg} mmHg <= 30 mmHg, Compartment Pressure ${input.compartmentPressureMmhg} mmHg): Immediate Orthopedic/Vascular OR activation for 4-compartment decompressive fasciotomy (< 6 hours to prevent myonecrosis & Volkmann contracture)!`
      );
    } else {
      directives.push(`Delta-P ${deltaPMmhg} mmHg (> 30 mmHg): Perform serial neurovascular checks & repeat compartment pressure measurements q1-2h.`);
    }

    if (limbElevationHazardAlert) {
      directives.push(
        'LIMB ELEVATION HAZARD: LOWER LIMB TO HEART LEVEL IMMEDIATELY! Elevating an ischemic compartment above heart level lowers arterial perfusion pressure and worsens Delta-P.'
      );
    }

    if (input.constrictiveCastOrDressingInPlace) {
      directives.push('IMMEDIATE DECOMPRESSION: Bivalve cast AND cut all underlying Webril/cast padding completely down to skin immediately (reduces pressure by up to 65-85%).');
    }

    if (palpablePulseTrapWarning) {
      directives.push(
        'PALPABLE PULSE DIAGNOSTIC TRAP: Intact distal pulses DO NOT rule out Acute Compartment Syndrome! Pulselessness is a late sign of irreversible tissue death.'
      );
    }

    return {
      patientId: input.patientId,
      deltaPMmhg,
      emergentFasciotomyMandated,
      limbElevationHazardAlert,
      palpablePulseTrapWarning,
      orthoDirectives: directives
    };
  }

  public static async recordEvaluation(input: CompartmentSyndromeInput): Promise<CompartmentSyndromeResult> {
    const result = this.evaluateCompartment(input);

    const res = await query(
      `INSERT INTO compartment_syndrome_logs (
        patient_id, compartment_pressure_mmhg, delta_p_mmhg,
        emergent_fasciotomy_mandated, limb_elevation_hazard_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.compartmentPressureMmhg,
        result.deltaPMmhg,
        result.emergentFasciotomyMandated,
        result.limbElevationHazardAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
