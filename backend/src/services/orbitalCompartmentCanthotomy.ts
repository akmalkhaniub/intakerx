import { query } from '../db';

export interface OrbitalCompartmentInput {
  patientId: number;
  intraocularPressureMmhg: number; // > 40 mmHg mandates decompression
  relativeAfferentPupillaryDefect: boolean;
  tenseProptosisOrRockHardGlobe: boolean;
  decreasedVisualAcuity: boolean;
  globeRuptureSuspected: boolean; // absolute contraindication to tonometry/pressure
  ischemiaMinutesElapsed: number; // > 90-120 min => permanent blindness
  ctScanOrderedBeforeProcedure: boolean;
}

export interface OrbitalCompartmentResult {
  id?: number;
  patientId: number;
  intraocularPressureMmhg: number;
  ischemiaMinutesElapsed: number;
  remainingRetinalWindowMin: number;
  immediateCanthotomyMandated: boolean;
  ctDelayProhibited: boolean;
  medicalAdjunctBundle: string[];
  ophthalmicDirectives: string[];
}

export class OrbitalCompartmentCanthotomyService {
  public static evaluateOcs(input: OrbitalCompartmentInput): OrbitalCompartmentResult {
    const directives: string[] = [];
    const remainingRetinalWindowMin = Math.max(0, 90 - input.ischemiaMinutesElapsed);

    if (input.globeRuptureSuspected) {
      directives.push(
        'OPEN GLOBE RUPTURE SUSPECTED: STRICT CONTRAINDICATION to ocular tonometry or globe pressure! Place rigid Fox eye shield, keep NPO, give IV antiemetics/analgesia/Cefazolin+Vancomycin, and call Ophthalmology STAT for OR repair.'
      );
      return {
        patientId: input.patientId,
        intraocularPressureMmhg: input.intraocularPressureMmhg,
        ischemiaMinutesElapsed: input.ischemiaMinutesElapsed,
        remainingRetinalWindowMin,
        immediateCanthotomyMandated: false,
        ctDelayProhibited: false,
        medicalAdjunctBundle: ['Rigid Fox Eye Shield', 'IV Ondansetron (prevent Valsalva)', 'Tetanus & Broad-Spectrum IV Antibiotics'],
        ophthalmicDirectives: directives
      };
    }

    const clinicalOcsPresent =
      input.intraocularPressureMmhg > 40 ||
      (input.tenseProptosisOrRockHardGlobe && (input.relativeAfferentPupillaryDefect || input.decreasedVisualAcuity));

    const immediateCanthotomyMandated = clinicalOcsPresent;
    const ctDelayProhibited = clinicalOcsPresent && input.ctScanOrderedBeforeProcedure;

    if (immediateCanthotomyMandated) {
      directives.push(
        `ACUTE ORBITAL COMPARTMENT SYNDROME (IOP ${input.intraocularPressureMmhg} mmHg, ${remainingRetinalWindowMin} min left in 90-min retinal window): PERFORM IMMEDIATE BEDSIDE LATERAL CANTHOTOMY & INFERIOR CANTHOLYSIS STAT! Target post-decompression IOP < 30 mmHg (or drop >= 15 mmHg).`
      );
    } else {
      directives.push(`Orbital pressure (${input.intraocularPressureMmhg} mmHg) below emergent 40 mmHg threshold without RAPD: Perform serial visual acuity & IOP checks q30min and obtain orbital CT.`);
    }

    if (ctDelayProhibited) {
      directives.push(
        'SIGHT-SAVING GUARDRAIL: CANCEL/DEFER ORBITAL CT UNTIL AFTER LATERAL CANTHOTOMY! Waiting for CT imaging in clinical OCS causes irreversible central retinal artery occlusion and permanent blindness.'
      );
    }

    const medicalAdjunctBundle = [
      'Elevate Head of Bed to 45 degrees immediately.',
      'Acetazolamide 500 mg IV STAT (carbonic anhydrase inhibitor).',
      'Mannitol 1-2 g/kg IV over 30 min (osmotic vitreous decompression).',
      'Topical Timolol 0.5% + Brimonidine eye drops (adjuncts ONLY — never delay surgical cantholysis).'
    ];

    return {
      patientId: input.patientId,
      intraocularPressureMmhg: input.intraocularPressureMmhg,
      ischemiaMinutesElapsed: input.ischemiaMinutesElapsed,
      remainingRetinalWindowMin,
      immediateCanthotomyMandated,
      ctDelayProhibited,
      medicalAdjunctBundle,
      ophthalmicDirectives: directives
    };
  }

  public static async recordEvaluation(input: OrbitalCompartmentInput): Promise<OrbitalCompartmentResult> {
    const result = this.evaluateOcs(input);

    const res = await query(
      `INSERT INTO orbital_compartment_canthotomy_logs (
        patient_id, intraocular_pressure_mmhg, ischemia_minutes_elapsed,
        immediate_canthotomy_mandated, ct_delay_prohibited, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.intraocularPressureMmhg,
        input.ischemiaMinutesElapsed,
        result.immediateCanthotomyMandated,
        result.ctDelayProhibited,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
