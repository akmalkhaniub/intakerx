import { query } from '../db';

export interface VaricealHemorrhageInput {
  patientId: number;
  hemoglobinGDl: number;
  targetHbOrderedGDl: number;
  bilirubinMgDl: number;
  albuminGDl: number;
  inr: number;
  ascitesSeverity: 'NONE' | 'MILD_MODERATE' | 'SEVERE_REFRACTORY';
  encephalopathyGrade: 'NONE' | 'GRADE_1_2' | 'GRADE_3_4';
  activeBleedingOnEndoscopy: boolean;
  refractoryToEndoscopicBanding: boolean;
}

export interface VaricealHemorrhageResult {
  id?: number;
  patientId: number;
  childPughScore: number; // 5-15
  childPughClass: 'Class A' | 'Class B' | 'Class C';
  overtransfusionHazardAlert: boolean;
  preemptiveTipsIndicated: boolean;
  rescueTamponadeIndicated: boolean;
  portalBundleChecklist: string[];
  hepatologyDirectives: string[];
}

export class VaricealHemorrhagePortalService {
  public static evaluateVariceal(input: VaricealHemorrhageInput): VaricealHemorrhageResult {
    const directives: string[] = [];

    // 1. Child-Pugh Score (5-15)
    let cp = 0;
    if (input.bilirubinMgDl < 2.0) cp += 1;
    else if (input.bilirubinMgDl <= 3.0) cp += 2;
    else cp += 3;

    if (input.albuminGDl > 3.5) cp += 1;
    else if (input.albuminGDl >= 2.8) cp += 2;
    else cp += 3;

    if (input.inr < 1.7) cp += 1;
    else if (input.inr <= 2.2) cp += 2;
    else cp += 3;

    if (input.ascitesSeverity === 'NONE') cp += 1;
    else if (input.ascitesSeverity === 'MILD_MODERATE') cp += 2;
    else cp += 3;

    if (input.encephalopathyGrade === 'NONE') cp += 1;
    else if (input.encephalopathyGrade === 'GRADE_1_2') cp += 2;
    else cp += 3;

    const childPughClass: VaricealHemorrhageResult['childPughClass'] =
      cp <= 6 ? 'Class A' : cp <= 9 ? 'Class B' : 'Class C';

    // 2. Restrictive Transfusion Guardrail (Baveno VII: target Hb 7-8 g/dL)
    const overtransfusionHazardAlert = input.targetHbOrderedGDl > 8.0 || input.hemoglobinGDl > 9.0;
    if (overtransfusionHazardAlert) {
      directives.push(
        `PORTAL HYPERTENSION OVER-TRANSFUSION HAZARD (Target Hb ${input.targetHbOrderedGDl} g/dL > 8.0 g/dL): Transfusing above 8 g/dL acutely elevates Hepatic Venous Pressure Gradient (HVPG) and precipitates catastrophic variceal rebleeding. Enforce strict restrictive threshold (transfuse only if Hb < 7.0 g/dL, target 7-8 g/dL).`
      );
    }

    // 3. Pre-emptive TIPS Criteria (Baveno VII: Child-Pugh C 10-13 OR Child-Pugh B > 7 with active bleeding at EGD)
    const preemptiveTipsIndicated =
      (childPughClass === 'Class C' && cp <= 13) ||
      (childPughClass === 'Class B' && cp >= 8 && input.activeBleedingOnEndoscopy);

    if (preemptiveTipsIndicated) {
      directives.push(
        `PRE-EMPTIVE TIPS INDICATED (Child-Pugh ${childPughClass}, Score ${cp}): High-risk portal hypertension. Coordinate Interventional Radiology for early covered-stent TIPS within 72 hours (ideally < 24h) to reduce 1-year mortality.`
      );
    }

    // 4. Rescue Balloon Tamponade / Danis Stent
    const rescueTamponadeIndicated = input.refractoryToEndoscopicBanding;
    if (rescueTamponadeIndicated) {
      directives.push(
        'REFRACTORY VARICEAL HEMORRHAGE: Secure airway via endotracheal intubation FIRST, then deploy Self-Expanding Metal Esophageal Stent (SX-ELLA Danis) or Sengstaken-Blakemore / Minnesota balloon tamponade (max 24h) as emergent bridge to salvage TIPS.'
      );
    }

    // 5. Mandatory Baveno VII Acute Bundle
    const portalBundleChecklist = [
      'Splanchnic Vasoconstrictor STAT: Octreotide 50 mcg IV bolus + 50 mcg/h infusion (or Terlipressin 2 mg IV q4h) for 2-5 days.',
      'Prophylactic Antibiotic STAT: Ceftriaxone 1 g IV daily for 7 days (reduces SBP, rebleeding & mortality).',
      'Prokinetic Pre-EGD: Erythromycin 250 mg IV 30-120 min prior to urgent endoscopy (< 12 hours).',
      'Hold non-selective beta-blockers (NSBB) and avoid FFP/rFVIIa for INR correction (does not reduce variceal bleeding and expands portal volume).'
    ];

    return {
      patientId: input.patientId,
      childPughScore: cp,
      childPughClass,
      overtransfusionHazardAlert,
      preemptiveTipsIndicated,
      rescueTamponadeIndicated,
      portalBundleChecklist,
      hepatologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: VaricealHemorrhageInput): Promise<VaricealHemorrhageResult> {
    const result = this.evaluateVariceal(input);

    const res = await query(
      `INSERT INTO variceal_hemorrhage_logs (
        patient_id, child_pugh_score, child_pugh_class,
        overtransfusion_hazard_alert, preemptive_tips_indicated,
        rescue_tamponade_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.childPughScore,
        result.childPughClass,
        result.overtransfusionHazardAlert,
        result.preemptiveTipsIndicated,
        result.rescueTamponadeIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
