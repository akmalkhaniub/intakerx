import { query } from '../db';

export interface AcuteMesentericIschemiaInput {
  patientId: number;
  suspectedEtiology: 'ARTERIAL_EMBOLISM_SMA' | 'ARTERIAL_THROMBOSIS' | 'MESENTERIC_VENOUS_THROMBOSIS' | 'NON_OCCLUSIVE_NOMI';
  painOutOfProportionToExam: boolean;
  peritonitisOrPneumatosisOrPortalGas: boolean;
  serumLactateMmolL: number;
  atrialFibrillationPresent: boolean;
  onHighDoseAlphaVasopressors: boolean;
}

export interface AcuteMesentericIschemiaResult {
  id?: number;
  patientId: number;
  suspectedEtiology: string;
  emergentLaparotomyIndicated: boolean;
  normalLactateTrapWarning: boolean;
  ctaMandatedStat: boolean;
  revascularizationPlan: string;
  vascularSurgeryDirectives: string[];
}

export class AcuteMesentericIschemiaService {
  public static evaluateAmi(input: AcuteMesentericIschemiaInput): AcuteMesentericIschemiaResult {
    const directives: string[] = [];

    const normalLactateTrapWarning = input.painOutOfProportionToExam && input.serumLactateMmolL < 2.0;
    const emergentLaparotomyIndicated = input.peritonitisOrPneumatosisOrPortalGas;
    const ctaMandatedStat = input.painOutOfProportionToExam || input.serumLactateMmolL >= 2.0;

    if (normalLactateTrapWarning) {
      directives.push(
        `NORMAL LACTATE DIAGNOSTIC TRAP (Lactate ${input.serumLactateMmolL} mmol/L): Normal lactate DOES NOT rule out early reversible Acute Mesenteric Ischemia! Lactate elevates only after transmural bowel infarction. Obtain biphasic CT Angiography (CTA) Abdomen/Pelvis STAT without oral contrast.`
      );
    }

    let revascularizationPlan = 'STAT Biphasic CTA + Systemic UFH Anticoagulation + Vascular Surgery Consult';
    if (emergentLaparotomyIndicated) {
      revascularizationPlan = 'EMERGENT EXPLORATORY LAPAROTOMY (Bowel Resection + Open Embolectomy/Bypass + Damage Control Second-Look 24-48h)';
      directives.push(
        'PERITONITIS / TRANSMURAL NECROSIS DETECTED: Immediate Operating Room laparotomy for necrotic bowel resection, SMA revascularization, and planned second-look laparotomy in 24-48h.'
      );
    } else if (input.suspectedEtiology === 'NON_OCCLUSIVE_NOMI') {
      revascularizationPlan = 'Treat Low-Flow Shock + Wean Alpha-Vasopressors/Digoxin + Selective Intra-Arterial Papaverine (30-60 mg/h)';
      directives.push(
        'NON-OCCLUSIVE MESENTERIC ISCHEMIA (NOMI): Optimize cardiac output, wean splanchnic alpha-agonists (Norepinephrine/Phenylephrine), and consult IR for selective SMA intra-arterial Papaverine vasodilator infusion.'
      );
    } else if (input.suspectedEtiology === 'MESENTERIC_VENOUS_THROMBOSIS') {
      revascularizationPlan = 'Immediate Therapeutic UFH Infusion + Bowel Rest + Thrombophilia Workup (Endovascular Thrombectomy if deteriorating)';
      directives.push('MESENTERIC VENOUS THROMBOSIS (MVT): Systemic anticoagulation with UFH is first-line therapy when no bowel necrosis is present.');
    } else {
      revascularizationPlan = 'Endovascular First (Catheter Aspiration Thrombectomy / Intra-arterial tPA / Stenting) + Systemic UFH';
      directives.push(
        `ACUTE ARTERIAL OCCLUSION (${input.suspectedEtiology}): Start therapeutic UFH infusion immediately (target aPTT 60-80s) and mobilize Vascular/IR for urgent revascularization before bowel infarction.`
      );
    }

    directives.push('EMPIRIC GUT-FLORA ANTIBIOTICS: Administer Piperacillin-Tazobactam (or Cefepime + Metronidazole) STAT to cover bacterial translocation.');

    return {
      patientId: input.patientId,
      suspectedEtiology: input.suspectedEtiology,
      emergentLaparotomyIndicated,
      normalLactateTrapWarning,
      ctaMandatedStat,
      revascularizationPlan,
      vascularSurgeryDirectives: directives
    };
  }

  public static async recordEvaluation(input: AcuteMesentericIschemiaInput): Promise<AcuteMesentericIschemiaResult> {
    const result = this.evaluateAmi(input);

    const res = await query(
      `INSERT INTO acute_mesenteric_ischemia_logs (
        patient_id, suspected_etiology, emergent_laparotomy_indicated,
        normal_lactate_trap_warning, cta_mandated_stat, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.suspectedEtiology,
        result.emergentLaparotomyIndicated,
        result.normalLactateTrapWarning,
        result.ctaMandatedStat,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
