import { query } from '../db';

export interface SalicylateAlkalinizationInput {
  patientId: number;
  salicylateLevelMgDl: number;
  arterialPh: number;
  serumPotassiumMeqL: number;
  alteredMentalStatusOrCerebralEdema: boolean;
  pulmonaryEdemaOrArds: boolean;
  acuteKidneyInjuryPresent: boolean;
  intubationPlannedOrAttempted: boolean;
}

export interface SalicylateAlkalinizationResult {
  id?: number;
  patientId: number;
  salicylateLevelMgDl: number;
  intubationApneaHazardAlert: boolean;
  urinaryAlkalinizationIndicated: boolean;
  hypokalemiaBlockingAlkalinization: boolean;
  extripHdIndicated: boolean;
  salicylateDirectives: string[];
}

export class SalicylateAlkalinizationService {
  public static evaluateSalicylate(input: SalicylateAlkalinizationInput): SalicylateAlkalinizationResult {
    const directives: string[] = [];

    const urinaryAlkalinizationIndicated = input.salicylateLevelMgDl >= 30 || input.arterialPh < 7.35;
    const hypokalemiaBlockingAlkalinization = input.serumPotassiumMeqL < 4.0 && urinaryAlkalinizationIndicated;

    // EXTRIP Emergent Hemodialysis Criteria
    const extripHdIndicated =
      input.salicylateLevelMgDl >= 100 ||
      (input.salicylateLevelMgDl >= 90 && input.acuteKidneyInjuryPresent) ||
      input.alteredMentalStatusOrCerebralEdema ||
      input.pulmonaryEdemaOrArds ||
      input.arterialPh <= 7.20;

    // Intubation Apnea Death Guardrail
    const intubationApneaHazardAlert = input.intubationPlannedOrAttempted && (input.salicylateLevelMgDl >= 40 || input.arterialPh < 7.35);

    if (intubationApneaHazardAlert) {
      directives.push(
        'LETHAL INTUBATION APNEA GUARDRAIL: AVOID ENDOTRACHEAL INTUBATION UNLESS FRANK RESPIRATORY FATIGUE! Transient RSI apnea raises PaCO2 and drops arterial pH, driving un-ionized salicylic acid into the brain (fatal cerebral edema & cardiac arrest). If unavoidable: push 1-2 amps NaHCO3 pre-RSI and match pre-intubation minute ventilation (15-20 L/min) immediately!'
      );
    }

    if (urinaryAlkalinizationIndicated) {
      directives.push(
        'ION-TRAPPING URINARY ALKALINIZATION: Give Sodium Bicarbonate 1-2 mEq/kg IV bolus, then 150 mEq NaHCO3 in 1 L D5W at 150-250 mL/h targeting Urine pH 7.5-8.0 (keep Serum pH 7.45-7.55) to trap ionized salicylate in urine.'
      );
    }

    if (hypokalemiaBlockingAlkalinization) {
      directives.push(
        `HYPOKALEMIA BLOCKING URINARY ALKALINIZATION (K+ ${input.serumPotassiumMeqL} < 4.0 mEq/L): Kidneys cannot excrete alkaline urine when K+ is low (paradoxical aciduria)! Aggressively replete KCl targeting K+ 4.0-4.5 mEq/L.`
      );
    }

    if (extripHdIndicated) {
      directives.push(
        `EXTRIP EMERGENT HEMODIALYSIS MANDATED (Salicylate ${input.salicylateLevelMgDl} mg/dL, pH ${input.arterialPh}): Activate Nephrology STAT for intermittent hemodialysis while continuing IV bicarbonate.`
      );
    }

    directives.push('Monitor serial Salicylate levels q2h (delayed enteric-coated/bezoar absorption) and administer IV Dextrose even if serum glucose is normal (neuroglycopenia).');

    return {
      patientId: input.patientId,
      salicylateLevelMgDl: input.salicylateLevelMgDl,
      intubationApneaHazardAlert,
      urinaryAlkalinizationIndicated,
      hypokalemiaBlockingAlkalinization,
      extripHdIndicated,
      salicylateDirectives: directives
    };
  }

  public static async recordEvaluation(input: SalicylateAlkalinizationInput): Promise<SalicylateAlkalinizationResult> {
    const result = this.evaluateSalicylate(input);

    const res = await query(
      `INSERT INTO salicylate_alkalinization_logs (
        patient_id, salicylate_level_mg_dl, intubation_apnea_hazard_alert,
        urinary_alkalinization_indicated, extrip_hd_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.salicylateLevelMgDl,
        result.intubationApneaHazardAlert,
        result.urinaryAlkalinizationIndicated,
        result.extripHdIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
