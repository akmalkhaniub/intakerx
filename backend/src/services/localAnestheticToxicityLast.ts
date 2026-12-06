import { query } from '../db';

export interface LocalAnestheticLastInput {
  patientId: number;
  patientWeightKg: number;
  cnsProdromeOrSeizures: boolean;
  cardiovascularCollapseOrArrhythmia: boolean;
  offendingAnesthetic: string; // e.g. Bupivacaine, Ropivacaine
  standardEpinephrine1MgOrdered: boolean;
  vasopressinOrLidocaineOrCcbOrdered: boolean;
  propofolUsedForSeizure: boolean;
}

export interface LocalAnestheticLastResult {
  id?: number;
  patientId: number;
  lastSeverityStage: 'MONITORING' | 'CNS_EXCITATION_STAGE' | 'CARDIOVASCULAR_COLLAPSE_LAST';
  lipidBolusMl: number;
  lipidInfusionDirective: string;
  maxEpinephrineBolusMcg: number;
  prohibitedDrugAlert: boolean;
  asraDirectives: string[];
}

export class LocalAnestheticToxicityLastService {
  public static evaluateLast(input: LocalAnestheticLastInput): LocalAnestheticLastResult {
    const directives: string[] = [];

    let lastSeverityStage: LocalAnestheticLastResult['lastSeverityStage'] = 'MONITORING';
    if (input.cardiovascularCollapseOrArrhythmia) {
      lastSeverityStage = 'CARDIOVASCULAR_COLLAPSE_LAST';
    } else if (input.cnsProdromeOrSeizures) {
      lastSeverityStage = 'CNS_EXCITATION_STAGE';
    }

    // ASRA 2020 20% Lipid Emulsion Dosing
    const isLargeAdult = input.patientWeightKg >= 70;
    const lipidBolusMl = isLargeAdult ? 100 : Math.round(1.5 * input.patientWeightKg);
    const lipidInfusionDirective = isLargeAdult
      ? 'Infuse 200-250 mL of 20% Lipid Emulsion IV over 15-20 min (repeat bolus once or double infusion if unstable; max 12 mL/kg).'
      : `Infuse 20% Lipid Emulsion at ${Number((0.25 * input.patientWeightKg).toFixed(1))} mL/min (0.25 mL/kg/min) for >= 10 min post-stability (max ${Math.round(12 * input.patientWeightKg)} mL total).`;

    // ASRA Modified Epinephrine Limit (<= 1 mcg/kg)
    const maxEpinephrineBolusMcg = Math.round(1.0 * input.patientWeightKg);

    const prohibitedDrugAlert =
      input.standardEpinephrine1MgOrdered ||
      input.vasopressinOrLidocaineOrCcbOrdered ||
      input.propofolUsedForSeizure;

    directives.push(
      `STAT 20% LIPID EMULSION (ASRA 2020 - ${input.offendingAnesthetic}): Stop local anesthetic injection immediately. Administer ${lipidBolusMl} mL IV bolus over 2-3 min. ${lipidInfusionDirective}`
    );

    if (input.standardEpinephrine1MgOrdered) {
      directives.push(
        `CRITICAL ACLS MODIFICATION: DO NOT GIVE STANDARD 1 mg EPINEPHRINE! High-dose epinephrine impairs lipid resuscitation and provokes fatal arrhythmias in LAST. Reduce Epinephrine bolus to <= ${maxEpinephrineBolusMcg} mcg (<= 1 mcg/kg).`
      );
    }

    if (input.vasopressinOrLidocaineOrCcbOrdered) {
      directives.push(
        'STRICTLY PROHIBITED AGENTS IN LAST: STOP Vasopressin, Calcium Channel Blockers, Beta-Blockers, and Lidocaine/Procainamide! Use Amiodarone for ventricular arrhythmias.'
      );
    }

    if (input.propofolUsedForSeizure) {
      directives.push(
        'SEIZURE MANAGEMENT GUARDRAIL: Avoid Propofol for LAST seizures (worsens myocardial depression and is NOT a substitute for 20% Intralipid). Use IV Benzodiazepines (Midazolam/Lorazepam).'
      );
    }

    if (lastSeverityStage === 'CARDIOVASCULAR_COLLAPSE_LAST') {
      directives.push('PROLONGED RESUSCITATION & CPB/ECMO: Alert nearest VA-ECMO / Cardiopulmonary Bypass team early; bupivacaine-induced cardiac arrest may require > 60 min of CPR with intact neurologic recovery.');
    }

    return {
      patientId: input.patientId,
      lastSeverityStage,
      lipidBolusMl,
      lipidInfusionDirective,
      maxEpinephrineBolusMcg,
      prohibitedDrugAlert,
      asraDirectives: directives
    };
  }

  public static async recordEvaluation(input: LocalAnestheticLastInput): Promise<LocalAnestheticLastResult> {
    const result = this.evaluateLast(input);

    const res = await query(
      `INSERT INTO local_anesthetic_last_logs (
        patient_id, last_severity_stage, lipid_bolus_ml,
        max_epi_bolus_mcg, prohibited_drug_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.lastSeverityStage,
        result.lipidBolusMl,
        result.maxEpinephrineBolusMcg,
        result.prohibitedDrugAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
