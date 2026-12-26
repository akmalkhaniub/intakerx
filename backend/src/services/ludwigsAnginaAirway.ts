import { query } from '../db';

export interface LudwigsAnginaAirwayInput {
  patientId: number;
  bilateralSubmandibularWoodyInduration: boolean;
  elevatedTongueOrDroolingOrStridor: boolean;
  severeTrismusPresent: boolean;
  rsiParalyticIntubationOrdered: boolean; // Fatal "can't intubate, can't ventilate" collapse!
  blindNasotrachealIntubationOrdered: boolean; // Ruptures friable abscess / airway bleeding
}

export interface LudwigsAnginaAirwayResult {
  id?: number;
  patientId: number;
  awakeFiberopticMandated: boolean;
  rsiParalyticCollapseBlock: boolean;
  blindNasalIntubationBlock: boolean;
  empiricAntibioticRegimen: string;
  ludwigsDirectives: string[];
}

export class LudwigsAnginaAirwayService {
  public static evaluateLudwigs(input: LudwigsAnginaAirwayInput): LudwigsAnginaAirwayResult {
    const directives: string[] = [];

    const awakeFiberopticMandated =
      input.bilateralSubmandibularWoodyInduration ||
      input.elevatedTongueOrDroolingOrStridor ||
      input.severeTrismusPresent;

    const rsiParalyticCollapseBlock = awakeFiberopticMandated && input.rsiParalyticIntubationOrdered;
    const blindNasalIntubationBlock = awakeFiberopticMandated && input.blindNasotrachealIntubationOrdered;
    const empiricAntibioticRegimen =
      'IV Ampicillin-Sulbactam 3 g q6h (or Ceftriaxone 2 g + Metronidazole 500 mg) + IV Vancomycin 15–20 mg/kg + IV Dexamethasone 10 mg';

    if (awakeFiberopticMandated) {
      directives.push(
        'LUDWIG\'S ANGINA DEEP-NECK AIRWAY EMERGENCY: Keep patient UPRIGHT, activate ENT + Anesthesia STAT for AWAKE FIBEROPTIC NASOTRACHEAL INTUBATION with double-setup awake surgical tracheostomy immediately ready.'
      );
      directives.push(`EMPIRIC ANTIMICROBIALS & EDEMA CONTROL: ${empiricAntibioticRegimen}.`);
    } else {
      directives.push(
        'No bilateral submandibular induration or tongue elevation; evaluate peritonsillar abscess or simple odontogenic infection.'
      );
    }

    if (rsiParalyticCollapseBlock) {
      directives.push(
        'CAN\'T-INTUBATE-CAN\'T-VENTILATE BLOCK: CANCEL RSI / NEUROMUSCULAR PARALYTICS (Succinylcholine / Rocuronium)! Abolishing spontaneous pharyngeal muscle tone in Ludwig\'s angina causes immediate, irreversible total airway collapse.'
      );
    }

    if (blindNasalIntubationBlock) {
      directives.push(
        'AIRWAY HEMORRHAGE / ABSCESS RUPTURE BLOCK: CANCEL BLIND NASOTRACHEAL INTUBATION! Blind tube passage risks rupturing friable pharyngeal edema/abscess into the glottis and causing fatal aspiration/laryngospasm.'
      );
    }

    return {
      patientId: input.patientId,
      awakeFiberopticMandated,
      rsiParalyticCollapseBlock,
      blindNasalIntubationBlock,
      empiricAntibioticRegimen,
      ludwigsDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: LudwigsAnginaAirwayInput
  ): Promise<LudwigsAnginaAirwayResult> {
    const result = this.evaluateLudwigs(input);

    const res = await query(
      `INSERT INTO ludwigs_angina_logs (
        patient_id, awake_fiberoptic_mandated, rsi_paralytic_collapse_block,
        blind_nasal_intubation_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.awakeFiberopticMandated,
        result.rsiParalyticCollapseBlock,
        result.blindNasalIntubationBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
