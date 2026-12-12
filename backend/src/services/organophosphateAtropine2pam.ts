import { query } from '../db';

export interface OrganophosphateInput {
  patientId: number;
  bronchorrheaOrWetLungsPresent: boolean;
  priorAtropineBolusMg: number; // 0 -> 2, 2 -> 4, 4 -> 8, 8 -> 16
  patientWeightKg: number;
  fasciculationsOrRespiratoryWeakness: boolean;
  succinylcholineOrderedForRsi: boolean;
  decontaminationCompleted: boolean;
}

export interface OrganophosphateResult {
  id?: number;
  patientId: number;
  nextAtropineDoublingMg: number;
  pralidoximeLoadMg: number; // 30 mg/kg max 2000 mg
  succinylcholineBlockAlert: boolean;
  organophosphateDirectives: string[];
}

export class OrganophosphateAtropine2pamService {
  public static evaluateCholinergic(input: OrganophosphateInput): OrganophosphateResult {
    const directives: string[] = [];

    const nextAtropineDoublingMg = input.bronchorrheaOrWetLungsPresent
      ? input.priorAtropineBolusMg <= 0
        ? 2
        : Math.min(32, input.priorAtropineBolusMg * 2)
      : 0;

    const pralidoximeLoadMg = Math.min(2000, Math.round(30 * input.patientWeightKg));
    const succinylcholineBlockAlert = input.succinylcholineOrderedForRsi;

    if (!input.decontaminationCompleted) {
      directives.push(
        'STAFF SAFETY & DECONTAMINATION FIRST: Don chemical-resistant PPE, strip all clothing, and wash skin copiously with soap & water to prevent secondary clinician poisoning.'
      );
    }

    if (input.bronchorrheaOrWetLungsPresent) {
      directives.push(
        `ATROPINE DOUBLING TITRATION: Push ${nextAtropineDoublingMg} mg IV STAT (double dose q5min: 2 -> 4 -> 8 -> 16 mg) titrated STRICTLY to DRY LUNGS / resolution of bronchorrhea (NOT pupil size or heart rate!). Once dry, start infusion at 10-20% of total loading dose per hour.`
      );
    } else {
      directives.push('Pulmonary secretions clear (atropinization achieved): Maintain atropine infusion and monitor for recurrent bronchorrhea.');
    }

    directives.push(
      `PRALIDOXIME (2-PAM) OXIME REGENERATION: Infuse ${pralidoximeLoadMg} mg IV (30 mg/kg, max 2 g) over 30 min, then 8-10 mg/kg/hr infusion to reactivate acetylcholinesterase BEFORE irreversible enzyme aging.`
    );

    if (succinylcholineBlockAlert) {
      directives.push(
        'SUCCINYLCHOLINE PROHIBITED: Organophosphates inhibit plasma butyrylcholinesterase — Succinylcholine will cause prolonged multi-hour paralysis! Use Rocuronium for RSI.'
      );
    }

    return {
      patientId: input.patientId,
      nextAtropineDoublingMg,
      pralidoximeLoadMg,
      succinylcholineBlockAlert,
      organophosphateDirectives: directives
    };
  }

  public static async recordEvaluation(input: OrganophosphateInput): Promise<OrganophosphateResult> {
    const result = this.evaluateCholinergic(input);

    const res = await query(
      `INSERT INTO organophosphate_cholinergic_logs (
        patient_id, next_atropine_doubling_mg, pralidoxime_load_mg,
        succinylcholine_block_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.nextAtropineDoublingMg,
        result.pralidoximeLoadMg,
        result.succinylcholineBlockAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
