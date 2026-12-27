import { query } from '../db';

export interface PeripartumCardiomyopathyInput {
  patientId: number;
  lvefPct: number; // < 45% defines PPCM; <= 35% mandates anticoagulation
  stillPregnantAntepartum: boolean;
  aceiArbArniOrMraOrdered: boolean; // Teratogenic in pregnancy!
  bromocriptineOrdered: boolean; // Mandates anticoagulation to prevent thrombotic MI/stroke
  cardiogenicShockPresent: boolean;
}

export interface PeripartumCardiomyopathyResult {
  id?: number;
  patientId: number;
  ppcmConfirmed: boolean;
  teratogenicGdmtBlock: boolean;
  anticoagulationMandated: boolean;
  mcsShockEscalation: boolean;
  ppcmDirectives: string[];
}

export class PeripartumCardiomyopathyService {
  public static evaluatePpcm(input: PeripartumCardiomyopathyInput): PeripartumCardiomyopathyResult {
    const directives: string[] = [];

    const ppcmConfirmed = input.lvefPct < 45;
    const teratogenicGdmtBlock = input.stillPregnantAntepartum && input.aceiArbArniOrMraOrdered;
    const anticoagulationMandated = (ppcmConfirmed && input.lvefPct <= 35) || input.bromocriptineOrdered;
    const mcsShockEscalation = input.cardiogenicShockPresent || input.lvefPct < 25;

    if (ppcmConfirmed) {
      if (input.stillPregnantAntepartum) {
        directives.push(
          `ANTEPARTUM PERIPARTUM CARDIOMYOPATHY (LVEF ${input.lvefPct}% < 45%): Use pregnancy-safe afterload reduction — Hydralazine + Isosorbide Dinitrate, cautious Loop Diuretics, and Beta-1 selective blocker (Metoprolol). Activate Cardio-Obstetrics team for delivery planning.`
        );
      } else {
        directives.push(
          `POSTPARTUM PPCM (LVEF ${input.lvefPct}% < 45%): Initiate full quadruple GDMT (Enalapril/Captopril if breastfeeding, Beta-blocker, MRA, SGLT2i after lactation review) and consider Bromocriptine (2.5 mg BID × 2w then daily × 6w) per BOARD protocol.`
        );
      }
    } else {
      directives.push(`LVEF ${input.lvefPct}% (>= 45%): Does not meet PPCM systolic dysfunction threshold; evaluate preeclampsia/pulmonary embolism.`);
    }

    if (teratogenicGdmtBlock) {
      directives.push(
        'FETAL TERATOGENICITY BLOCK: STOP ACE INHIBITORS, ARBs, SACUBITRIL-VALSARTAN (ARNI) & SPIRONOLACTONE DURING PREGNANCY! Causes fetal renal dysgenesis, oligohydramnios, skull hypoplasia, and fetal death — switch to Hydralazine + Nitrates.'
      );
    }

    if (anticoagulationMandated) {
      directives.push(
        `THROMBOEMBOLIC ANTICOAGULATION MANDATED (${input.bromocriptineOrdered ? 'Bromocriptine active + ' : ''}LVEF ${input.lvefPct}% <= 35%): Administer LMWH or UFH (avoid Warfarin in 1st/3rd trimester) to prevent catastrophic LV apical thrombus, PE, and arterial embolism.`
      );
    }

    if (mcsShockEscalation) {
      directives.push(
        'CARDIOGENIC SHOCK / MCS ESCALATION: Activate Mechanical Circulatory Support (Impella / VA-ECMO) & Cardiac Transplant standby early; avoid Beta-agonist overstimulation (consider Levosimendan / Milrinone).'
      );
    }

    return {
      patientId: input.patientId,
      ppcmConfirmed,
      teratogenicGdmtBlock,
      anticoagulationMandated,
      mcsShockEscalation,
      ppcmDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: PeripartumCardiomyopathyInput
  ): Promise<PeripartumCardiomyopathyResult> {
    const result = this.evaluatePpcm(input);

    const res = await query(
      `INSERT INTO peripartum_cardiomyopathy_logs (
        patient_id, lvef_pct, teratogenic_gdmt_block,
        anticoagulation_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        input.lvefPct,
        result.teratogenicGdmtBlock,
        result.anticoagulationMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
