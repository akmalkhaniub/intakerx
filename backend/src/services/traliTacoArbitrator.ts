import { query } from '../db';

export interface TraliTacoArbitratorInput {
  patientId: number;
  hoursSinceTransfusion: number; // <= 6h acute reaction window
  pao2Fio2Ratio: number; // <= 300 acute hypoxemia
  bilateralInfiltratesPresent: boolean;
  hypertensionHighJvpOrHighBnp: boolean; // TACO markers
  hypotensionFeverOrTransientLeukopenia: boolean; // TRALI markers
  aggressiveFurosemideDiureticOrdered: boolean;
}

export interface TraliTacoArbitratorResult {
  id?: number;
  patientId: number;
  likelySyndrome: 'TRALI_NONCARDIOGENIC' | 'TACO_VOLUME_OVERLOAD' | 'MIXED_OR_UNDETERMINED';
  stopTransfusionAndBloodBankMandated: boolean;
  traliDiureticShockBlock: boolean;
  tacoDiureticNivIndicated: boolean;
  transfusionDirectives: string[];
}

export class TraliTacoArbitratorService {
  public static evaluateTransfusionLung(input: TraliTacoArbitratorInput): TraliTacoArbitratorResult {
    const directives: string[] = [];

    const acuteHypoxemia =
      input.hoursSinceTransfusion <= 6 && input.pao2Fio2Ratio <= 300 && input.bilateralInfiltratesPresent;

    let likelySyndrome: TraliTacoArbitratorResult['likelySyndrome'] = 'MIXED_OR_UNDETERMINED';
    if (input.hypotensionFeverOrTransientLeukopenia && !input.hypertensionHighJvpOrHighBnp) {
      likelySyndrome = 'TRALI_NONCARDIOGENIC';
    } else if (input.hypertensionHighJvpOrHighBnp && !input.hypotensionFeverOrTransientLeukopenia) {
      likelySyndrome = 'TACO_VOLUME_OVERLOAD';
    }

    const stopTransfusionAndBloodBankMandated = acuteHypoxemia;
    const traliDiureticShockBlock =
      likelySyndrome === 'TRALI_NONCARDIOGENIC' && input.aggressiveFurosemideDiureticOrdered;
    const tacoDiureticNivIndicated = likelySyndrome === 'TACO_VOLUME_OVERLOAD' && acuteHypoxemia;

    if (stopTransfusionAndBloodBankMandated) {
      directives.push(
        `ACUTE TRANSFUSION PULMONARY REACTION (${likelySyndrome}, P/F ${input.pao2Fio2Ratio} within ${input.hoursSinceTransfusion}h): STOP TRANSFUSION IMMEDIATELY, maintain IV line with normal saline, notify Blood Bank STAT to quarantine donor unit (anti-HLA/HNA workup), and provide lung-protective O2/ventilation.`
      );
    } else {
      directives.push(
        'Does not meet 6-hour acute transfusion lung injury criteria; evaluate sepsis, PE, or delayed hemolytic reaction.'
      );
    }

    if (traliDiureticShockBlock) {
      directives.push(
        'TRALI DIURETIC-SHOCK BLOCK: CANCEL AGGRESSIVE IV FUROSEMIDE! TRALI is immune-mediated non-cardiogenic capillary leak (often hypotensive/exudative) — aggressive diuresis precipitates severe distributive shock and acute kidney injury.'
      );
    }

    if (tacoDiureticNivIndicated) {
      directives.push(
        'TACO VOLUME-OVERLOAD PROTOCOL: Sit patient upright, administer IV Furosemide 20–40 mg + NIV/CPAP as needed, and slow all future blood transfusions (1 unit over 3–4 hours with pre-transfusion diuretic).'
      );
    }

    return {
      patientId: input.patientId,
      likelySyndrome,
      stopTransfusionAndBloodBankMandated,
      traliDiureticShockBlock,
      tacoDiureticNivIndicated,
      transfusionDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: TraliTacoArbitratorInput
  ): Promise<TraliTacoArbitratorResult> {
    const result = this.evaluateTransfusionLung(input);

    const res = await query(
      `INSERT INTO trali_taco_logs (
        patient_id, likely_syndrome, stop_transfusion_mandated,
        trali_diuretic_shock_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.likelySyndrome,
        result.stopTransfusionAndBloodBankMandated,
        result.traliDiureticShockBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
