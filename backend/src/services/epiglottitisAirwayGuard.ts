import { query } from '../db';

export interface EpiglottitisAirwayGuardInput {
  patientId: number;
  tripodingOrDroolingOrStridor: boolean;
  muffledVoiceOrThumbprintSign: boolean;
  isPediatricPatient: boolean;
  tongueDepressorOrSupineCtOrdered: boolean;
  routineIvOrPhlebotomyBeforeAirwayOrdered: boolean;
}

export interface EpiglottitisAirwayGuardResult {
  id?: number;
  patientId: number;
  orAirwaySetupMandated: boolean;
  tongueDepressorSupineBlock: boolean;
  agitationIvDelayAlert: boolean;
  empiricAntibioticsRegimen: string;
  epiglottitisDirectives: string[];
}

export class EpiglottitisAirwayGuardService {
  public static evaluateEpiglottitis(input: EpiglottitisAirwayGuardInput): EpiglottitisAirwayGuardResult {
    const directives: string[] = [];

    const orAirwaySetupMandated = input.tripodingOrDroolingOrStridor || input.muffledVoiceOrThumbprintSign;
    const tongueDepressorSupineBlock = orAirwaySetupMandated && input.tongueDepressorOrSupineCtOrdered;
    const agitationIvDelayAlert =
      orAirwaySetupMandated && input.isPediatricPatient && input.routineIvOrPhlebotomyBeforeAirwayOrdered;

    const empiricAntibioticsRegimen =
      'IV Ceftriaxone 2 g (50 mg/kg peds) + IV Vancomycin 15–20 mg/kg (covers Hib, S. pyogenes, MRSA) + IV Dexamethasone after airway secured';

    if (orAirwaySetupMandated) {
      directives.push(
        'EMERGENT SUPRAGLOTTIC AIRWAY PROTOCOL: Keep patient UPRIGHT in position of comfort with blow-by O2. Activate ENT + Anesthesia STAT for controlled Operating Room awake fiberoptic/inhalational intubation with double-setup surgical cricothyrotomy/tracheostomy immediately ready.'
      );
      directives.push(`EMPIRIC ANTIMICROBIALS (POST-AIRWAY CONTROL): ${empiricAntibioticsRegimen}.`);
    } else {
      directives.push(
        'No active stridor/tripoding/drooling; perform gentle awake nasopharyngolaryngoscopy by ENT in monitored setting.'
      );
    }

    if (tongueDepressorSupineBlock) {
      directives.push(
        'LARYNGOSPASM & TOTAL AIRWAY COLLAPSE BLOCK: CANCEL TONGUE DEPRESSOR EXAM & SUPINE CT TRANSPORT IMMEDIATELY! Oropharyngeal instrumentation or laying a stridorous epiglottitis patient supine precipitates sudden fatal laryngospasm and complete airway occlusion.'
      );
    }

    if (agitationIvDelayAlert) {
      directives.push(
        'PEDIATRIC AGITATION AIRWAY HAZARD: DEFER PERIPHERAL IV STICKS & PHLEBOTOMY UNTIL AIRWAY IS SECURED IN THE OR! Crying and agitation sharply increase negative intrathoracic inspiratory pressure, pulling the edematous epiglottis shut over the glottis.'
      );
    }

    return {
      patientId: input.patientId,
      orAirwaySetupMandated,
      tongueDepressorSupineBlock,
      agitationIvDelayAlert,
      empiricAntibioticsRegimen,
      epiglottitisDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: EpiglottitisAirwayGuardInput
  ): Promise<EpiglottitisAirwayGuardResult> {
    const result = this.evaluateEpiglottitis(input);

    const res = await query(
      `INSERT INTO epiglottitis_airway_logs (
        patient_id, or_airway_setup_mandated, tongue_depressor_supine_block,
        agitation_iv_delay_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.orAirwaySetupMandated,
        result.tongueDepressorSupineBlock,
        result.agitationIvDelayAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
