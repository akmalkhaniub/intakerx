import { query } from '../db';

export interface BacterialMeningitisInput {
  patientId: number;
  ageYears: number;
  immunocompromisedOrPregnant: boolean;
  postNeurosurgeryOrCsfShunt: boolean;
  focalNeuroDeficitOrPapilledemaOrSeizure: boolean;
  gcsScore: number; // < 10 requires CT before LP
  antibioticsHeldPendingLpOrCt: boolean;
  dexamethasoneGivenBeforeOrWithAbx: boolean;
}

export interface BacterialMeningitisResult {
  id?: number;
  patientId: number;
  ctBeforeLpRequired: boolean;
  noLpDelayGuardTriggered: boolean;
  dexamethasoneSequenceAlert: boolean;
  listeriaCoverageAdded: boolean;
  pseudomonasCoverageAdded: boolean;
  empiricRegimen: string;
  neuroInfectiousDirectives: string[];
}

export class BacterialMeningitisGuardService {
  public static evaluateMeningitis(input: BacterialMeningitisInput): BacterialMeningitisResult {
    const directives: string[] = [];

    // 1. IDSA CT-Before-LP Indications
    const ctBeforeLpRequired =
      input.immunocompromisedOrPregnant ||
      input.focalNeuroDeficitOrPapilledemaOrSeizure ||
      input.gcsScore < 10;

    // 2. No-Delay Guardrail
    const noLpDelayGuardTriggered = input.antibioticsHeldPendingLpOrCt;
    if (noLpDelayGuardTriggered) {
      directives.push(
        'CRITICAL TIME-TO-ANTIBIOTIC GUARDRAIL: NEVER DELAY EMPIRIC ANTIBIOTICS OR DEXAMETHASONE FOR CT OR LUMBAR PUNCTURE! Draw 2 sets of blood cultures STAT and infuse Dexamethasone + IV antibiotics IMMEDIATELY (each hour of delay increases mortality).'
      );
    }

    // 3. Dexamethasone Sequence Alert
    const dexamethasoneSequenceAlert = !input.dexamethasoneGivenBeforeOrWithAbx;
    if (dexamethasoneSequenceAlert) {
      directives.push(
        'DEXAMETHASONE TIMING ALERT: Administer Dexamethasone 10 mg IV (0.15 mg/kg) 15-20 minutes BEFORE or CONCURRENTLY with the first antibiotic dose to blunt pneumococcal subarachnoid inflammatory lysis.'
      );
    }

    // 4. Risk-Stratified Empiric Regimen
    const listeriaCoverageAdded = input.ageYears > 50 || input.immunocompromisedOrPregnant;
    const pseudomonasCoverageAdded = input.postNeurosurgeryOrCsfShunt;

    let empiricRegimen = 'Vancomycin (15-20 mg/kg IV q8-12h) + Ceftriaxone 2 g IV q12h';
    if (pseudomonasCoverageAdded) {
      empiricRegimen = 'Vancomycin + Cefepime 2 g IV q8h (or Meropenem 2 g IV q8h) for MRSA + Pseudomonas coverage';
    } else if (listeriaCoverageAdded) {
      empiricRegimen = 'Vancomycin + Ceftriaxone 2 g IV q12h + Ampicillin 2 g IV q4h (Listeria monocytogenes coverage)';
    }

    directives.push(`IDSA EMPIRIC MENINGITIS REGIMEN: ${empiricRegimen}.`);
    if (ctBeforeLpRequired) {
      directives.push('CT Head Required Prior to LP (Mass Effect / Herniation Risk): Proceed to CT ONLY AFTER Dexamethasone and IV antibiotics are infusing.');
    }

    return {
      patientId: input.patientId,
      ctBeforeLpRequired,
      noLpDelayGuardTriggered,
      dexamethasoneSequenceAlert,
      listeriaCoverageAdded,
      pseudomonasCoverageAdded,
      empiricRegimen,
      neuroInfectiousDirectives: directives
    };
  }

  public static async recordEvaluation(input: BacterialMeningitisInput): Promise<BacterialMeningitisResult> {
    const result = this.evaluateMeningitis(input);

    const res = await query(
      `INSERT INTO bacterial_meningitis_logs (
        patient_id, ct_before_lp_required, no_lp_delay_guard_triggered,
        dexamethasone_sequence_alert, listeria_coverage_added, empiric_regimen, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.ctBeforeLpRequired,
        result.noLpDelayGuardTriggered,
        result.dexamethasoneSequenceAlert,
        result.listeriaCoverageAdded,
        result.empiricRegimen,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
