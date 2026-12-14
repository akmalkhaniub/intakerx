import { query } from '../db';

export interface AngleClosureGlaucomaIopInput {
  patientId: number;
  iopMmHg: number; // > 21 elevated; > 40 acute angle closure crisis
  patientWeightKg: number;
  midDilatedFixedPupilAndCornealEdema: boolean;
  severeOcularPainWithNauseaVomiting: boolean;
  sulfaAnaphylaxisOrSickleCell: boolean;
  mydriaticDropsOrdered: boolean; // tropicamide, phenylephrine, atropine, cyclopentolate
  pilocarpineOrderedNow: boolean;
}

export interface AngleClosureGlaucomaIopResult {
  id?: number;
  patientId: number;
  acuteAngleClosureCrisis: boolean;
  emergentLpiMandated: boolean;
  mannitolOsmoticIndicated: boolean;
  mannitolDoseGrams: number; // 1.5 g/kg IV over 30-60 min when IOP >= 50
  acetazolamideContraindicated: boolean;
  mydriaticContraindicationBlock: boolean;
  pilocarpineIschemicDelayAlert: boolean;
  glaucomaDirectives: string[];
}

export class AngleClosureGlaucomaIopService {
  public static evaluateAngleClosure(input: AngleClosureGlaucomaIopInput): AngleClosureGlaucomaIopResult {
    const directives: string[] = [];

    const acuteAngleClosureCrisis =
      input.iopMmHg >= 30 &&
      (input.midDilatedFixedPupilAndCornealEdema || input.severeOcularPainWithNauseaVomiting);

    const emergentLpiMandated = acuteAngleClosureCrisis || input.iopMmHg >= 40;
    const mannitolOsmoticIndicated = input.iopMmHg >= 50;
    const mannitolDoseGrams = mannitolOsmoticIndicated
      ? Math.round(1.5 * input.patientWeightKg)
      : 0;

    const acetazolamideContraindicated = input.sulfaAnaphylaxisOrSickleCell;
    const mydriaticContraindicationBlock = input.mydriaticDropsOrdered;
    const pilocarpineIschemicDelayAlert = input.pilocarpineOrderedNow && input.iopMmHg > 40;

    if (emergentLpiMandated) {
      directives.push(
        `EMERGENT ACUTE ANGLE-CLOSURE GLAUCOMA CRISIS (IOP ${input.iopMmHg} mmHg): STAT Ophthalmology consult for definitive Laser Peripheral Iridotomy (LPI). Position patient supine and administer topical Timolol 0.5% + Brimonidine 0.2% + Prednisolone acetate 1% + antiemetics/analgesia.`
      );
      if (acetazolamideContraindicated) {
        directives.push(
          'ACETAZOLAMIDE CONTRAINDICATION GUARD: Avoid Acetazolamide (severe sulfa anaphylaxis / sickle cell anterior-chamber sickling risk) — rely on osmotic therapy (IV Mannitol) + topical aqueous suppressants.'
        );
      } else {
        directives.push(
          'AQUEOUS SUPPRESSION: Administer Acetazolamide 500 mg IV (or PO if not vomiting) immediately to halt ciliary body aqueous production.'
        );
      }
    } else {
      directives.push(`IOP ${input.iopMmHg} mmHg without acute angle-closure triad — perform slit-lamp gonioscopy and routine ophthalmology follow-up.`);
    }

    if (mannitolOsmoticIndicated) {
      directives.push(
        `HYPEROSMOTIC VITREOUS DEHYDRATION (IOP ${input.iopMmHg} >= 50 mmHg): Infuse IV Mannitol 20% ${mannitolDoseGrams} g (1.5 g/kg) over 30–60 minutes (monitor CHF/renal status).`
      );
    }

    if (mydriaticContraindicationBlock) {
      directives.push(
        'MYDRIATIC CATASTROPHE BLOCK: STOP TROPICAMIDE / PHENYLEPHRINE / ATROPINE / CYCLOPENTOLATE! Pupillary dilation worsens iridolenticular pupillary block and accelerates permanent optic nerve blindness.'
      );
    }

    if (pilocarpineIschemicDelayAlert) {
      directives.push(
        `PILOCARPINE ISCHEMIC-SPHINCTER GUARD (IOP ${input.iopMmHg} > 40 mmHg): Iris sphincter is ischemic at IOP > 40 mmHg and will NOT respond to miotics — defer Pilocarpine 1–2% until aqueous suppressants/mannitol lower IOP below 40 mmHg.`
      );
    }

    return {
      patientId: input.patientId,
      acuteAngleClosureCrisis,
      emergentLpiMandated,
      mannitolOsmoticIndicated,
      mannitolDoseGrams,
      acetazolamideContraindicated,
      mydriaticContraindicationBlock,
      pilocarpineIschemicDelayAlert,
      glaucomaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: AngleClosureGlaucomaIopInput
  ): Promise<AngleClosureGlaucomaIopResult> {
    const result = this.evaluateAngleClosure(input);

    const res = await query(
      `INSERT INTO angle_closure_glaucoma_logs (
        patient_id, iop_mmhg, emergent_lpi_mandated,
        mydriatic_contraindication_block, mannitol_osmotic_indicated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.iopMmHg,
        result.emergentLpiMandated,
        result.mydriaticContraindicationBlock,
        result.mannitolOsmoticIndicated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
