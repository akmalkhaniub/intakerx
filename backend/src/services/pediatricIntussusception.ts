import { query } from '../db';

export interface PediatricIntussusceptionInput {
  patientId: number;
  patientAgeMonths: number; // > 60 months (> 5 yrs) => pathologic lead point alert!
  targetSignOnUltrasoundOrCurrantJelly: boolean;
  peritonitisOrFreeAirOrRefractoryShock: boolean;
  pneumaticOrHydrostaticEnemaOrdered: boolean;
}

export interface PediatricIntussusceptionResult {
  id?: number;
  patientId: number;
  intussusceptionConfirmed: boolean;
  pneumaticEnemaReductionIndicated: boolean;
  enemaPerforationBlock: boolean;
  statPedsSurgeryMandated: boolean;
  leadPointAgeAlert: boolean;
  intussusceptionDirectives: string[];
}

export class PediatricIntussusceptionService {
  public static evaluateIntussusception(
    input: PediatricIntussusceptionInput
  ): PediatricIntussusceptionResult {
    const directives: string[] = [];

    const intussusceptionConfirmed = input.targetSignOnUltrasoundOrCurrantJelly;
    const statPedsSurgeryMandated = intussusceptionConfirmed && input.peritonitisOrFreeAirOrRefractoryShock;
    const enemaPerforationBlock = statPedsSurgeryMandated && input.pneumaticOrHydrostaticEnemaOrdered;
    const pneumaticEnemaReductionIndicated = intussusceptionConfirmed && !input.peritonitisOrFreeAirOrRefractoryShock;
    const leadPointAgeAlert = intussusceptionConfirmed && input.patientAgeMonths > 60;

    if (statPedsSurgeryMandated) {
      directives.push(
        'STAT PEDIATRIC SURGERY OR LAPAROTOMY MANDATED (Peritonitis / Free Air / Refractory Shock): Administer 20 mL/kg isotonic IV fluid boluses, broad-spectrum IV antibiotics (Piperacillin-Tazobactam or Ceftriaxone + Metronidazole), NG decompression, and transport immediately to OR.'
      );
    } else if (pneumaticEnemaReductionIndicated) {
      directives.push(
        'PNEUMATIC (AIR) / HYDROSTATIC ENEMA REDUCTION INDICATED: Resuscitate with IV crystalloids, notify Pediatric Surgery (standby required), and perform fluoroscopy/US-guided air enema reduction (pressure <= 120 mmHg).'
      );
    } else {
      directives.push(
        'No confirmed target sign on ultrasound; obtain bedside abdominal ultrasound if episodic colicky crying or unexplained lethargy persists.'
      );
    }

    if (enemaPerforationBlock) {
      directives.push(
        'FECAL PERITONITIS ENEMA BLOCK: CANCEL PNEUMATIC / HYDROSTATIC ENEMA REDUCTION! Peritonitis, free intraperitoneal air, or unresuscitated shock are ABSOLUTE contraindications to enema reduction — proceed directly to Pediatric Surgery OR.'
      );
    }

    if (leadPointAgeAlert) {
      directives.push(
        `PATHOLOGIC LEAD-POINT AGE ALERT (${input.patientAgeMonths} months > 5 years): Intussusception outside classic 3–36 month window strongly suggests a pathologic lead point (Meckel\'s diverticulum, Burkitt lymphoma, HSP, Peutz-Jeghers) — evaluate surgically/radiographically.`
      );
    }

    return {
      patientId: input.patientId,
      intussusceptionConfirmed,
      pneumaticEnemaReductionIndicated,
      enemaPerforationBlock,
      statPedsSurgeryMandated,
      leadPointAgeAlert,
      intussusceptionDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: PediatricIntussusceptionInput
  ): Promise<PediatricIntussusceptionResult> {
    const result = this.evaluateIntussusception(input);

    const res = await query(
      `INSERT INTO pediatric_intussusception_logs (
        patient_id, patient_age_months, enema_perforation_block,
        stat_peds_surgery_mandated, lead_point_age_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.patientAgeMonths,
        result.enemaPerforationBlock,
        result.statPedsSurgeryMandated,
        result.leadPointAgeAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
