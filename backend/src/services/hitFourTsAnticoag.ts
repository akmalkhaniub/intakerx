import { query } from '../db';

export interface HitFourTsAnticoagInput {
  patientId: number;
  thrombocytopeniaPts: 0 | 1 | 2; // 2: >50% fall & nadir >=20k
  timingPts: 0 | 1 | 2; // 2: clear onset day 5-10 (or <=1 day if prior heparin <=30d)
  thrombosisPts: 0 | 1 | 2; // 2: new thrombosis, skin necrosis, acute systemic reaction
  otherCausesPts: 0 | 1 | 2; // 2: none apparent
  currentPlateletsK: number; // x10^3 /uL
  creatinineClearanceMlMin: number;
  severeHepaticFailure: boolean;
  warfarinOrderedOrActive: boolean;
  plateletTransfusionOrdered: boolean;
  activeLifeThreateningBleed: boolean;
}

export interface HitFourTsAnticoagResult {
  id?: number;
  patientId: number;
  fourTsScore: number;
  hitProbabilityTier: 'LOW (0-3)' | 'INTERMEDIATE (4-5)' | 'HIGH (6-8)';
  stopAllHeparinAndFlushes: boolean;
  recommendedAnticoagulant: string;
  warfarinGangreneBlock: boolean;
  plateletTransfusionBlock: boolean;
  hitDirectives: string[];
}

export class HitFourTsAnticoagService {
  public static evaluateHit(input: HitFourTsAnticoagInput): HitFourTsAnticoagResult {
    const directives: string[] = [];

    const fourTsScore =
      input.thrombocytopeniaPts +
      input.timingPts +
      input.thrombosisPts +
      input.otherCausesPts;

    let hitProbabilityTier: HitFourTsAnticoagResult['hitProbabilityTier'] = 'LOW (0-3)';
    if (fourTsScore >= 6) {
      hitProbabilityTier = 'HIGH (6-8)';
    } else if (fourTsScore >= 4) {
      hitProbabilityTier = 'INTERMEDIATE (4-5)';
    }

    const stopAllHeparinAndFlushes = fourTsScore >= 4;

    let recommendedAnticoagulant = 'Continue standard care — HIT unlikely (<5% probability); do NOT send PF4 antibody assay.';
    if (stopAllHeparinAndFlushes) {
      if (input.creatinineClearanceMlMin < 30 && !input.severeHepaticFailure) {
        recommendedAnticoagulant = 'Argatroban IV continuous infusion (hepatic clearance — preferred in renal impairment CrCl < 30 mL/min)';
      } else if (input.severeHepaticFailure && input.creatinineClearanceMlMin >= 30) {
        recommendedAnticoagulant = 'Bivalirudin IV or Fondaparinux SC (preferred over Argatroban in severe hepatic failure)';
      } else {
        recommendedAnticoagulant = 'Argatroban IV or Bivalirudin IV (or Fondaparinux / DOAC if clinically stable without impending procedures)';
      }

      directives.push(
        `4Ts SCORE ${fourTsScore}/8 (${hitProbabilityTier}): IMMEDIATELY STOP ALL HEPARIN (UFH, LMWH, heparin flushes, heparin-coated catheters), send PF4-heparin ELISA (+ SRA if positive), and start therapeutic non-heparin anticoagulation: ${recommendedAnticoagulant}.`
      );
    } else {
      directives.push(recommendedAnticoagulant);
    }

    const warfarinGangreneBlock =
      stopAllHeparinAndFlushes && input.warfarinOrderedOrActive && input.currentPlateletsK < 150;
    if (warfarinGangreneBlock) {
      directives.push(
        `VENOUS LIMB GANGRENE BLOCK: HOLD/REVERSE WARFARIN IMMEDIATELY (Platelets ${input.currentPlateletsK}k < 150k)! Starting Warfarin during acute HIT depletes Protein C rapidly and triggers catastrophic venous limb gangrene — administer Vitamin K if already given and wait until platelets recover >= 150,000/µL with >= 5 days non-heparin overlap.`
      );
    }

    const plateletTransfusionBlock =
      stopAllHeparinAndFlushes && input.plateletTransfusionOrdered && !input.activeLifeThreateningBleed;
    if (plateletTransfusionBlock) {
      directives.push(
        'PROPHYLACTIC PLATELET TRANSFUSION BLOCK: CANCEL PLATELET TRANSFUSION! In suspected/confirmed HIT without active life-threatening hemorrhage, exogenous platelets fuel arterial/venous thrombosis.'
      );
    }

    return {
      patientId: input.patientId,
      fourTsScore,
      hitProbabilityTier,
      stopAllHeparinAndFlushes,
      recommendedAnticoagulant,
      warfarinGangreneBlock,
      plateletTransfusionBlock,
      hitDirectives: directives
    };
  }

  public static async recordEvaluation(input: HitFourTsAnticoagInput): Promise<HitFourTsAnticoagResult> {
    const result = this.evaluateHit(input);

    const res = await query(
      `INSERT INTO hit_four_ts_logs (
        patient_id, four_ts_score, hit_probability_tier,
        recommended_anticoagulant, warfarin_gangrene_block, platelet_transfusion_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.fourTsScore,
        result.hitProbabilityTier,
        result.recommendedAnticoagulant,
        result.warfarinGangreneBlock,
        result.plateletTransfusionBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
