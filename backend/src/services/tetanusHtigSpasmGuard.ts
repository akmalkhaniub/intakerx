import { query } from '../db';

export interface TetanusHtigSpasmGuardInput {
  patientId: number;
  trismusOrOpisthotonusOrReflexSpasms: boolean;
  autonomicStormOrLaryngospasmPresent: boolean;
  penicillinGOrdered: boolean; // GABA-A antagonist — Metronidazole preferred!
  htigAndVaccineSameSiteOrdered: boolean;
}

export interface TetanusHtigSpasmGuardResult {
  id?: number;
  patientId: number;
  htig500IuMandated: boolean;
  penicillinGabaCaution: boolean;
  earlyTracheostomyAlert: boolean;
  sameSiteInactivationBlock: boolean;
  tetanusDirectives: string[];
}

export class TetanusHtigSpasmGuardService {
  public static evaluateTetanus(input: TetanusHtigSpasmGuardInput): TetanusHtigSpasmGuardResult {
    const directives: string[] = [];

    const htig500IuMandated = input.trismusOrOpisthotonusOrReflexSpasms;
    const penicillinGabaCaution = htig500IuMandated && input.penicillinGOrdered;
    const earlyTracheostomyAlert =
      htig500IuMandated && (input.autonomicStormOrLaryngospasmPresent || input.trismusOrOpisthotonusOrReflexSpasms);
    const sameSiteInactivationBlock = htig500IuMandated && input.htigAndVaccineSameSiteOrdered;

    if (htig500IuMandated) {
      directives.push(
        'GENERALIZED TETANUS PROTOCOL: Administer STAT Human Tetanus Immune Globulin (HTIG) 500 IU IM immediately to neutralize unbound tetanospasmin + Tdap vaccine at a SEPARATE anatomic site (clinical tetanus does NOT confer immunity). Place patient in a dark, quiet ICU room.'
      );
      directives.push(
        'SPASM & AUTONOMIC STORM CONTROL: Start high-dose IV Benzodiazepines (Diazepam/Midazolam) + IV Magnesium Sulfate infusion (40 mg/kg load then 2 g/hr) + IV Metronidazole 500 mg q6–8h + surgical wound debridement AFTER HTIG.'
      );
    } else {
      directives.push(
        'No generalized tetanic spasms documented; verify tetanus vaccination status and wound contamination prophylaxis.'
      );
    }

    if (penicillinGabaCaution) {
      directives.push(
        'PENICILLIN GABA-A ANTAGONISM CAUTION: Switch from IV Penicillin G to IV METRONIDAZOLE 500 mg q6–8h! Penicillin G acts as a CNS GABA-A receptor antagonist and can synergize with tetanospasmin to worsen tetanic spasms.'
      );
    }

    if (earlyTracheostomyAlert) {
      directives.push(
        'EARLY ELECTIVE TRACHEOSTOMY ALERT: Generalized tetanus requires weeks of mechanical ventilation and endotracheal tube stimulation provokes lethal reflex laryngospasm — plan early tracheostomy.'
      );
    }

    if (sameSiteInactivationBlock) {
      directives.push(
        'SITE SEPARATION BLOCK: NEVER inject HTIG and Tdap vaccine in the same syringe or same extremity!'
      );
    }

    return {
      patientId: input.patientId,
      htig500IuMandated,
      penicillinGabaCaution,
      earlyTracheostomyAlert,
      sameSiteInactivationBlock,
      tetanusDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: TetanusHtigSpasmGuardInput
  ): Promise<TetanusHtigSpasmGuardResult> {
    const result = this.evaluateTetanus(input);

    const res = await query(
      `INSERT INTO tetanus_htig_logs (
        patient_id, htig_500iu_mandated, penicillin_gaba_caution,
        early_tracheostomy_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.htig500IuMandated,
        result.penicillinGabaCaution,
        result.earlyTracheostomyAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
