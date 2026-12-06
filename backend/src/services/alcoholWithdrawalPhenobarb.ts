import { query } from '../db';

export interface AlcoholWithdrawalInput {
  patientId: number;
  ciwaArScore: number; // 0-67; >= 15 severe
  diazepamEquivalentsLast1HrMg: number; // >= 40 mg => benzo refractory
  diazepamEquivalentsLast4HrMg: number; // >= 200 mg => benzo refractory
  deliriumOrHallucinationsPresent: boolean;
  idealBodyWeightKg: number;
  ivDextroseOrderedOrInfusing: boolean;
  highDoseIvThiamineGiven: boolean;
  cumulativePhenobarbitalGivenMg: number;
}

export interface AlcoholWithdrawalResult {
  id?: number;
  patientId: number;
  ciwaArScore: number;
  withdrawalSeverity: 'MILD' | 'MODERATE' | 'SEVERE_WITHDRAWAL' | 'REFRACTORY_DELIRIUM_TREMENS';
  benzoRefractoryDt: boolean;
  phenobarbitalLoadMg: number;
  thiamineBeforeDextroseAlert: boolean;
  withdrawalDirectives: string[];
}

export class AlcoholWithdrawalPhenobarbService {
  public static evaluateWithdrawal(input: AlcoholWithdrawalInput): AlcoholWithdrawalResult {
    const directives: string[] = [];

    const benzoRefractoryDt =
      input.diazepamEquivalentsLast1HrMg >= 40 ||
      input.diazepamEquivalentsLast4HrMg >= 200 ||
      (input.deliriumOrHallucinationsPresent && input.ciwaArScore >= 20);

    let withdrawalSeverity: AlcoholWithdrawalResult['withdrawalSeverity'] = 'MILD';
    if (benzoRefractoryDt) {
      withdrawalSeverity = 'REFRACTORY_DELIRIUM_TREMENS';
    } else if (input.ciwaArScore >= 15) {
      withdrawalSeverity = 'SEVERE_WITHDRAWAL';
    } else if (input.ciwaArScore >= 8) {
      withdrawalSeverity = 'MODERATE';
    }

    // 1. Phenobarbital Weight-Based Load (10 mg/kg IBW IV over 30 min; capped for safety)
    let phenobarbitalLoadMg = 0;
    if (benzoRefractoryDt || withdrawalSeverity === 'SEVERE_WITHDRAWAL') {
      const remainingAllowance = Math.max(0, Math.round(20 * input.idealBodyWeightKg) - input.cumulativePhenobarbitalGivenMg);
      const targetLoad = Math.round(10 * input.idealBodyWeightKg);
      phenobarbitalLoadMg = Math.min(targetLoad, remainingAllowance);

      if (phenobarbitalLoadMg > 0) {
        directives.push(
          `PHENOBARBITAL RESCUE PROTOCOL (${withdrawalSeverity}): Administer ${phenobarbitalLoadMg} mg IV (10 mg/kg IBW) over 30 min (or stepped 130-260 mg IV q15-30min) for dual GABA-A allosteric + NMDA glutamate antagonism.`
        );
      } else {
        directives.push(
          `CUMULATIVE PHENOBARBITAL CEILING REACHED (${input.cumulativePhenobarbitalGivenMg} mg >= 20 mg/kg): Assess airway protection; consider Propofol infusion with mechanical ventilation if still agitated.`
        );
      }
    } else {
      directives.push(`Symptom-triggered Benzodiazepine protocol (CIWA-Ar ${input.ciwaArScore}): Reassess q1-2h.`);
    }

    // 2. Wernicke Encephalopathy Thiamine-Before-Dextrose Guardrail
    const thiamineBeforeDextroseAlert = input.ivDextroseOrderedOrInfusing && !input.highDoseIvThiamineGiven;
    if (thiamineBeforeDextroseAlert) {
      directives.push(
        'CRITICAL WERNICKE GUARDRAIL: IV Dextrose active WITHOUT prior IV Thiamine! Administer Thiamine 500 mg IV IMMEDIATELY (q8h x 3 days) to prevent acute Wernicke-Korsakoff encephalopathy.'
      );
    } else if (!input.highDoseIvThiamineGiven) {
      directives.push('Prophylactic Micronutrients: Administer Thiamine 200-500 mg IV, Folic Acid 1 mg, and aggressively replete Magnesium & Potassium.');
    }

    if (benzoRefractoryDt) {
      directives.push(
        'AUTONOMIC STORM ADJUNCT: Dexmedetomidine (0.2-1.4 mcg/kg/h) may be added for refractory tachycardia/hypertension, but NEVER as monotherapy (does NOT prevent withdrawal seizures — must pair with Phenobarbital/Benzodiazepines).'
      );
    }

    return {
      patientId: input.patientId,
      ciwaArScore: input.ciwaArScore,
      withdrawalSeverity,
      benzoRefractoryDt,
      phenobarbitalLoadMg,
      thiamineBeforeDextroseAlert,
      withdrawalDirectives: directives
    };
  }

  public static async recordEvaluation(input: AlcoholWithdrawalInput): Promise<AlcoholWithdrawalResult> {
    const result = this.evaluateWithdrawal(input);

    const res = await query(
      `INSERT INTO alcohol_withdrawal_phenobarb_logs (
        patient_id, ciwa_ar_score, benzo_refractory_dt,
        phenobarbital_load_mg, thiamine_before_dextrose_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.ciwaArScore,
        result.benzoRefractoryDt,
        result.phenobarbitalLoadMg,
        result.thiamineBeforeDextroseAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
