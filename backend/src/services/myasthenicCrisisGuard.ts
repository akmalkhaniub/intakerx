import { query } from '../db';

export interface MyasthenicCrisisInput {
  patientId: number;
  vitalCapacityMlKg: number; // < 20 triggers intubation
  nifCmH2O: number; // negative number e.g. -24; weaker than -30 (i.e. > -30) triggers intubation
  mepCmH2O: number; // < 40 triggers intubation
  bulbarWeaknessOrDysphagia: boolean;
  muscarinicToxicitySludge: boolean; // bronchorrhea, miosis, bradycardia, fasciculations
  activeMedications: string[]; // screen for aminoglycosides, fluoroquinolones, magnesium, beta-blockers
  renalFailureOrHypercoagulable: boolean;
}

export interface MyasthenicCrisisResult {
  id?: number;
  patientId: number;
  crisisType: 'MYASTHENIC_CRISIS' | 'CHOLINERGIC_CRISIS' | 'IMPENDING_NEUROMUSCULAR_WEAKNESS';
  intubation203040Triggered: boolean;
  triggeredParameters: string[];
  offendingMedicationsDetected: string[];
  immunomodulationPlan: string;
  airwayRsiGuardrail: string;
  neurologyDirectives: string[];
}

const OFFENDING_DRUG_PATTERNS: Array<{ pattern: string; label: string }> = [
  { pattern: 'gentamicin', label: 'Gentamicin (Aminoglycoside)' },
  { pattern: 'tobramycin', label: 'Tobramycin (Aminoglycoside)' },
  { pattern: 'amikacin', label: 'Amikacin (Aminoglycoside)' },
  { pattern: 'ciprofloxacin', label: 'Ciprofloxacin (Fluoroquinolone)' },
  { pattern: 'levofloxacin', label: 'Levofloxacin (Fluoroquinolone)' },
  { pattern: 'moxifloxacin', label: 'Moxifloxacin (Fluoroquinolone)' },
  { pattern: 'azithromycin', label: 'Azithromycin (Macrolide)' },
  { pattern: 'magnesium', label: 'IV Magnesium Sulfate' },
  { pattern: 'metoprolol', label: 'Metoprolol (Beta-Blocker)' },
  { pattern: 'propranolol', label: 'Propranolol (Beta-Blocker)' },
  { pattern: 'procainamide', label: 'Procainamide' },
  { pattern: 'polymyxin', label: 'Polymyxin / Colistin' }
];

export class MyasthenicCrisisGuardService {
  public static evaluateCrisis(input: MyasthenicCrisisInput): MyasthenicCrisisResult {
    const directives: string[] = [];
    const triggeredParameters: string[] = [];

    // 1. 20 / 30 / 40 Neuromuscular Intubation Rule
    if (input.vitalCapacityMlKg < 20) triggeredParameters.push(`VC ${input.vitalCapacityMlKg} mL/kg (< 20 mL/kg)`);
    if (input.nifCmH2O > -30) triggeredParameters.push(`NIF ${input.nifCmH2O} cmH2O (weaker than -30 cmH2O)`);
    if (input.mepCmH2O < 40) triggeredParameters.push(`MEP ${input.mepCmH2O} cmH2O (< 40 cmH2O)`);

    const intubation203040Triggered = triggeredParameters.length > 0 || input.bulbarWeaknessOrDysphagia;

    // 2. Arbitrate Myasthenic vs Cholinergic Crisis
    let crisisType: MyasthenicCrisisResult['crisisType'] = 'IMPENDING_NEUROMUSCULAR_WEAKNESS';
    if (input.muscarinicToxicitySludge) {
      crisisType = 'CHOLINERGIC_CRISIS';
      directives.push(
        'CHOLINERGIC CRISIS DETECTED (SLUDGE / Bronchorrhea / Miosis): STOP Pyridostigmine immediately! Administer Atropine 0.5-1 mg IV PRN for bronchorrhea and secure airway early.'
      );
    } else if (intubation203040Triggered) {
      crisisType = 'MYASTHENIC_CRISIS';
      directives.push(
        `MYASTHENIC CRISIS (20/30/40 Rule Triggered: ${triggeredParameters.join(', ') || 'Severe Bulbar Dysfunction'}): Elective early intubation mandatory BEFORE hypercapnic arrest. Hold Pyridostigmine once intubated to prevent copious secretions.`
      );
    } else {
      directives.push('Respiratory mechanics currently above 20/30/40 threshold; trend bedside VC and NIF q2-4h.');
    }

    // 3. Offending Medication Screening
    const offendingMedicationsDetected: string[] = [];
    for (const med of input.activeMedications) {
      const lower = med.toLowerCase();
      for (const rule of OFFENDING_DRUG_PATTERNS) {
        if (lower.includes(rule.pattern)) {
          offendingMedicationsDetected.push(rule.label);
        }
      }
    }

    if (offendingMedicationsDetected.length > 0) {
      directives.push(
        `NEUROMUSCULAR BLOCKADE EXACERBATION ALERT: Immediately discontinue offending medications: ${offendingMedicationsDetected.join(', ')}.`
      );
    }

    // 4. RSI Paralytic Guardrail
    const airwayRsiGuardrail =
      'RSI GUARDRAIL: Prefer induction-only intubation (Propofol/Etomidate + Remifentanil) without paralytics. Avoid standard-dose non-depolarizing blockers (extreme sensitivity — if required, reduce Rocuronium by 50% and keep Sugammadex ready); Succinylcholine shows unpredictable resistance/prolonged Phase II block.';

    // 5. Immunomodulation Selection (PLEX vs IVIG)
    let immunomodulationPlan = 'Monitor & Optimize Oral Pyridostigmine';
    if (crisisType === 'MYASTHENIC_CRISIS') {
      if (input.renalFailureOrHypercoagulable) {
        immunomodulationPlan = 'Therapeutic Plasma Exchange (PLEX: 5 exchanges over 7-10 days) - Preferred over IVIG due to Renal/Thrombotic Risk';
      } else {
        immunomodulationPlan = 'Therapeutic Plasma Exchange (PLEX x5) OR IVIG 2 g/kg divided over 2-5 days';
      }
      directives.push(
        `RAPID IMMUNOMODULATION: ${immunomodulationPlan}. WARNING: Do NOT initiate high-dose corticosteroids alone without concurrent PLEX/IVIG (risk of transient steroid-induced myasthenic dip).`
      );
    }

    return {
      patientId: input.patientId,
      crisisType,
      intubation203040Triggered,
      triggeredParameters,
      offendingMedicationsDetected,
      immunomodulationPlan,
      airwayRsiGuardrail,
      neurologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: MyasthenicCrisisInput): Promise<MyasthenicCrisisResult> {
    const result = this.evaluateCrisis(input);

    const res = await query(
      `INSERT INTO myasthenic_crisis_evals (
        patient_id, crisis_type, intubation_20_30_40_triggered,
        vital_capacity_ml_kg, nif_cmh2o, mep_cmh2o,
        offending_drug_count, immunomodulation_plan, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id`,
      [
        input.patientId,
        result.crisisType,
        result.intubation203040Triggered,
        input.vitalCapacityMlKg,
        input.nifCmH2O,
        input.mepCmH2O,
        result.offendingMedicationsDetected.length,
        result.immunomodulationPlan,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
