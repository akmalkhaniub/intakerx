import { query } from '../db';

export interface AutoimmuneEncephalitisNmdaInput {
  patientId: number;
  subacutePsychosisOrCatatoniaUnder3Mo: boolean;
  orofacialDyskinesiasOrSeizuresOrAutonomicInstability: boolean;
  csfPleocytosisOrExtremeDeltaBrushEeg: boolean;
  haloperidolOrHighPotencyAntipsychoticOrdered: boolean;
  immunotherapyHeldWaitingForCsfAntibodies: boolean;
  hsvPcrRuledOutOrAcyclovirStarted: boolean;
}

export interface AutoimmuneEncephalitisNmdaResult {
  id?: number;
  patientId: number;
  probableAutoimmuneEncephalitis: boolean;
  empiricImmunotherapyMandated: boolean;
  haloperidolNmsBlock: boolean;
  antibodyWaitDelayBlock: boolean;
  teratomaScreeningMandated: boolean;
  nmdaDirectives: string[];
}

export class AutoimmuneEncephalitisNmdaService {
  public static evaluateNmda(input: AutoimmuneEncephalitisNmdaInput): AutoimmuneEncephalitisNmdaResult {
    const directives: string[] = [];

    const probableAutoimmuneEncephalitis =
      input.subacutePsychosisOrCatatoniaUnder3Mo &&
      (input.orofacialDyskinesiasOrSeizuresOrAutonomicInstability || input.csfPleocytosisOrExtremeDeltaBrushEeg);

    const empiricImmunotherapyMandated = probableAutoimmuneEncephalitis;
    const haloperidolNmsBlock = probableAutoimmuneEncephalitis && input.haloperidolOrHighPotencyAntipsychoticOrdered;
    const antibodyWaitDelayBlock =
      probableAutoimmuneEncephalitis && input.immunotherapyHeldWaitingForCsfAntibodies;
    const teratomaScreeningMandated = probableAutoimmuneEncephalitis;

    if (empiricImmunotherapyMandated) {
      directives.push(
        `PROBABLE ANTI-NMDA RECEPTOR ENCEPHALITIS (Graus Criteria): Start empiric first-line immunotherapy STAT — IV Methylprednisolone 1 g/day × 5 days PLUS IVIG (2 g/kg over 5 days) or Plasmapheresis (PLEX). ${input.hsvPcrRuledOutOrAcyclovirStarted ? 'HSV coverage verified.' : 'Co-administer IV Acyclovir 10 mg/kg q8h until CSF HSV PCR returns negative!'}`
      );
      directives.push(
        'OCCULT TUMOR / OVARIAN TERATOMA SCREENING MANDATED: Perform STAT pelvic ultrasound / pelvic MRI (or testicular US/CT) — immediate surgical resection of ovarian teratoma doubles full neurological recovery and halves relapse.'
      );
    } else {
      directives.push(
        'Graus probable autoimmune encephalitis criteria not met; complete metabolic, toxic, and infectious workup.'
      );
    }

    if (haloperidolNmsBlock) {
      directives.push(
        'SEVERE NMS-SENSITIVITY BLOCK: STOP HALOPERIDOL / HIGH-POTENCY D2 ANTIPSYCHOTICS! Anti-NMDA receptor encephalitis exhibits extreme neuroleptic sensitivity causing fulminant NMS-like rigidity, hyperthermia, rhabdomyolysis, and autonomic arrest — manage agitation/catatonia with IV Benzodiazepines (Lorazepam) or Quetiapine.'
      );
    }

    if (antibodyWaitDelayBlock) {
      directives.push(
        'ANTIBODY-WAIT DELAY BLOCK: DO NOT WAIT 7–14 DAYS FOR CSF ANTI-NMDA ANTIBODY PANEL BEFORE STARTING STEROIDS + IVIG/PLEX! Early empiric immunotherapy is the strongest predictor of favorable cognitive outcome.'
      );
    }

    return {
      patientId: input.patientId,
      probableAutoimmuneEncephalitis,
      empiricImmunotherapyMandated,
      haloperidolNmsBlock,
      antibodyWaitDelayBlock,
      teratomaScreeningMandated,
      nmdaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: AutoimmuneEncephalitisNmdaInput
  ): Promise<AutoimmuneEncephalitisNmdaResult> {
    const result = this.evaluateNmda(input);

    const res = await query(
      `INSERT INTO autoimmune_encephalitis_logs (
        patient_id, empiric_immuno_mandated, haloperidol_nms_block,
        teratoma_screening_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.empiricImmunotherapyMandated,
        result.haloperidolNmsBlock,
        result.teratomaScreeningMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
