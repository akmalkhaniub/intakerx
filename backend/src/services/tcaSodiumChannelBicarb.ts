import { query } from '../db';

export interface TcaSodiumChannelInput {
  patientId: number;
  qrsDurationMs: number; // > 100 ms => bicarb; > 160 ms => high VT/VF risk
  terminalRWaveAvrMm: number; // > 3 mm
  patientWeightKg: number;
  ventricularArrhythmiaOrSeizure: boolean;
  amiodaroneOrProcainamideOrPhysostigmineOrdered: boolean;
}

export interface TcaSodiumChannelResult {
  id?: number;
  patientId: number;
  qrsDurationMs: number;
  sodiumBicarbIndicated: boolean;
  bicarbBolusMeq: number; // 1.5 mEq/kg IV
  prohibitedAntiarrhythmicAlert: boolean;
  lidocaineAndLipidRescue: boolean;
  tcaDirectives: string[];
}

export class TcaSodiumChannelBicarbService {
  public static evaluateTca(input: TcaSodiumChannelInput): TcaSodiumChannelResult {
    const directives: string[] = [];

    const sodiumBicarbIndicated =
      input.qrsDurationMs > 100 ||
      input.terminalRWaveAvrMm > 3.0 ||
      input.ventricularArrhythmiaOrSeizure;

    const bicarbBolusMeq = sodiumBicarbIndicated ? Math.round(1.5 * input.patientWeightKg) : 0;
    const prohibitedAntiarrhythmicAlert = input.amiodaroneOrProcainamideOrPhysostigmineOrdered;
    const lidocaineAndLipidRescue = input.qrsDurationMs >= 160 || input.ventricularArrhythmiaOrSeizure;

    if (sodiumBicarbIndicated) {
      directives.push(
        `STAT IV SODIUM BICARBONATE (QRS ${input.qrsDurationMs} ms, aVR R-wave ${input.terminalRWaveAvrMm} mm): Push ${bicarbBolusMeq} mEq IV (1-2 mEq/kg) q3-5min until QRS narrows < 100 ms; start infusion (150 mEq in 1L D5W) targeting arterial pH 7.45-7.55 and Na <= 155 mEq/L.`
      );
    } else {
      directives.push(`QRS ${input.qrsDurationMs} ms <= 100 ms: Serial 12-lead ECGs q15-30min for at least 6 hours.`);
    }

    if (prohibitedAntiarrhythmicAlert) {
      directives.push(
        'STRICT PROHIBITION IN TCA OVERDOSE: STOP Amiodarone, Procainamide (Class IA/IC/III), and Physostigmine! They worsen sodium-channel blockade/QTc prolongation and precipitate fatal asystole or seizures.'
      );
    }

    if (lidocaineAndLipidRescue) {
      directives.push(
        'REFRACTORY SODIUM-CHANNEL COLLAPSE (QRS >= 160 ms or VT/VF): Administer Lidocaine (Class IB, 1.5 mg/kg IV) + 20% Lipid Emulsion (1.5 mL/kg IV bolus) + IV Benzodiazepines for seizures.'
      );
    }

    return {
      patientId: input.patientId,
      qrsDurationMs: input.qrsDurationMs,
      sodiumBicarbIndicated,
      bicarbBolusMeq,
      prohibitedAntiarrhythmicAlert,
      lidocaineAndLipidRescue,
      tcaDirectives: directives
    };
  }

  public static async recordEvaluation(input: TcaSodiumChannelInput): Promise<TcaSodiumChannelResult> {
    const result = this.evaluateTca(input);

    const res = await query(
      `INSERT INTO tca_sodium_channel_logs (
        patient_id, qrs_duration_ms, bicarb_bolus_meq,
        prohibited_antiarrhythmic_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        input.qrsDurationMs,
        result.bicarbBolusMeq,
        result.prohibitedAntiarrhythmicAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
