import { query } from '../db';

export interface SigmoidVolvulusGuardInput {
  patientId: number;
  coffeeBeanSignOrCtWhirlSign: boolean;
  peritonitisOrFreeAirOrPneumatosisOrShock: boolean;
  flexibleSigmoidoscopyDetorsionOrdered: boolean;
  blindRigidRectalTubeOrdered: boolean;
}

export interface SigmoidVolvulusGuardResult {
  id?: number;
  patientId: number;
  statHartmannResectionMandated: boolean;
  endoscopicDetorsionIndicated: boolean;
  endoscopicPerforationBlock: boolean;
  blindRectalTubeBlock: boolean;
  indexAdmissionColectomyDirective: boolean;
  volvulusDirectives: string[];
}

export class SigmoidVolvulusGuardService {
  public static evaluateVolvulus(input: SigmoidVolvulusGuardInput): SigmoidVolvulusGuardResult {
    const directives: string[] = [];

    const statHartmannResectionMandated =
      input.coffeeBeanSignOrCtWhirlSign && input.peritonitisOrFreeAirOrPneumatosisOrShock;
    const endoscopicDetorsionIndicated =
      input.coffeeBeanSignOrCtWhirlSign && !input.peritonitisOrFreeAirOrPneumatosisOrShock;
    const endoscopicPerforationBlock =
      statHartmannResectionMandated && input.flexibleSigmoidoscopyDetorsionOrdered;
    const blindRectalTubeBlock = input.coffeeBeanSignOrCtWhirlSign && input.blindRigidRectalTubeOrdered;
    const indexAdmissionColectomyDirective = endoscopicDetorsionIndicated;

    if (statHartmannResectionMandated) {
      directives.push(
        'STRANGULATED / PERFORATED SIGMOID VOLVULUS EMERGENCY: Activate General Surgery STAT for immediate OR laparotomy and Hartmann\'s sigmoid resection with end colostomy + broad-spectrum IV antibiotics (Piperacillin-Tazobactam / Cefepime + Metronidazole).'
      );
    } else if (endoscopicDetorsionIndicated) {
      directives.push(
        'UNCOMPLICATED SIGMOID VOLVULUS: Perform urgent FLEXIBLE SIGMOIDOSCOPY detorsion with direct mucosal viability inspection and leave a soft decompression rectal tube for 24–48 hours.'
      );
      directives.push(
        'INDEX-ADMISSION ELECTIVE COLECTOMY DIRECTIVE: Consult General Surgery for elective sigmoid colectomy during THIS hospitalization — discharging without resection carries a 60–90% recurrence rate.'
      );
    } else {
      directives.push(
        'No confirmed sigmoid volvulus coffee-bean/whirl sign; obtain CT abdomen/pelvis to differentiate cecal volvulus or Ogilvie pseudo-obstruction.'
      );
    }

    if (endoscopicPerforationBlock) {
      directives.push(
        'NECROTIC BOWEL PERFORATION BLOCK: CANCEL FLEXIBLE SIGMOIDOSCOPY DETORSION! Peritonitis, free air, pneumatosis, or septic shock indicates gangrenous/perforated bowel — endoscopic insufflation causes fatal fecal peritonitis; go directly to OR.'
      );
    }

    if (blindRectalTubeBlock) {
      directives.push(
        'BLIND RECTAL TUBE PERFORATION BLOCK: NEVER INSERT A BLIND RIGID RECTAL TUBE WITHOUT ENDOSCOPIC VISUALIZATION! Blind passage misses ischemic mucosa and frequently perforates the twisted sigmoid colon.'
      );
    }

    return {
      patientId: input.patientId,
      statHartmannResectionMandated,
      endoscopicDetorsionIndicated,
      endoscopicPerforationBlock,
      blindRectalTubeBlock,
      indexAdmissionColectomyDirective,
      volvulusDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: SigmoidVolvulusGuardInput
  ): Promise<SigmoidVolvulusGuardResult> {
    const result = this.evaluateVolvulus(input);

    const res = await query(
      `INSERT INTO sigmoid_volvulus_logs (
        patient_id, stat_hartmann_resection_mandated, endoscopic_perforation_block,
        blind_rectal_tube_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.statHartmannResectionMandated,
        result.endoscopicPerforationBlock,
        result.blindRectalTubeBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
