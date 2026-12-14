import { query } from '../db';

export interface BotulismAntitoxinGuardInput {
  patientId: number;
  patientAgeMonths: number; // < 12 months => Infant Botulism (BabyBIG)
  symmetricDescendingBulbarPalsy: boolean; // Diplopia, Dysarthria, Dysphonia, Dysphagia
  afebrileWithIntactSensorium: boolean;
  forcedVitalCapacityMlKg: number; // < 15-20 mL/kg => impending respiratory failure
  negativeInspiratoryForceCmH2o: number; // e.g. -22 (weaker than -30 => danger)
  aminoglycosideOrMagnesiumOrdered: boolean; // Gentamicin, Tobramycin, Amikacin, MgSO4
  systemicAntibioticsOrderedInInfant: boolean; // Gut lysis releases toxin bolus in infants
}

export interface BotulismAntitoxinGuardResult {
  id?: number;
  patientId: number;
  isInfantCase: boolean;
  antitoxinStatMandated: boolean;
  antitoxinRegimen: string;
  airwayIntubationAlert: boolean;
  aminoglycosideNmbBlock: boolean;
  infantAntibioticLysisWarning: boolean;
  botulismDirectives: string[];
}

export class BotulismAntitoxinGuardService {
  public static evaluateBotulism(input: BotulismAntitoxinGuardInput): BotulismAntitoxinGuardResult {
    const directives: string[] = [];

    const isInfantCase = input.patientAgeMonths < 12;
    const antitoxinStatMandated = input.symmetricDescendingBulbarPalsy && input.afebrileWithIntactSensorium;

    const antitoxinRegimen = isInfantCase
      ? 'BabyBIG (Human Botulism Immune Globulin IV) 50 mg/kg single IV infusion via California Infant Botulism Treatment & Prevention Program'
      : 'CDC Equine Heptavalent Botulinum Antitoxin (BAT, serotypes A–G) STAT IV infusion via CDC Emergency Operations Center';

    const airwayIntubationAlert =
      input.forcedVitalCapacityMlKg < 20 || input.negativeInspiratoryForceCmH2o > -30;

    const aminoglycosideNmbBlock = input.aminoglycosideOrMagnesiumOrdered;
    const infantAntibioticLysisWarning = isInfantCase && input.systemicAntibioticsOrderedInInfant;

    if (antitoxinStatMandated) {
      directives.push(
        `STAT EMPIRIC ANTITOXIN MANDATED — DO NOT WAIT FOR LAB CONFIRMATION: ${antitoxinRegimen}. Antitoxin only neutralizes circulating free toxin and CANNOT reverse already-bound SNARE-cleaved nerve terminals.`
      );
      directives.push(
        'DIAGNOSTIC SPECIMEN DIRECTIVE: Collect serum and stool/wound specimens BEFORE antitoxin infusion for CDC bioassay, but never delay administration.'
      );
    } else {
      directives.push(
        'Classic afebrile symmetric descending bulbar palsy criteria not fully met; evaluate Miller-Fisher GBS, myasthenia gravis, and brainstem stroke while trending serial FVC/NIF.'
      );
    }

    if (airwayIntubationAlert) {
      directives.push(
        `IMPENDING DIAPHRAGMATIC RESPIRATORY FAILURE (FVC ${input.forcedVitalCapacityMlKg} mL/kg < 20 or NIF ${input.negativeInspiratoryForceCmH2o} cmH2O weaker than -30): Prepare for EARLY ELECTIVE INTUBATION and ICU mechanical ventilation before hypercapnic arrest.`
      );
    }

    if (aminoglycosideNmbBlock) {
      directives.push(
        'PRESYNAPTIC NEUROMUSCULAR BLOCKADE HAZARD: STOP AMINOGLYCOSIDES (Gentamicin/Tobramycin/Amikacin) & IV MAGNESIUM! They further impair presynaptic acetylcholine release and precipitate acute respiratory arrest.'
      );
    }

    if (infantAntibioticLysisWarning) {
      directives.push(
        'INFANT BOTULISM ANTIBIOTIC LYSIS WARNING: Avoid systemic antibiotics targeting Clostridium botulinum in infants — bacterial cell lysis releases a massive intraluminal toxin bolus that worsens paralysis.'
      );
    }

    return {
      patientId: input.patientId,
      isInfantCase,
      antitoxinStatMandated,
      antitoxinRegimen,
      airwayIntubationAlert,
      aminoglycosideNmbBlock,
      infantAntibioticLysisWarning,
      botulismDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: BotulismAntitoxinGuardInput
  ): Promise<BotulismAntitoxinGuardResult> {
    const result = this.evaluateBotulism(input);

    const res = await query(
      `INSERT INTO botulism_antitoxin_logs (
        patient_id, antitoxin_regimen, antitoxin_stat_mandated,
        airway_intubation_alert, aminoglycoside_nmb_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.antitoxinRegimen,
        result.antitoxinStatMandated,
        result.airwayIntubationAlert,
        result.aminoglycosideNmbBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
