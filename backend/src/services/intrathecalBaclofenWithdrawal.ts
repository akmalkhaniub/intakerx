import { query } from '../db';

export interface IntrathecalBaclofenWithdrawalInput {
  patientId: number;
  implantedBaclofenPumpPresent: boolean;
  reboundSpasticityOrPruritus: boolean;
  coreTempC: number; // >= 38.5-40.0 severe autonomic storm
  autonomicInstabilityOrRhabdo: boolean;
  oralBaclofenOnlyOrdered: boolean; // <1% CSF penetration — fails in severe ITB withdrawal
}

export interface IntrathecalBaclofenWithdrawalResult {
  id?: number;
  patientId: number;
  itbWithdrawalActive: boolean;
  statPumpInterrogationAndIcuBridgeMandated: boolean;
  oralBaclofenOnlyBlock: boolean;
  sepsisNmsMimicWarning: boolean;
  itbDirectives: string[];
}

export class IntrathecalBaclofenWithdrawalService {
  public static evaluateItbWithdrawal(
    input: IntrathecalBaclofenWithdrawalInput
  ): IntrathecalBaclofenWithdrawalResult {
    const directives: string[] = [];

    const itbWithdrawalActive =
      input.implantedBaclofenPumpPresent &&
      (input.reboundSpasticityOrPruritus || input.autonomicInstabilityOrRhabdo || input.coreTempC >= 38.5);

    const statPumpInterrogationAndIcuBridgeMandated = itbWithdrawalActive;
    const oralBaclofenOnlyBlock =
      itbWithdrawalActive &&
      input.oralBaclofenOnlyOrdered &&
      (input.autonomicInstabilityOrRhabdo || input.coreTempC >= 38.5);
    const sepsisNmsMimicWarning = itbWithdrawalActive && input.coreTempC >= 38.5;

    if (itbWithdrawalActive) {
      directives.push(
        `CRITICAL INTRATHECAL BACLOFEN (ITB) WITHDRAWAL EMERGENCY (Temp ${input.coreTempC}°C): Immediately interrogate pump reservoir/battery/catheter (check dye study / X-ray) and activate Neurosurgery/PM&R STAT for intrathecal baclofen restoration (or LP intrathecal bolus).`
      );
      directives.push(
        'ICU GABA-A RESCUE BRIDGE: Start high-dose IV Benzodiazepines (Lorazepam/Diazepam) + Propofol or Dexmedetomidine infusion + aggressive IV crystalloids for rhabdomyolysis/DIC prevention until intrathecal GABA-B delivery is restored.'
      );
    } else {
      directives.push(
        'No acute ITB withdrawal syndrome detected; verify routine pump refill date and alarm log.'
      );
    }

    if (oralBaclofenOnlyBlock) {
      directives.push(
        'ORAL-BACLOFEN-ONLY FAILURE BLOCK: DO NOT RELY SOLELY ON ORAL BACLOFEN IN SEVERE ITB WITHDRAWAL! Oral baclofen achieves < 1% of intrathecal CSF concentration and CANNOT prevent fatal rhabdomyolysis, DIC, or multi-organ failure — initiate IV benzodiazepines/propofol and emergent intrathecal restoration.'
      );
    }

    if (sepsisNmsMimicWarning) {
      directives.push(
        'SEPSIS / NMS / SEROTONIN SYNDROME MIMIC TRAP: Febrile ITB withdrawal closely mimics septic shock, NMS, and serotonin syndrome — NEVER overlook an implanted pump in a rigid, febrile patient.'
      );
    }

    return {
      patientId: input.patientId,
      itbWithdrawalActive,
      statPumpInterrogationAndIcuBridgeMandated,
      oralBaclofenOnlyBlock,
      sepsisNmsMimicWarning,
      itbDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: IntrathecalBaclofenWithdrawalInput
  ): Promise<IntrathecalBaclofenWithdrawalResult> {
    const result = this.evaluateItbWithdrawal(input);

    const res = await query(
      `INSERT INTO intrathecal_baclofen_logs (
        patient_id, core_temp_c, itb_withdrawal_active,
        oral_baclofen_only_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        input.coreTempC,
        result.itbWithdrawalActive,
        result.oralBaclofenOnlyBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
