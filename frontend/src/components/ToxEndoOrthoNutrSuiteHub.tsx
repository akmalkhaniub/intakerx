import React, { useState } from 'react';

// ============================================================================
// PHASE 166: TCA-SODIUM-CHANNEL-BICARB SUB-HUB
// ============================================================================
export const TcaSodiumChannelHub: React.FC = () => {
  const [qrsDurationMs, setQrs] = useState<number>(164);
  const [terminalRWaveAvrMm, setAvr] = useState<number>(4.2);
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [ventricularArrhythmiaOrSeizure, setVt] = useState<boolean>(true);
  const [amiodaroneOrProcainamideOrPhysostigmineOrdered, setProhib] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/tca-sodium-channel/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          qrsDurationMs,
          terminalRWaveAvrMm,
          patientWeightKg,
          ventricularArrhythmiaOrSeizure,
          amiodaroneOrProcainamideOrPhysostigmineOrdered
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
        <span>⚡</span> Phase 166: TCA-SODIUM-CHANNEL-BICARB (QRS &gt; 100 ms & Class IA/III Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>QRS (ms)</label>
              <input type="number" value={qrsDurationMs} onChange={e => setQrs(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>aVR R-WAVE (mm)</label>
              <input type="number" step="0.5" value={terminalRWaveAvrMm} onChange={e => setAvr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ventricularArrhythmiaOrSeizure} onChange={e => setVt(e.target.checked)} />
              Ventricular Arrhythmia or Generalized Seizure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={amiodaroneOrProcainamideOrPhysostigmineOrdered} onChange={e => setProhib(e.target.checked)} />
              Amiodarone / Procainamide / Physostigmine Ordered (Prohibited!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#e11d48', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING TCA...' : 'CALCULATE STAT SODIUM BICARBONATE RESCUE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f43f5e' }}>Sodium-Channel Rescue</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>NaHCO3 Bolus:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.bicarbBolusMeq} mEq IV (1.5 mEq/kg)</span>
              </div>
              {result.tcaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fecdd3', fontSize: '11px' }}>⚡ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter QRS duration and aVR R-wave to calculate bicarbonate bolus.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 167: MYXEDEMA-COMA-POPOVENIU SUB-HUB
// ============================================================================
export const MyxedemaComaHub: React.FC = () => {
  const [coreTempC, setTemp] = useState<number>(31.6);
  const [cnsStatus, setCns] = useState<'ABSENT' | 'SOMNOLENCE' | 'OBTUNDED_STUPOR' | 'COMA_SEIZURES'>('OBTUNDED_STUPOR');
  const [heartRateBpm, setHr] = useState<number>(42);
  const [hyponatremiaOrHypoglycemiaOrHypercapniaCount, setMetabCount] = useState<number>(2);
  const [hypotensionPresent, setHypo] = useState<boolean>(true);
  const [precipitatingEventPresent, setPrecip] = useState<boolean>(true);
  const [t4OrderedWithoutPriorHydrocortisone, setNoSteroid] = useState<boolean>(true);
  const [aggressiveActiveExternalRewarmingOrdered, setActiveWarm] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/myxedema-coma/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          coreTempC,
          cnsStatus,
          heartRateBpm,
          hypotensionPresent,
          hyponatremiaOrHypoglycemiaOrHypercapniaCount,
          precipitatingEventPresent,
          t4OrderedWithoutPriorHydrocortisone,
          aggressiveActiveExternalRewarmingOrdered
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧊</span> Phase 167: MYXEDEMA-COMA-POPOVENIU (Score &ge; 60 & Steroid-Before-T4 Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TEMP (°C)</label>
              <input type="number" step="0.1" value={coreTempC} onChange={e => setTemp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HR (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CNS STATUS</label>
              <select value={cnsStatus} onChange={e => setCns(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="ABSENT">Normal (0)</option>
                <option value="SOMNOLENCE">Somnolence (+10)</option>
                <option value="OBTUNDED_STUPOR">Obtunded (+20)</option>
                <option value="COMA_SEIZURES">Coma (+30)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>METAB CLUES (0-3)</label>
              <input type="number" min={0} max={3} value={hyponatremiaOrHypoglycemiaOrHypercapniaCount} onChange={e => setMetabCount(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={hypotensionPresent} onChange={e => setHypo(e.target.checked)} />
              Hypotension (+20)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={precipitatingEventPresent} onChange={e => setPrecip(e.target.checked)} />
              Precipitating Event (+10)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={t4OrderedWithoutPriorHydrocortisone} onChange={e => setNoSteroid(e.target.checked)} />
              T4 Ordered Without Steroids (Hazard!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={aggressiveActiveExternalRewarmingOrdered} onChange={e => setActiveWarm(e.target.checked)} />
              Active External Rewarming (Shock Risk!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING POPOVENIUC...' : 'COMPUTE MYXEDEMA SCORE & STEROID GUARD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#38bdf8' }}>Myxedema Coma Guidance</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Popoveniuc Score:</span>
                <span style={{ fontWeight: 'bold', color: result.popoveniucScore >= 60 ? '#ef4444' : '#38bdf8' }}>
                  {result.popoveniucScore} ({result.myxedemaRiskTier})
                </span>
              </div>
              {result.myxedemaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#bae6fd', fontSize: '11px' }}>🧊 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Score hypothermia, bradycardia, and CNS status for Myxedema Coma.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 168: DIGOXIN-IMMUNE-FAB-TOXICITY SUB-HUB
// ============================================================================
export const DigoxinImmuneFabHub: React.FC = () => {
  const [digoxinLevelNgMl, setDig] = useState<number>(6.5);
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [serumPotassiumMeqL, setK] = useState<number>(5.7);
  const [lifeThreateningArrhythmiaOrAvBlock, setArrhythmia] = useState<boolean>(true);
  const [acuteUnknownIngestionArrest, setArrest] = useState<boolean>(false);
  const [ivCalciumOrderedForHyperkalemia, setCalcium] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/digoxin-immune-fab/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          digoxinLevelNgMl,
          patientWeightKg,
          serumPotassiumMeqL,
          lifeThreateningArrhythmiaOrAvBlock,
          acuteUnknownIngestionArrest,
          ivCalciumOrderedForHyperkalemia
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
        <span>💊</span> Phase 168: DIGOXIN-IMMUNE-FAB-TOXICITY (DigiFab Vial Formula & K+ &gt; 5.0)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DIGOXIN (ng/mL)</label>
              <input type="number" step="0.1" value={digoxinLevelNgMl} onChange={e => setDig(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM K+ (mEq)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setK(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={lifeThreateningArrhythmiaOrAvBlock} onChange={e => setArrhythmia(e.target.checked)} />
              Bidirectional VT / High-Grade AV Block
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={acuteUnknownIngestionArrest} onChange={e => setArrest(e.target.checked)} />
              Acute Unknown Ingestion Arrest (10 Vials Empiric)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ivCalciumOrderedForHyperkalemia} onChange={e => setCalcium(e.target.checked)} />
              IV Calcium Ordered for Hyperkalemia (Stone Heart Caution)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'CALCULATING VIALS...' : 'CALCULATE DIGIFAB VIAL COUNT'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>DigiFab Dosing</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>DigiFab Required:</span>
                <span style={{ fontWeight: 'bold', color: result.digifabMandated ? '#ef4444' : '#10b981' }}>
                  {result.digifabVialsRequired} Vials IV
                </span>
              </div>
              {result.digoxinDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fde68a', fontSize: '11px' }}>💊 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter digoxin level, weight, and K+ to compute DigiFab vial requirement.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 169: ACUTE-COMPARTMENT-SYNDROME-DELTA-P SUB-HUB
// ============================================================================
export const CompartmentSyndromeHub: React.FC = () => {
  const [diastolicBpMmhg, setDbp] = useState<number>(70);
  const [compartmentPressureMmhg, setComp] = useState<number>(46);
  const [painWithPassiveStretch, setPain] = useState<boolean>(true);
  const [distalPulsePalpable, setPulse] = useState<boolean>(true);
  const [limbElevatedAboveHeart, setElevated] = useState<boolean>(true);
  const [constrictiveCastOrDressingInPlace, setCast] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/compartment-syndrome/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          diastolicBpMmhg,
          compartmentPressureMmhg,
          painWithPassiveStretch,
          distalPulsePalpable,
          limbElevatedAboveHeart,
          constrictiveCastOrDressingInPlace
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
        <span>🦴</span> Phase 169: ACUTE-COMPARTMENT-SYNDROME-DELTA-P (Whitesides &Delta;P &le; 30 mmHg)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DIASTOLIC BP (mmHg)</label>
              <input type="number" value={diastolicBpMmhg} onChange={e => setDbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>COMPARTMENT PRESS (mmHg)</label>
              <input type="number" value={compartmentPressureMmhg} onChange={e => setComp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={painWithPassiveStretch} onChange={e => setPain(e.target.checked)} />
              Pain with Passive Stretch
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={distalPulsePalpable} onChange={e => setPulse(e.target.checked)} />
              Distal Pulse Palpable
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={limbElevatedAboveHeart} onChange={e => setElevated(e.target.checked)} />
              Limb Elevated Above Heart (Hazard!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={constrictiveCastOrDressingInPlace} onChange={e => setCast(e.target.checked)} />
              Cast / Constrictive Dressing In Place
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING DELTA-P...' : 'COMPUTE WHITESIDES DELTA-P & FASCIOTOMY'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>Fasciotomy Arbitration</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Delta-P (DBP - ICP):</span>
                <span style={{ fontWeight: 'bold', color: result.deltaPMmhg <= 30 ? '#ef4444' : '#10b981' }}>
                  {result.deltaPMmhg} mmHg ({result.emergentFasciotomyMandated ? 'FASCIOTOMY STAT' : 'MONITOR'})
                </span>
              </div>
              {result.orthoDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>🦴 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter DBP and intracompartmental pressure to compute Delta-P.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 170: REFEEDING-SYNDROME-NICE-ELECTROLYTE SUB-HUB
// ============================================================================
export const RefeedingSyndromeHub: React.FC = () => {
  const [bmiKgM2, setBmi] = useState<number>(13.8);
  const [weightLossPctLast6Mo, setLoss] = useState<number>(20);
  const [daysMinimalNutritionalIntake, setDays] = useState<number>(15);
  const [serumPhosphateMgDl, setPo4] = useState<number>(1.5);
  const [serumPotassiumMeqL, setK] = useState<number>(3.2);
  const [serumMagnesiumMgDl, setMg] = useState<number>(1.4);
  const [patientWeightKg, setWeight] = useState<number>(42);
  const [thiamineAdministeredBeforeFeed, setThiamine] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/refeeding-syndrome/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          bmiKgM2,
          weightLossPctLast6Mo,
          daysMinimalNutritionalIntake,
          serumPhosphateMgDl,
          serumPotassiumMeqL,
          serumMagnesiumMgDl,
          patientWeightKg,
          thiamineAdministeredBeforeFeed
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
        <span>🥗</span> Phase 170: REFEEDING-SYNDROME-NICE-ELECTROLYTE (Caloric Cap & Hypophosphatemia)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BMI</label>
              <input type="number" step="0.1" value={bmiKgM2} onChange={e => setBmi(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WT LOSS (%)</label>
              <input type="number" value={weightLossPctLast6Mo} onChange={e => setLoss(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>FAST DAYS</label>
              <input type="number" value={daysMinimalNutritionalIntake} onChange={e => setDays(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PO4 (mg/dL)</label>
              <input type="number" step="0.1" value={serumPhosphateMgDl} onChange={e => setPo4(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>K+ (mEq)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setK(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>Mg (mg/dL)</label>
              <input type="number" step="0.1" value={serumMagnesiumMgDl} onChange={e => setMg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={thiamineAdministeredBeforeFeed} onChange={e => setThiamine(e.target.checked)} />
              IV Thiamine 200-300 mg Administered Before Feeding
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING REFEEDING...' : 'COMPUTE NICE REFEEDING CAP & ELECTROLYTES'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Refeeding Nutrition Plan</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>NICE Tier / Cap:</span>
                <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>
                  {result.niceRiskTier} (&le; {result.safeInitialKcalPerDay} kcal/d)
                </span>
              </div>
              {result.nutritionDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#a7f3d0', fontSize: '11px' }}>🥗 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter BMI, fasting days, and electrolytes to compute safe caloric ceiling.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 19 MASTER HUB
// ============================================================================
export const ToxEndoOrthoNutrSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p166' | 'p167' | 'p168' | 'p169' | 'p170'>('p166');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>⚡</span> Suite 19: TCA Bicarb, Myxedema Coma, Digoxin Fab, Compartment Syndrome & Refeeding
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          TCA QRS Bicarbonate Rescue, Myxedema Coma Popoveniuc Score, Digoxin Immune Fab Vials, Whitesides Delta-P Fasciotomy, and NICE Refeeding Guard (Phases 166–170).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p166', label: '⚡ Phase 166: TCA-BICARB', color: '#f43f5e' },
          { id: 'p167', label: '🧊 Phase 167: MYXEDEMA-COMA', color: '#38bdf8' },
          { id: 'p168', label: '💊 Phase 168: DIGOXIN-FAB', color: '#f59e0b' },
          { id: 'p169', label: '🦴 Phase 169: COMPARTMENT-ΔP', color: '#a855f7' },
          { id: 'p170', label: '🥗 Phase 170: REFEEDING-NICE', color: '#10b981' }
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
        {activeTab === 'p166' && <TcaSodiumChannelHub />}
        {activeTab === 'p167' && <MyxedemaComaHub />}
        {activeTab === 'p168' && <DigoxinImmuneFabHub />}
        {activeTab === 'p169' && <CompartmentSyndromeHub />}
        {activeTab === 'p170' && <RefeedingSyndromeHub />}
      </div>
    </div>
  );
};

export default ToxEndoOrthoNutrSuiteHub;
