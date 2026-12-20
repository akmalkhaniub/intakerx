import React, { useState } from 'react';

// ============================================================================
// PHASE 191: BRUGADA-TORSADES-GUARD SUB-HUB
// ============================================================================
export const BrugadaTorsadesGuardHub: React.FC = () => {
  const [qtcMs, setQtc] = useState<number>(560);
  const [coreTempC, setTemp] = useState<number>(39.2);
  const [type1CovedStV1V2, setBrugada] = useState<boolean>(true);
  const [syncopeOrVfStorm, setVfStorm] = useState<boolean>(true);
  const [polymorphicVtPresent, setTdp] = useState<boolean>(true);
  const [classIcOrSodiumBlockerOrdered, setClassIc] = useState<boolean>(true);
  const [qtProlongingAntiarrhythmicOrdered, setQtDrug] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/brugada-torsades/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          type1CovedStV1V2,
          syncopeOrVfStorm,
          qtcMs,
          polymorphicVtPresent,
          coreTempC,
          classIcOrSodiumBlockerOrdered,
          qtProlongingAntiarrhythmicOrdered
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>⚡</span> Phase 191: BRUGADA-TORSADES-GUARD (Isoproterenol, IV Mg2+ &amp; Class IC Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>QTc INTERVAL (ms)</label>
              <input type="number" value={qtcMs} onChange={e => setQtc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CORE TEMP (°C)</label>
              <input type="number" step="0.1" value={coreTempC} onChange={e => setTemp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={type1CovedStV1V2} onChange={e => setBrugada(e.target.checked)} />
              Type 1 Coved ST Elevation (V1–V2)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={syncopeOrVfStorm} onChange={e => setVfStorm(e.target.checked)} />
              Syncope / Recurrent VF Storm
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={polymorphicVtPresent} onChange={e => setTdp(e.target.checked)} />
              Polymorphic VT (Torsades de Pointes)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={classIcOrSodiumBlockerOrdered} onChange={e => setClassIc(e.target.checked)} />
              Flecainide / Procainamide / Bupivacaine
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={qtProlongingAntiarrhythmicOrdered} onChange={e => setQtDrug(e.target.checked)} />
              Amiodarone / Sotalol / Haloperidol
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Channelopathy...' : 'Run Brugada & Torsades de Pointes Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>IV Mg2+: {result.ivMagnesiumStatMandated ? '2 g STAT' : 'No'}</span>
                <span style={{ color: '#38bdf8' }}>Isoproterenol/Overdrive: {result.isoproterenolOrOverdriveIndicated ? 'YES' : 'No'}</span>
              </div>
              {result.arrhythmiaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enter QTc, Brugada ECG pattern, fever, and antiarrhythmic orders to guard against lethal VF/TdP.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 192: LEUKOSTASIS-HYPERVISCOSITY-GUARD SUB-HUB
// ============================================================================
export const LeukostasisHyperviscosityHub: React.FC = () => {
  const [wbcCountK, setWbc] = useState<number>(165);
  const [hemoglobinGDl, setHgb] = useState<number>(8.2);
  const [cnsOrPulmonaryOrRetinalSymptoms, setSymp] = useState<boolean>(true);
  const [suspectedAplM3, setApl] = useState<boolean>(true);
  const [prbcTransfusionOrdered, setPrbc] = useState<boolean>(true);
  const [leukapheresisOrdered, setApheresis] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/leukostasis-hyperviscosity/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          wbcCountK,
          hemoglobinGDl,
          cnsOrPulmonaryOrRetinalSymptoms,
          suspectedAplM3,
          prbcTransfusionOrdered,
          leukapheresisOrdered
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
        <span>🩸</span> Phase 192: LEUKOSTASIS-HYPERVISCOSITY-GUARD (PRBC &amp; APL Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WBC COUNT (k/µL)</label>
              <input type="number" value={wbcCountK} onChange={e => setWbc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HEMOGLOBIN (g/dL)</label>
              <input type="number" step="0.1" value={hemoglobinGDl} onChange={e => setHgb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={cnsOrPulmonaryOrRetinalSymptoms} onChange={e => setSymp(e.target.checked)} />
              CNS / Hypoxia / Retinal Sludging
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={suspectedAplM3} onChange={e => setApl(e.target.checked)} />
              Suspected APL (M3 / Auer Rods / DIC)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={prbcTransfusionOrdered} onChange={e => setPrbc(e.target.checked)} />
              Packed RBC Transfusion Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={leukapheresisOrdered} onChange={e => setApheresis(e.target.checked)} />
              Leukapheresis Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#a855f7', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Leukostasis...' : 'Run Leukostasis & Hyperviscosity Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#a855f7' }}>Crisis: {result.leukostasisCrisisActive ? 'ACTIVE' : 'No'}</span>
                <span style={{ color: result.prbcViscosityBlock ? '#ef4444' : '#22c55e' }}>
                  PRBC Block: {result.prbcViscosityBlock ? 'HOLD RBC' : 'Clear'}
                </span>
              </div>
              {result.leukostasisDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #a855f7' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Assess hyperleukocytosis cytoreduction, PRBC viscosity stroke guard, and APL leukapheresis block.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 193: SYMPATHOMIMETIC-STORM-GUARD SUB-HUB
// ============================================================================
export const SympathomimeticStormGuardHub: React.FC = () => {
  const [coreTempC, setTemp] = useState<number>(40.9);
  const [systolicBpMmHg, setSbp] = useState<number>(214);
  const [heartRateBpm, setHr] = useState<number>(158);
  const [severeAgitationOrCocaineChestPain, setAgit] = useState<boolean>(true);
  const [betaBlockerOrdered, setBeta] = useState<boolean>(true);
  const [haloperidolOrAnticholinergicOrdered, setHaldol] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/sympathomimetic-storm/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          coreTempC,
          systolicBpMmHg,
          heartRateBpm,
          severeAgitationOrCocaineChestPain,
          betaBlockerOrdered,
          haloperidolOrAnticholinergicOrdered
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#f97316', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🔥</span> Phase 193: SYMPATHOMIMETIC-STORM-GUARD (Benzos, Cooling &amp; Beta-Blocker Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CORE TEMP (°C)</label>
              <input type="number" step="0.1" value={coreTempC} onChange={e => setTemp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP (mmHg)</label>
              <input type="number" value={systolicBpMmHg} onChange={e => setSbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HEART RATE (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeAgitationOrCocaineChestPain} onChange={e => setAgit(e.target.checked)} />
              Excited Delirium / Cocaine Chest Pain
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={betaBlockerOrdered} onChange={e => setBeta(e.target.checked)} />
              Beta-Blocker Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={haloperidolOrAnticholinergicOrdered} onChange={e => setHaldol(e.target.checked)} />
              Haloperidol / Anticholinergic Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Storm...' : 'Run Sympathomimetic Storm Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#f97316' }}>Cooling: {result.rapidCoolingMandated ? 'STAT ICE/EVAP' : 'Monitor'}</span>
                <span style={{ color: result.betaBlockerVasospasmBlock ? '#ef4444' : '#22c55e' }}>
                  Beta-Blocker: {result.betaBlockerVasospasmBlock ? 'BLOCKED' : 'Clear'}
                </span>
              </div>
              {result.sympathomimeticDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('LETHAL') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Orchestrate high-dose IV benzodiazepines, rapid cooling, and block beta-blockers / haloperidol.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 194: ISCHEMIC-PRIAPISM-GUARD SUB-HUB
// ============================================================================
export const IschemicPriapismGuardHub: React.FC = () => {
  const [durationHours, setDuration] = useState<number>(10);
  const [corporalBloodGasPh, setPh] = useState<number>(7.08);
  const [corporalBloodGasPo2MmHg, setPo2] = useState<number>(18);
  const [rigidPainfulCorpora, setRigid] = useState<boolean>(true);
  const [sickleCellDiseasePresent, setScd] = useState<boolean>(true);
  const [oralPseudoephedrineOrIceOnlyOrdered, setOralOnly] = useState<boolean>(true);
  const [failedPhenylephrineOrDurationGe36h, setShunt] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/ischemic-priapism/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          durationHours,
          corporalBloodGasPh,
          corporalBloodGasPo2MmHg,
          rigidPainfulCorpora,
          sickleCellDiseasePresent,
          oralPseudoephedrineOrIceOnlyOrdered,
          failedPhenylephrineOrDurationGe36h
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#06b6d4', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🩺</span> Phase 194: ISCHEMIC-PRIAPISM-GUARD (Aspiration/Phenylephrine &amp; SCD Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DURATION (hrs)</label>
              <input type="number" step="0.5" value={durationHours} onChange={e => setDuration(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CORPORAL pH</label>
              <input type="number" step="0.01" value={corporalBloodGasPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CORPORAL pO2 (mmHg)</label>
              <input type="number" value={corporalBloodGasPo2MmHg} onChange={e => setPo2(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={rigidPainfulCorpora} onChange={e => setRigid(e.target.checked)} />
              Rigid, Painful Corpora
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={sickleCellDiseasePresent} onChange={e => setScd(e.target.checked)} />
              Sickle Cell Disease (SCD)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={oralPseudoephedrineOrIceOnlyOrdered} onChange={e => setOralOnly(e.target.checked)} />
              Oral Pseudoephedrine / Ice Only Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={failedPhenylephrineOrDurationGe36h} onChange={e => setShunt(e.target.checked)} />
              Failed Phenylephrine / &ge; 36h
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#06b6d4', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Priapism...' : 'Run Ischemic Priapism Decompression Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#06b6d4' }}>Ischemic: {result.ischemicPriapismConfirmed ? 'CONFIRMED' : 'No'}</span>
                <span style={{ color: result.emergentSurgicalShuntIndicated ? '#ef4444' : '#22c55e' }}>
                  Shunt: {result.emergentSurgicalShuntIndicated ? 'STAT UROLOGY' : 'Bedside'}
                </span>
              </div>
              {result.priapismDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #06b6d4' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate corporal blood gas, immediate aspiration/phenylephrine, and SCD decompression guardrails.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 195: RABIES-PEP-RIG-GUARD SUB-HUB
// ============================================================================
export const RabiesPepRigGuardHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(70);
  const [daysSinceFirstVaccineDose, setDays] = useState<number>(0);
  const [category3BiteOrBatExposure, setCat3] = useState<boolean>(true);
  const [previouslyFullyVaccinated, setPrevVax] = useState<boolean>(false);
  const [hrigOrderedAtSameSiteOrSyringeAsVaccine, setSameSite] = useState<boolean>(true);
  const [vaccineOrderedInGlutealRegion, setGluteal] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/rabies-pep/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          category3BiteOrBatExposure,
          previouslyFullyVaccinated,
          daysSinceFirstVaccineDose,
          hrigOrderedAtSameSiteOrSyringeAsVaccine,
          vaccineOrderedInGlutealRegion
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#22c55e', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🦇</span> Phase 195: RABIES-PEP-RIG-GUARD (HRIG 20 IU/kg &amp; Site-Neutralization Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DAYS SINCE 1st VACCINE</label>
              <input type="number" value={daysSinceFirstVaccineDose} onChange={e => setDays(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={category3BiteOrBatExposure} onChange={e => setCat3(e.target.checked)} />
              WHO Cat III Bite / Bat Exposure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={previouslyFullyVaccinated} onChange={e => setPrevVax(e.target.checked)} />
              Previously Fully Vaccinated
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={hrigOrderedAtSameSiteOrSyringeAsVaccine} onChange={e => setSameSite(e.target.checked)} />
              HRIG Same Site / Syringe as Vaccine
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={vaccineOrderedInGlutealRegion} onChange={e => setGluteal(e.target.checked)} />
              Gluteal (Buttock) Vaccine Site Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#22c55e', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Rabies PEP...' : 'Run Rabies PEP & HRIG Wound-Infiltration Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#22c55e' }}>HRIG: {result.hrigIndicated ? `${result.hrigDoseIu} IU` : 'Omit'}</span>
                <span style={{ color: result.sameSiteNeutralizationBlock || result.glutealVaccineBlock ? '#ef4444' : '#38bdf8' }}>
                  Site Guard: {result.sameSiteNeutralizationBlock || result.glutealVaccineBlock ? 'BLOCKED' : 'Safe'}
                </span>
              </div>
              {result.rabiesDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #22c55e' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Calculate 20 IU/kg HRIG wound infiltration and block same-site neutralization or gluteal injection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 24 HUB (PHASES 191–195)
// ============================================================================
export const BrugadaLeukoSympPriapismRabiesSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'brugada' | 'leuko' | 'symp' | 'priapism' | 'rabies'>('brugada');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          ⚡ Suite 24: Brugada/TdP, Leukostasis, Sympathomimetic, Priapism &amp; Rabies PEP (Phases 191–195)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          Deterministic acute-care guardrails for channelopathy electrical storms, hyperleukocytosis viscosity blocks, sympathomimetic cooling, ischemic priapism decompression, and WHO Category III rabies PEP.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'brugada', label: '⚡ P191: Brugada / TdP' },
            { id: 'leuko', label: '🩸 P192: Leukostasis' },
            { id: 'symp', label: '🔥 P193: Sympatho Storm' },
            { id: 'priapism', label: '🩺 P194: Ischemic Priapism' },
            { id: 'rabies', label: '🦇 P195: Rabies PEP / HRIG' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #eab308' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#713f12' : '#1e293b',
                color: '#f8fafc',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeSubTab === 'brugada' && <BrugadaTorsadesGuardHub />}
      {activeSubTab === 'leuko' && <LeukostasisHyperviscosityHub />}
      {activeSubTab === 'symp' && <SympathomimeticStormGuardHub />}
      {activeSubTab === 'priapism' && <IschemicPriapismGuardHub />}
      {activeSubTab === 'rabies' && <RabiesPepRigGuardHub />}
    </div>
  );
};
