import { query } from '../db';

export interface GuillainBarreEgrisInput {
  patientId: number;
  daysFromOnsetToAdmission: number;
  facialOrBulbarWeakness: boolean;
  mrcSumScore: number; // 0-60 across 6 bilateral muscle groups
  corticosteroidsOrdered: boolean;
  succinylcholineInRsiKit: boolean;
}

export interface GuillainBarreEgrisResult {
  id?: number;
  patientId: number;
  egrisScore: number; // 0-7
  intubationRiskPct: number;
  egrisRiskTier: 'LOW_RISK (0-2)' | 'INTERMEDIATE_RISK (3-4)' | 'HIGH_RISK_ICU (5-7)';
  icuAdmissionMandated: boolean;
  succinylcholineProhibitedAlert: boolean;
  steroidIneffectiveAlert: boolean;
  gbsDirectives: string[];
}

export class GuillainBarreEgrisService {
  public static evaluateGbs(input: GuillainBarreEgrisInput): GuillainBarreEgrisResult {
    const directives: string[] = [];

    // 1. Validated EGRIS Score (0-7)
    let egris = 0;
    if (input.daysFromOnsetToAdmission <= 3) egris += 2;
    else if (input.daysFromOnsetToAdmission <= 7) egris += 1;

    if (input.facialOrBulbarWeakness) egris += 1;

    if (input.mrcSumScore <= 20) egris += 4;
    else if (input.mrcSumScore <= 30) egris += 3;
    else if (input.mrcSumScore <= 40) egris += 2;
    else if (input.mrcSumScore <= 50) egris += 1;

    let egrisRiskTier: GuillainBarreEgrisResult['egrisRiskTier'] = 'LOW_RISK (0-2)';
    let intubationRiskPct = 4;
    if (egris >= 5) {
      egrisRiskTier = 'HIGH_RISK_ICU (5-7)';
      intubationRiskPct = 65;
    } else if (egris >= 3) {
      egrisRiskTier = 'INTERMEDIATE_RISK (3-4)';
      intubationRiskPct = 24;
    }

    const icuAdmissionMandated = egris >= 5 || input.facialOrBulbarWeakness;

    if (icuAdmissionMandated) {
      directives.push(
        `HIGH RESPIRATORY FAILURE RISK (EGRIS ${egris}/7, ~${intubationRiskPct}% 1-week intubation probability): Admit to Neuro-ICU immediately; trend bedside VC/NIF q2-4h (20/30/40 rule) and monitor for dysautonomia.`
      );
    } else {
      directives.push(`EGRIS ${egris}/7 (${egrisRiskTier}, ~${intubationRiskPct}% intubation risk): Monitor serial VC/NIF q4-6h.`);
    }

    // 2. Succinylcholine Guardrail
    const succinylcholineProhibitedAlert = input.succinylcholineInRsiKit;
    directives.push(
      'STRICT AIRWAY GUARDRAIL: SUCCINYLCHOLINE IS ABSOLUTELY PROHIBITED IN GBS! Denervation upregulates extrajunctional acetylcholine receptors causing fatal hyperkalemic cardiac arrest. Use Rocuronium or non-paralytic RSI.'
    );

    // 3. Corticosteroid Guardrail
    const steroidIneffectiveAlert = input.corticosteroidsOrdered;
    if (steroidIneffectiveAlert) {
      directives.push(
        'STEROID GUARDRAIL: DISCONTINUE CORTICOSTEROIDS! Unlike CIDP or Myasthenia Gravis, corticosteroids provide NO benefit in Guillain-Barre Syndrome and may delay recovery.'
      );
    }

    directives.push(
      'DEFINITIVE IMMUNOTHERAPY: Initiate IVIG (0.4 g/kg/day x 5 days = 2 g/kg total) OR Therapeutic Plasma Exchange (5 exchanges over 1-2 weeks). Do NOT combine IVIG + PLEX.'
    );

    return {
      patientId: input.patientId,
      egrisScore: egris,
      intubationRiskPct,
      egrisRiskTier,
      icuAdmissionMandated,
      succinylcholineProhibitedAlert,
      steroidIneffectiveAlert,
      gbsDirectives: directives
    };
  }

  public static async recordEvaluation(input: GuillainBarreEgrisInput): Promise<GuillainBarreEgrisResult> {
    const result = this.evaluateGbs(input);

    const res = await query(
      `INSERT INTO guillain_barre_egris_logs (
        patient_id, egris_score, intubation_risk_pct,
        icu_admission_mandated, succinylcholine_prohibited_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.egrisScore,
        result.intubationRiskPct,
        result.icuAdmissionMandated,
        result.succinylcholineProhibitedAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
