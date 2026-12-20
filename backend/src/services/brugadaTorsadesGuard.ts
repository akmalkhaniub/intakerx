import { query } from '../db';

export interface BrugadaTorsadesGuardInput {
  patientId: number;
  type1CovedStV1V2: boolean;
  syncopeOrVfStorm: boolean;
  qtcMs: number; // >= 500 ms high TdP risk
  polymorphicVtPresent: boolean;
  coreTempC: number; // >= 38.0 triggers Brugada VF
  classIcOrSodiumBlockerOrdered: boolean; // Flecainide, Propafenone, Procainamide, Bupivacaine
  qtProlongingAntiarrhythmicOrdered: boolean; // Amiodarone, Sotalol, Procainamide, Haloperidol
}

export interface BrugadaTorsadesGuardResult {
  id?: number;
  patientId: number;
  brugadaStormActive: boolean;
  torsadesActive: boolean;
  ivMagnesiumStatMandated: boolean;
  isoproterenolOrOverdriveIndicated: boolean;
  classIcBrugadaBlock: boolean;
  qtProlongerTdpBlock: boolean;
  brugadaFeverGuard: boolean;
  arrhythmiaDirectives: string[];
}

export class BrugadaTorsadesGuardService {
  public static evaluateArrhythmia(input: BrugadaTorsadesGuardInput): BrugadaTorsadesGuardResult {
    const directives: string[] = [];

    const brugadaStormActive = input.type1CovedStV1V2 && input.syncopeOrVfStorm;
    const torsadesActive = input.polymorphicVtPresent || input.qtcMs >= 500;
    const ivMagnesiumStatMandated = torsadesActive;
    const isoproterenolOrOverdriveIndicated = brugadaStormActive || input.polymorphicVtPresent;
    const classIcBrugadaBlock = input.type1CovedStV1V2 && input.classIcOrSodiumBlockerOrdered;
    const qtProlongerTdpBlock = torsadesActive && input.qtProlongingAntiarrhythmicOrdered;
    const brugadaFeverGuard = input.type1CovedStV1V2 && input.coreTempC >= 38.0;

    if (brugadaStormActive) {
      directives.push(
        'BRUGADA ELECTRICAL VF STORM: Infuse IV Isoproterenol (1–3 mcg/min, increases ICaL and restores epicardial dome) and initiate oral Quinidine (blocks Ito) for refractory VF; arrange ICD placement.'
      );
    }

    if (ivMagnesiumStatMandated) {
      directives.push(
        `TORSADES DE POINTES / SEVERE LONG-QT PROTOCOL (QTc ${input.qtcMs} ms): Administer STAT IV Magnesium Sulfate 2 g over 2–5 min (even if serum Mg2+ is normal!), replete K+ to >= 4.5 mEq/L, and use overdrive pacing (HR 90–110) or Isoproterenol if pause-dependent.`
      );
    }

    if (!brugadaStormActive && !ivMagnesiumStatMandated) {
      directives.push(
        `QTc ${input.qtcMs} ms without acute storm: Avoid Brugada/QT-prolonging triggers and obtain serial 12-lead ECGs.`
      );
    }

    if (classIcBrugadaBlock) {
      directives.push(
        'BRUGADA SODIUM-CHANNEL BLOCKER CATASTROPHE BLOCK: STOP FLECAINIDE / PROPAFENONE / PROCAINAMIDE / BUPIVACAINE! Class IA/IC sodium-channel blockers unmask Brugada ST elevation and trigger incessant fatal ventricular fibrillation.'
      );
    }

    if (qtProlongerTdpBlock) {
      directives.push(
        'TORSADES QT-PROLONGING AGENT BLOCK: CANCEL AMIODARONE / SOTALOL / PROCAINAMIDE / HALOPERIDOL! Further QT prolongation accelerates polymorphic VT and cardiac arrest — use IV Magnesium + overdrive pacing or Lidocaine.'
      );
    }

    if (brugadaFeverGuard) {
      directives.push(
        `BRUGADA FEVER-TRIGGERED VF GUARD (Temp ${input.coreTempC}°C >= 38.0°C): Administer aggressive antipyretics (IV/PO Acetaminophen) immediately — fever accelerates Nav1.5 sodium-channel inactivation and provokes sudden VF arrest.`
      );
    }

    return {
      patientId: input.patientId,
      brugadaStormActive,
      torsadesActive,
      ivMagnesiumStatMandated,
      isoproterenolOrOverdriveIndicated,
      classIcBrugadaBlock,
      qtProlongerTdpBlock,
      brugadaFeverGuard,
      arrhythmiaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: BrugadaTorsadesGuardInput
  ): Promise<BrugadaTorsadesGuardResult> {
    const result = this.evaluateArrhythmia(input);

    const res = await query(
      `INSERT INTO brugada_torsades_logs (
        patient_id, qtc_ms, brugada_storm_active, torsades_active,
        class_ic_brugada_block, qt_prolonger_tdp_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        input.qtcMs,
        result.brugadaStormActive,
        result.torsadesActive,
        result.classIcBrugadaBlock,
        result.qtProlongerTdpBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
