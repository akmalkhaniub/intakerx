import { query } from '../db';

export interface AmatoxinMushroomLiverInput {
  patientId: number;
  patientWeightKg: number;
  giOnsetLatencyHours: number; // >= 6h delayed GI onset = classic lethal Amanita phalloides
  inrValue: number; // >= 2.0 => King's College / transplant alert
  astOrAltUL: number; // > 1000 => severe hepatocellular necrosis
  hepaticEncephalopathyPresent: boolean;
  giSymptomsImprovedWithin48hDischargeOrdered: boolean; // Phase 2 "false recovery" honeymoon trap!
}

export interface AmatoxinMushroomLiverResult {
  id?: number;
  patientId: number;
  amatoxinHighSuspicion: boolean;
  silibininLoadMg: number; // 5 mg/kg IV load
  tripleHepatoprotectionMandated: boolean;
  honeymoonDischargeBlock: boolean;
  transplantTransferMandated: boolean;
  amatoxinDirectives: string[];
}

export class AmatoxinMushroomLiverService {
  public static evaluateAmatoxin(input: AmatoxinMushroomLiverInput): AmatoxinMushroomLiverResult {
    const directives: string[] = [];

    const amatoxinHighSuspicion = input.giOnsetLatencyHours >= 6.0 || input.astOrAltUL >= 1000 || input.inrValue >= 1.5;
    const tripleHepatoprotectionMandated = amatoxinHighSuspicion;
    const silibininLoadMg = tripleHepatoprotectionMandated ? Math.round(5 * input.patientWeightKg) : 0;

    const honeymoonDischargeBlock =
      amatoxinHighSuspicion && input.giSymptomsImprovedWithin48hDischargeOrdered;

    const transplantTransferMandated =
      amatoxinHighSuspicion &&
      (input.inrValue >= 2.0 || input.astOrAltUL >= 1000 || input.hepaticEncephalopathyPresent);

    if (tripleHepatoprotectionMandated) {
      directives.push(
        `LETHAL AMATOXIN MUSHROOM PROTOCOL (GI Latency ${input.giOnsetLatencyHours}h >= 6h): Initiate TRIPLE HEPATOPROTECTION STAT — (1) Multi-Dose Activated Charcoal (MDAC 25–50 g q4h) to block biliary recirculation, (2) High-Dose IV N-Acetylcysteine (NAC), and (3) IV Silibinin ${silibininLoadMg} mg (5 mg/kg) load then 20 mg/kg/day continuous infusion (or high-dose IV Penicillin G if Silibinin pending).`
      );
    } else {
      directives.push(
        `Early GI onset (${input.giOnsetLatencyHours}h < 6h) without transaminitis: More consistent with benign GI irritant mushrooms, unless co-ingestion of mixed species occurred.`
      );
    }

    if (honeymoonDischargeBlock) {
      directives.push(
        'PHASE 2 "FALSE RECOVERY" HONEYMOON DISCHARGE BLOCK: DO NOT DISCHARGE PATIENT! Amatoxin poisoning characteristically produces deceptive clinical improvement at 24–48h right before fulminant Phase 3 hepatic necrosis and death — admit >= 72–96h with q12h AST/ALT/INR/bilirubin.'
      );
    }

    if (transplantTransferMandated) {
      directives.push(
        `STAT LIVER TRANSPLANT CENTER TRANSFER MANDATED (INR ${input.inrValue}, AST/ALT ${input.astOrAltUL} U/L): High risk of fulminant hepatic failure — activate Transplant Hepatology immediately.`
      );
    }

    return {
      patientId: input.patientId,
      amatoxinHighSuspicion,
      silibininLoadMg,
      tripleHepatoprotectionMandated,
      honeymoonDischargeBlock,
      transplantTransferMandated,
      amatoxinDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: AmatoxinMushroomLiverInput
  ): Promise<AmatoxinMushroomLiverResult> {
    const result = this.evaluateAmatoxin(input);

    const res = await query(
      `INSERT INTO amatoxin_mushroom_logs (
        patient_id, gi_onset_latency_hours, amatoxin_high_suspicion,
        honeymoon_discharge_block, transplant_transfer_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.giOnsetLatencyHours,
        result.amatoxinHighSuspicion,
        result.honeymoonDischargeBlock,
        result.transplantTransferMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
