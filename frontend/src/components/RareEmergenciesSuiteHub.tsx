import React, { useState } from 'react';

// ============================================================================
// PHASE 151: METHEMOGLOBINEMIA-CO-OXIMETRY SUB-HUB
// ============================================================================
export const MethemoglobinemiaHub: React.FC = () => {
  const [methbPercentage, setMetHb] = useState<number>(32);
  const [pulseOxSpo2Pct, setSpo2] = useState<number>(85);
  const [arterialPao2Mmhg, setPao2] = useState<number>(230);
  const [patientWeightKg, setWeight] = useState<number>(75);
  const [offendingAgent, setAgent] = useState<string>('Benzocaine spray');
  const [symptomaticHypoxiaOrIschemia, setSymptomatic] = useState<boolean>(true);
  const [g6pdDeficiencyKnownOrSuspected, setG6pd] = useState<boolean>(false);
  const [activeSerotonergicMedications, setSsri] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/methemoglobinemia/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          methbPercentage,
          pulseOxSpo2Pct,
          arterialPao2Mmhg,
          symptomaticHypoxiaOrIschemia,
          g6pdDeficiencyKnownOrSuspected,
          activeSerotonergicMedications,
          patientWeightKg,
          offendingAgent
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🫐</span> Phase 151: METHEMOGLOBINEMIA-CO-OXIMETRY (Saturation Gap & Methylene Blue Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MetHb (%)</label>
              <input type="number" step="0.5" value={methbPercentage} onChange={e => setMetHb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SpO2 (%)</label>
              <input type="number" value={pulseOxSpo2Pct} onChange={e => setSpo2(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PaO2 (mmHg)</label>
              <input type="number" value={arterialPao2Mmhg} onChange={e => setPao2(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8', marginBottom: '4px' }}>OFFENDING OXIDIZING AGENT</label>
            <input type="text" value={offendingAgent} onChange={e => setAgent(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={symptomaticHypoxiaOrIschemia} onChange={e => setSymptomatic(e.target.checked)} />
              Symptomatic Hypoxia / Cardiac Ischemia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={g6pdDeficiencyKnownOrSuspected} onChange={e => setG6pd(e.target.checked)} />
              G6PD Deficiency Known/Suspected (Blocks Methylene Blue!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeSerotonergicMedications} onChange={e => setSsri(e.target.checked)} />
              Active SSRI / SNRI / MAOI (Serotonin Syndrome Risk!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING CO-OXIMETRY...' : 'EVALUATE MET-HB & METHYLENE BLUE SAFETY'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#3b82f6' }}>Dyshemoglobinemia Protocol</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Methylene Blue:</span>
                <span style={{ fontWeight: 'bold', color: result.g6pdBlockActive ? '#ef4444' : '#38bdf8' }}>
                  {result.g6pdBlockActive ? 'BLOCKED (G6PD)' : result.methyleneBlueIndicated ? `${result.methyleneBlueDoseMg} mg IV` : 'NOT INDICATED'}
                </span>
              </div>
              {result.toxicologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#bfdbfe', fontSize: '11px' }}>🫐 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter co-oximetry MetHb % and arterial gases to verify antidote safety.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 152: ADRENAL-CRISIS-CORTISOL-RESCUE SUB-HUB
// ============================================================================
export const AdrenalCrisisHub: React.FC = () => {
  const [systolicBpMmhg, setSbp] = useState<number>(74);
  const [serumSodiumMeqL, setNa] = useState<number>(118);
  const [serumPotassiumMeqL, setK] = useState<number>(5.9);
  const [bloodGlucoseMgDl, setGluc] = useState<number>(58);
  const [vasopressorRefractoryShock, setShock] = useState<boolean>(true);
  const [chronicSteroidUseOrAddisons, setSteroids] = useState<boolean>(true);
  const [waitingForCosyntropinStimTest, setStimWait] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/adrenal-crisis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          systolicBpMmhg,
          vasopressorRefractoryShock,
          serumSodiumMeqL,
          serumPotassiumMeqL,
          bloodGlucoseMgDl,
          chronicSteroidUseOrAddisons,
          waitingForCosyntropinStimTest
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>⚡</span> Phase 152: ADRENAL-CRISIS-CORTISOL-RESCUE (No-Stim-Delay & ODS Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP (mmHg)</label>
              <input type="number" value={systolicBpMmhg} onChange={e => setSbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>Na (mEq/L)</label>
              <input type="number" value={serumSodiumMeqL} onChange={e => setNa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>K+ (mEq/L)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setK(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GLUCOSE</label>
              <input type="number" value={bloodGlucoseMgDl} onChange={e => setGluc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={vasopressorRefractoryShock} onChange={e => setShock(e.target.checked)} />
              Vasopressor-Refractory Shock
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={chronicSteroidUseOrAddisons} onChange={e => setSteroids(e.target.checked)} />
              Chronic Steroid Use / Addison Disease
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={waitingForCosyntropinStimTest} onChange={e => setStimWait(e.target.checked)} />
              Holding Steroids Pending Cosyntropin Stim Test (Hazard!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING ADRENAL CRISIS...' : 'ACTIVATE STAT HYDROCORTISONE RESCUE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>Adrenal Crisis Guidance</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Likelihood:</span>
                <span style={{ fontWeight: 'bold', color: '#ef4444' }}>{result.adrenalCrisisLikelihood}</span>
              </div>
              {result.endocrineDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fde68a', fontSize: '11px' }}>⚡ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter shock vitals and electrolytes to evaluate acute adrenal crisis.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 153: ACUTE-MESENTERIC-ISCHEMIA-CTA SUB-HUB
// ============================================================================
export const AcuteMesentericIschemiaHub: React.FC = () => {
  const [suspectedEtiology, setEtiology] = useState<'ARTERIAL_EMBOLISM_SMA' | 'ARTERIAL_THROMBOSIS' | 'MESENTERIC_VENOUS_THROMBOSIS' | 'NON_OCCLUSIVE_NOMI'>('ARTERIAL_EMBOLISM_SMA');
  const [serumLactateMmolL, setLactate] = useState<number>(1.5);
  const [painOutOfProportionToExam, setPain] = useState<boolean>(true);
  const [peritonitisOrPneumatosisOrPortalGas, setPeritonitis] = useState<boolean>(false);
  const [atrialFibrillationPresent, setAfib] = useState<boolean>(true);
  const [onHighDoseAlphaVasopressors, setVasopressors] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/mesenteric-ischemia/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          suspectedEtiology,
          painOutOfProportionToExam,
          peritonitisOrPneumatosisOrPortalGas,
          serumLactateMmolL,
          atrialFibrillationPresent,
          onHighDoseAlphaVasopressors
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#f43f5e', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🩸</span> Phase 153: ACUTE-MESENTERIC-ISCHEMIA-CTA (Normal-Lactate Trap & Revascularization)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ETIOLOGY</label>
              <select value={suspectedEtiology} onChange={e => setEtiology(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="ARTERIAL_EMBOLISM_SMA">Arterial Embolism (SMA / AFib)</option>
                <option value="ARTERIAL_THROMBOSIS">Arterial Thrombosis (Atherosclerotic)</option>
                <option value="MESENTERIC_VENOUS_THROMBOSIS">Mesenteric Venous Thrombosis (MVT)</option>
                <option value="NON_OCCLUSIVE_NOMI">Non-Occlusive Mesenteric Ischemia (NOMI)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>LACTATE (mmol/L)</label>
              <input type="number" step="0.1" value={serumLactateMmolL} onChange={e => setLactate(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={painOutOfProportionToExam} onChange={e => setPain(e.target.checked)} />
              Severe Abdominal Pain Out of Proportion to Exam
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={peritonitisOrPneumatosisOrPortalGas} onChange={e => setPeritonitis(e.target.checked)} />
              Peritonitis / Pneumatosis Intestinalis / Portal Venous Gas
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={atrialFibrillationPresent} onChange={e => setAfib(e.target.checked)} />
              Atrial Fibrillation Present
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={onHighDoseAlphaVasopressors} onChange={e => setVasopressors(e.target.checked)} />
              On High-Dose Alpha Vasopressors (NOMI Risk)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#e11d48', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING AMI...' : 'ROUTE REVASCULARIZATION vs LAPAROTOMY'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f43f5e' }}>Vascular & Surgical Strategy</h4>
          {result ? (
            <div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#fda4af', fontWeight: 'bold', fontSize: '11px' }}>
                ⚡ {result.revascularizationPlan}
              </div>
              {result.vascularSurgeryDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fecdd3', fontSize: '11px' }}>🩸 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter AMI presentation and lactate to prevent diagnostic delay.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 154: HYPERCALCEMIC-CRISIS-CALCITONIN SUB-HUB
// ============================================================================
export const HypercalcemicCrisisHub: React.FC = () => {
  const [measuredCalciumMgDl, setCa] = useState<number>(14.6);
  const [serumAlbuminGDl, setAlb] = useState<number>(2.5);
  const [creatinineClearanceMlMin, setCrCl] = useState<number>(24);
  const [encephalopathyOrShortQtc, setEnceph] = useState<boolean>(true);
  const [volumeOverloadOrHeartFailure, setOverload] = useState<boolean>(false);
  const [loopDiureticOrderedWithoutOverload, setLoop] = useState<boolean>(true);
  const [granulomatousOrLymphomaEtiology, setLymphoma] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hypercalcemic-crisis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          measuredCalciumMgDl,
          serumAlbuminGDl,
          creatinineClearanceMlMin,
          encephalopathyOrShortQtc,
          volumeOverloadOrHeartFailure,
          loopDiureticOrderedWithoutOverload,
          granulomatousOrLymphomaEtiology
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#a855f7', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🦴</span> Phase 154: HYPERCALCEMIC-CRISIS-CALCITONIN (3-Tier Ladder & Renal Denosumab)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MEASURED Ca</label>
              <input type="number" step="0.1" value={measuredCalciumMgDl} onChange={e => setCa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ALBUMIN (g/dL)</label>
              <input type="number" step="0.1" value={serumAlbuminGDl} onChange={e => setAlb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CrCl (mL/min)</label>
              <input type="number" value={creatinineClearanceMlMin} onChange={e => setCrCl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={encephalopathyOrShortQtc} onChange={e => setEnceph(e.target.checked)} />
              Encephalopathy / Shortened QTc / Pancreatitis
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={volumeOverloadOrHeartFailure} onChange={e => setOverload(e.target.checked)} />
              Volume Overload / Overt Heart Failure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={loopDiureticOrderedWithoutOverload} onChange={e => setLoop(e.target.checked)} />
              Loop Diuretic Ordered Without Volume Overload
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={granulomatousOrLymphomaEtiology} onChange={e => setLymphoma(e.target.checked)} />
              Lymphoma / Granulomatous (Calcitriol-Mediated)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING CORRECTED Ca...' : 'COMPUTE CORRECTED Ca & 3-TIER RESCUE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>Hypercalcemic Crisis Plan</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Corrected Calcium:</span>
                <span style={{ fontWeight: 'bold', color: result.correctedCalciumMgDl >= 14 ? '#ef4444' : '#fbbf24' }}>
                  {result.correctedCalciumMgDl} mg/dL ({result.crisisSeverityTier})
                </span>
              </div>
              {result.metabolicDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>🦴 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter calcium, albumin, and CrCl to route Calcitonin vs Denosumab vs Zoledronic Acid.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 155: PEDIATRIC-UPPER-AIRWAY-WESTLEY SUB-HUB
// ============================================================================
export const PediatricUpperAirwayHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(15);
  const [stridorScore, setStridor] = useState<0 | 1 | 2>(2);
  const [retractionsScore, setRetract] = useState<0 | 1 | 2 | 3>(2);
  const [airEntryScore, setAir] = useState<0 | 1 | 2>(1);
  const [cyanosisScore, setCyan] = useState<0 | 4 | 5>(0);
  const [consciousnessScore, setLoc] = useState<0 | 5>(0);
  const [droolingTripodToxicAppearance, setEpiglottitis] = useState<boolean>(false);
  const [muffledHotPotatoVoice, setMuffled] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/pediatric-upper-airway/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          stridorScore,
          retractionsScore,
          airEntryScore,
          cyanosisScore,
          consciousnessScore,
          droolingTripodToxicAppearance,
          muffledHotPotatoVoice
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧒</span> Phase 155: PEDIATRIC-UPPER-AIRWAY-WESTLEY (Westley Croup vs Epiglottitis Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>STRIDOR (0/1/2)</label>
              <select value={stridorScore} onChange={e => setStridor(Number(e.target.value) as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={0}>None (0)</option>
                <option value={1}>With Agitation (+1)</option>
                <option value={2}>At Rest (+2)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>RETRACTIONS</label>
              <select value={retractionsScore} onChange={e => setRetract(Number(e.target.value) as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={0}>None (0)</option>
                <option value={1}>Mild (+1)</option>
                <option value={2}>Moderate (+2)</option>
                <option value={3}>Severe (+3)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AIR ENTRY</label>
              <select value={airEntryScore} onChange={e => setAir(Number(e.target.value) as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={0}>Normal (0)</option>
                <option value={1}>Decreased (+1)</option>
                <option value={2}>Markedly Decr (+2)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CYANOSIS</label>
              <select value={cyanosisScore} onChange={e => setCyan(Number(e.target.value) as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={0}>None (0)</option>
                <option value={4}>With Agitation (+4)</option>
                <option value={5}>At Rest (+5)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CONSCIOUSNESS</label>
              <select value={consciousnessScore} onChange={e => setLoc(Number(e.target.value) as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={0}>Normal (0)</option>
                <option value={5}>Disoriented (+5)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={droolingTripodToxicAppearance} onChange={e => setEpiglottitis(e.target.checked)} />
              Drooling / Tripod Position / Toxic Appearance (Epiglottitis!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={muffledHotPotatoVoice} onChange={e => setMuffled(e.target.checked)} />
              Muffled / Hot-Potato Voice
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING WESTLEY...' : 'EVALUATE WESTLEY CROUP vs EPIGLOTTITIS'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Pediatric Airway Strategy</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Westley Score / Dex:</span>
                <span style={{ fontWeight: 'bold', color: result.epiglottitisSuspected ? '#ef4444' : '#38bdf8' }}>
                  {result.westleyCroupScore}/17 | Dex {result.dexamethasoneDoseMg} mg
                </span>
              </div>
              {result.pediatricAirwayDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: result.epiglottitisSuspected ? '#fca5a5' : '#a7f3d0', fontSize: '11px' }}>🧒 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Score Westley Croup parameters and epiglottitis red flags.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 16 MASTER HUB
// ============================================================================
export const RareEmergenciesSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p151' | 'p152' | 'p153' | 'p154' | 'p155'>('p151');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🫐</span> Suite 16: Rare Critical Emergencies — MetHb, Adrenal Crisis, AMI, Hypercalcemia & Pediatric Airway
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          Co-Oximetry MetHb & G6PD/MAO-A Guard, Adrenal Crisis Hydrocortisone & ODS Guard, Acute Mesenteric Ischemia CTA, 3-Tier Hypercalcemic Crisis, and Westley Croup vs Epiglottitis (Phases 151–155).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p151', label: '🫐 Phase 151: MET-HB-COOX', color: '#3b82f6' },
          { id: 'p152', label: '⚡ Phase 152: ADRENAL-CRISIS', color: '#f59e0b' },
          { id: 'p153', label: '🩸 Phase 153: MESENTERIC-AMI', color: '#f43f5e' },
          { id: 'p154', label: '🦴 Phase 154: HYPERCALCEMIA', color: '#a855f7' },
          { id: 'p155', label: '🧒 Phase 155: PEDS-WESTLEY', color: '#10b981' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 16px',
              backgroundColor: activeTab === tab.id ? '#1e293b' : '#0f172a',
              color: activeTab === tab.id ? tab.color : '#94a3b8',
              border: activeTab === tab.id ? `2px solid ${tab.color}` : '1px solid #334155',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: '13px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div>
        {activeTab === 'p151' && <MethemoglobinemiaHub />}
        {activeTab === 'p152' && <AdrenalCrisisHub />}
        {activeTab === 'p153' && <AcuteMesentericIschemiaHub />}
        {activeTab === 'p154' && <HypercalcemicCrisisHub />}
        {activeTab === 'p155' && <PediatricUpperAirwayHub />}
      </div>
    </div>
  );
};

export default RareEmergenciesSuiteHub;
