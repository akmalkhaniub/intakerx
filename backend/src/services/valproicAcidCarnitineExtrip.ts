import { query } from '../db';

export interface ValproicAcidCarnitineExtripInput {
  patientId: number;
  patientWeightKg: number;
  serumVpaMgL: number; // >450 carnitine; >900 with coma or >1300 EXTRIP HD
  serumAmmoniaUmolL: number; // > 80 hyperammonemia
  encephalopathyOrCerebralEdemaOrShock: boolean;
  normalLftsAstAlt: boolean; // Diagnostic trap: VHE occurs with normal LFTs!
  carbapenemCoPrescribedForEpilepsy: boolean; // Meropenem/Ertapenem drops VPA >80%
}

export interface ValproicAcidCarnitineExtripResult {
  id?: number;
  patientId: number;
  ivCarnitineMandated: boolean;
  ivCarnitineLoadMg: number; // 100 mg/kg IV load capped at 6000 mg
  extripHdMandated: boolean;
  normalLftsAmmoniaTrapAlert: boolean;
  carbapenemInteractionAlert: boolean;
  vpaDirectives: string[];
}

export class ValproicAcidCarnitineExtripService {
  public static evaluateVpaToxicity(
    input: ValproicAcidCarnitineExtripInput
  ): ValproicAcidCarnitineExtripResult {
    const directives: string[] = [];

    const ivCarnitineMandated =
      input.serumAmmoniaUmolL > 80 ||
      input.serumVpaMgL > 450 ||
      input.encephalopathyOrCerebralEdemaOrShock;

    const ivCarnitineLoadMg = ivCarnitineMandated
      ? Math.min(6000, Math.round(100 * input.patientWeightKg))
      : 0;

    const extripHdMandated =
      input.serumVpaMgL > 1300 ||
      (input.serumVpaMgL > 900 && input.encephalopathyOrCerebralEdemaOrShock) ||
      (input.encephalopathyOrCerebralEdemaOrShock && input.serumAmmoniaUmolL >= 150);

    const normalLftsAmmoniaTrapAlert =
      input.normalLftsAstAlt && (input.serumAmmoniaUmolL > 80 || input.encephalopathyOrCerebralEdemaOrShock);

    const carbapenemInteractionAlert = input.carbapenemCoPrescribedForEpilepsy;

    if (ivCarnitineMandated) {
      directives.push(
        `STAT IV L-CARNITINE MANDATED (VPA ${input.serumVpaMgL} mg/L, NH3 ${input.serumAmmoniaUmolL} µmol/L): Infuse ${ivCarnitineLoadMg} mg IV load (100 mg/kg, max 6 g) over 30 min, followed by 50 mg/kg (max 3 g) IV q8h to restore mitochondrial beta-oxidation and urea-cycle CPS-1 activity.`
      );
    } else {
      directives.push(
        `VPA ${input.serumVpaMgL} mg/L, NH3 ${input.serumAmmoniaUmolL} µmol/L: Below L-carnitine/EXTRIP threshold; monitor serial VPA levels (delayed peak with enteric-coated formulations).`
      );
    }

    if (extripHdMandated) {
      directives.push(
        `EXTRIP EMERGENT INTERMITTENT HEMODIALYSIS MANDATED (VPA ${input.serumVpaMgL} mg/L, NH3 ${input.serumAmmoniaUmolL} µmol/L): Activate Nephrology STAT for high-flux iHD (saturable protein binding makes free VPA highly dialyzable at supratherapeutic concentrations).`
      );
    }

    if (normalLftsAmmoniaTrapAlert) {
      directives.push(
        'NORMAL-LFTS HYPERAMMONEMIA DIAGNOSTIC TRAP: Valproate-Induced Hyperammonemic Encephalopathy (VHE) frequently presents with COMPLETELY NORMAL AST/ALT — never exclude VHE based on normal liver enzymes.'
      );
    }

    if (carbapenemInteractionAlert) {
      directives.push(
        'CARBAPENEM-VALPROATE INTERACTION ALERT: Meropenem / Ertapenem / Imipenem slash serum VPA concentrations by 70–90% within 24 hours — avoid in therapeutic epilepsy (precipitates status epilepticus; switch antibiotic class or bridge AEDs).'
      );
    }

    return {
      patientId: input.patientId,
      ivCarnitineMandated,
      ivCarnitineLoadMg,
      extripHdMandated,
      normalLftsAmmoniaTrapAlert,
      carbapenemInteractionAlert,
      vpaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: ValproicAcidCarnitineExtripInput
  ): Promise<ValproicAcidCarnitineExtripResult> {
    const result = this.evaluateVpaToxicity(input);

    const res = await query(
      `INSERT INTO valproic_acid_carnitine_logs (
        patient_id, serum_vpa_mg_l, serum_ammonia_umol_l,
        iv_carnitine_load_mg, extrip_hd_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.serumVpaMgL,
        input.serumAmmoniaUmolL,
        result.ivCarnitineLoadMg,
        result.extripHdMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
