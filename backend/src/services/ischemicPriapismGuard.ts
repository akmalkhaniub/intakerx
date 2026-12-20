import { query } from '../db';

export interface IschemicPriapismGuardInput {
  patientId: number;
  durationHours: number; // >= 4h = emergent compartment syndrome of corpora cavernosa
  corporalBloodGasPh: number; // < 7.25 = ischemic (low-flow)
  corporalBloodGasPo2MmHg: number; // < 30 = ischemic
  rigidPainfulCorpora: boolean;
  sickleCellDiseasePresent: boolean;
  oralPseudoephedrineOrIceOnlyOrdered: boolean;
  failedPhenylephrineOrDurationGe36h: boolean;
}

export interface IschemicPriapismGuardResult {
  id?: number;
  patientId: number;
  ischemicPriapismConfirmed: boolean;
  aspirationAndPhenylephrineMandated: boolean;
  oralOnlyDelayBlock: boolean;
  sickleCellLocalFirstGuard: boolean;
  emergentSurgicalShuntIndicated: boolean;
  priapismDirectives: string[];
}

export class IschemicPriapismGuardService {
  public static evaluatePriapism(input: IschemicPriapismGuardInput): IschemicPriapismGuardResult {
    const directives: string[] = [];

    const ischemicPriapismConfirmed =
      input.corporalBloodGasPh < 7.25 ||
      input.corporalBloodGasPo2MmHg < 30 ||
      (input.durationHours >= 4 && input.rigidPainfulCorpora);

    const aspirationAndPhenylephrineMandated = ischemicPriapismConfirmed && input.durationHours >= 4;
    const oralOnlyDelayBlock = aspirationAndPhenylephrineMandated && input.oralPseudoephedrineOrIceOnlyOrdered;
    const sickleCellLocalFirstGuard = aspirationAndPhenylephrineMandated && input.sickleCellDiseasePresent;
    const emergentSurgicalShuntIndicated =
      ischemicPriapismConfirmed && (input.failedPhenylephrineOrDurationGe36h || input.durationHours >= 36);

    if (aspirationAndPhenylephrineMandated) {
      directives.push(
        `ISCHEMIC (LOW-FLOW) PRIAPISM COMPARTMENT EMERGENCY (${input.durationHours}h, Corporal pH ${input.corporalBloodGasPh}, pO2 ${input.corporalBloodGasPo2MmHg}): Perform immediate dorsal penile nerve block, corporal aspiration/saline irrigation, and diluted intracavernosal Phenylephrine 100–200 mcg q3–5 min (max 1 mg/hr) with continuous BP/HR monitoring.`
      );
    } else {
      directives.push(
        `Corporal gas pH ${input.corporalBloodGasPh} / duration ${input.durationHours}h: If non-ischemic (high-flow, painless, pH > 7.35), observe conservatively and arrange elective Urology duplex ultrasound.`
      );
    }

    if (oralOnlyDelayBlock) {
      directives.push(
        'CAVERNOSAL NECROSIS DELAY BLOCK: DO NOT RELY SOLELY ON ORAL PSEUDOEPHEDRINE / TERBUTALINE / ICE PACKS FOR >= 4h ISCHEMIC PRIAPISM! Systemic oral therapy fails to decompress ischemic corpora and risks permanent erectile fibrosis.'
      );
    }

    if (sickleCellLocalFirstGuard) {
      directives.push(
        'SICKLE CELL PRIAPISM GUARD: NEVER DELAY bedside corporal aspiration + Phenylephrine while waiting for IV hydration or red-cell exchange transfusion! Local decompression is first-line alongside systemic SCD care.'
      );
    }

    if (emergentSurgicalShuntIndicated) {
      directives.push(
        'EMERGENT UROLOGY SURGICAL SHUNT MANDATED (Refractory / >= 36h): Activate Urology STAT for distal cavernoglanular shunt (Winter / Ebbehoj / T-shunt) to restore venous outflow.'
      );
    }

    return {
      patientId: input.patientId,
      ischemicPriapismConfirmed,
      aspirationAndPhenylephrineMandated,
      oralOnlyDelayBlock,
      sickleCellLocalFirstGuard,
      emergentSurgicalShuntIndicated,
      priapismDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: IschemicPriapismGuardInput
  ): Promise<IschemicPriapismGuardResult> {
    const result = this.evaluatePriapism(input);

    const res = await query(
      `INSERT INTO ischemic_priapism_logs (
        patient_id, duration_hours, ischemic_priapism_confirmed,
        aspiration_phenylephrine_mandated, oral_only_delay_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.durationHours,
        result.ischemicPriapismConfirmed,
        result.aspirationAndPhenylephrineMandated,
        result.oralOnlyDelayBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
