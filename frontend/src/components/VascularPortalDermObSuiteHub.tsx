import React, { useState } from 'react';

// ============================================================================
// PHASE 141: MASSIVE-PE-PERT-STRATIFIER SUB-HUB
// ============================================================================
export const MassivePePertHub: React.FC = () => {
  const [ageYears, setAgeYears] = useState<number>(68);
  const [heartRateBpm, setHeartRateBpm] = useState<number>(126);
  const [systolicBpMmhg, setSystolicBpMmhg] = useState<number>(82);
  const [spo2Pct, setSpo2Pct] = useState<number>(87);
  const [rvToLvRatio, setRvToLvRatio] = useState<number>(1.3);
  const [fluidBolusGivenMl, setFluidBolusGivenMl] = useState<number>(1200);
  const [activeCancer, setActiveCancer] = useState<boolean>(true);
  const [chronicCardiopulmonaryDisease, setChronicCp] = useState<boolean>(false);
  const [onVasopressorsOrArrest, setOnPressors] = useState<boolean>(true);
  const [troponinElevated, setTroponin] = useState<boolean>(true);
  const [bnpElevated, setBnp] = useState<boolean>(true);
  const [absoluteBleedingContraindication, setBleedContra] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/massive-pe-pert/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          ageYears,
          activeCancer,
          chronicCardiopulmonaryDisease,
          heartRateBpm,
          systolicBpMmhg,
          spo2Pct,
          onVasopressorsOrArrest,
          rvToLvRatio,
          troponinElevated,
          bnpElevated,
          absoluteBleedingContraindication,
          fluidBolusGivenMl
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
        <span>🫁</span> Phase 141: MASSIVE-PE-PERT-STRATIFIER (sPESI, Shock Index & RV Fluid Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AGE (yrs)</label>
              <input type="number" value={ageYears} onChange={e => setAgeYears(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HR (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHeartRateBpm(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP (mmHg)</label>
              <input type="number" value={systolicBpMmhg} onChange={e => setSystolicBpMmhg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SpO2 (%)</label>
              <input type="number" value={spo2Pct} onChange={e => setSpo2Pct(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>RV/LV RATIO</label>
              <input type="number" step="0.05" value={rvToLvRatio} onChange={e => setRvToLvRatio(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>FLUIDS (mL)</label>
              <input type="number" value={fluidBolusGivenMl} onChange={e => setFluidBolusGivenMl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeCancer} onChange={e => setActiveCancer(e.target.checked)} />
              Active Malignancy
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={chronicCardiopulmonaryDisease} onChange={e => setChronicCp(e.target.checked)} />
              Chronic Cardiopulmonary Disease
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={onVasopressorsOrArrest} onChange={e => setOnPressors(e.target.checked)} />
              Vasopressors / Obstructive Arrest
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={troponinElevated} onChange={e => setTroponin(e.target.checked)} />
              Troponin Elevated
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={bnpElevated} onChange={e => setBnp(e.target.checked)} />
              BNP / NT-proBNP Elevated
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={absoluteBleedingContraindication} onChange={e => setBleedContra(e.target.checked)} />
              Absolute Bleeding Contraindication
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'STRATIFYING PE...' : 'ACTIVATE PERT RISK STRATIFICATION'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#38bdf8' }}>PERT Reperfusion Decision</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>PE Risk Category:</span>
                <span style={{ fontWeight: 'bold', color: result.peRiskCategory === 'HIGH_RISK_MASSIVE' ? '#ef4444' : '#fbbf24' }}>{result.peRiskCategory}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>sPESI / Shock Index:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.spesiScore}/6 | SI {result.shockIndex}</span>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#bae6fd', fontWeight: 'bold', fontSize: '11px' }}>
                ⚡ {result.reperfusionStrategy}
              </div>
              {result.pertDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e0f2fe', fontSize: '11px' }}>🫁 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter PE vitals, RV/LV ratio, and bleeding risk to determine reperfusion strategy.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 142: VARICEAL-HEMORRHAGE-HVPG-SENGSTAKEN SUB-HUB
// ============================================================================
export const VaricealHemorrhageHub: React.FC = () => {
  const [hemoglobinGDl, setHb] = useState<number>(7.2);
  const [targetHbOrderedGDl, setTargetHb] = useState<number>(9.5);
  const [bilirubinMgDl, setBili] = useState<number>(3.8);
  const [albuminGDl, setAlbumin] = useState<number>(2.5);
  const [inr, setInr] = useState<number>(2.3);
  const [ascitesSeverity, setAscites] = useState<'NONE' | 'MILD_MODERATE' | 'SEVERE_REFRACTORY'>('MILD_MODERATE');
  const [encephalopathyGrade, setEnceph] = useState<'NONE' | 'GRADE_1_2' | 'GRADE_3_4'>('GRADE_1_2');
  const [activeBleedingOnEndoscopy, setActiveEgd] = useState<boolean>(true);
  const [refractoryToEndoscopicBanding, setRefractory] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/variceal-hemorrhage/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          hemoglobinGDl,
          targetHbOrderedGDl,
          bilirubinMgDl,
          albuminGDl,
          inr,
          ascitesSeverity,
          encephalopathyGrade,
          activeBleedingOnEndoscopy,
          refractoryToEndoscopicBanding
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
        <span>🩸</span> Phase 142: VARICEAL-HEMORRHAGE-HVPG-SENGSTAKEN (Baveno VII & Pre-emptive TIPS)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CURRENT Hb (g/dL)</label>
              <input type="number" step="0.1" value={hemoglobinGDl} onChange={e => setHb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ORDERED TARGET Hb</label>
              <input type="number" step="0.1" value={targetHbOrderedGDl} onChange={e => setTargetHb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BILIRUBIN (mg/dL)</label>
              <input type="number" step="0.1" value={bilirubinMgDl} onChange={e => setBili(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ALBUMIN (g/dL)</label>
              <input type="number" step="0.1" value={albuminGDl} onChange={e => setAlbumin(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>INR</label>
              <input type="number" step="0.1" value={inr} onChange={e => setInr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ASCITES</label>
              <select value={ascitesSeverity} onChange={e => setAscites(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="NONE">None (+1)</option>
                <option value="MILD_MODERATE">Mild/Mod (+2)</option>
                <option value="SEVERE_REFRACTORY">Severe (+3)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ENCEPHALOPATHY</label>
              <select value={encephalopathyGrade} onChange={e => setEnceph(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="NONE">None (+1)</option>
                <option value="GRADE_1_2">Grade 1-2 (+2)</option>
                <option value="GRADE_3_4">Grade 3-4 (+3)</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', justifyContent: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
                <input type="checkbox" checked={activeBleedingOnEndoscopy} onChange={e => setActiveEgd(e.target.checked)} />
                Active Bleeding at Endoscopy
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
                <input type="checkbox" checked={refractoryToEndoscopicBanding} onChange={e => setRefractory(e.target.checked)} />
                Refractory to Banding (Tamponade)
              </label>
            </div>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#e11d48', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING PORTAL BLEED...' : 'COMPUTE CHILD-PUGH & BAVENO VII PROTOCOL'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f43f5e' }}>Portal Hemorrhage Guidance</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Child-Pugh:</span>
                <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>{result.childPughClass} (Score {result.childPughScore}/15)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Pre-emptive TIPS:</span>
                <span style={{ fontWeight: 'bold', color: result.preemptiveTipsIndicated ? '#ef4444' : '#10b981' }}>
                  {result.preemptiveTipsIndicated ? 'INDICATED (< 72h)' : 'STANDARD BANDING'}
                </span>
              </div>
              {result.hepatologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fecdd3', fontSize: '11px' }}>⚠️ {d}</div>
              ))}
              {result.portalBundleChecklist.map((b: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '5px', borderRadius: '4px', marginBottom: '3px', color: '#cbd5e1', fontSize: '11px' }}>✓ {b}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter hepatic labs and transfusion target to evaluate portal hemorrhage bundle.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 143: SJS-TEN-SCORTEN-BURN-ICU SUB-HUB
// ============================================================================
export const SjsTenScortenHub: React.FC = () => {
  const [ageYears, setAge] = useState<number>(56);
  const [heartRateBpm, setHr] = useState<number>(128);
  const [detachedBsaPct, setBsa] = useState<number>(34);
  const [serumBunMgDl, setBun] = useState<number>(32);
  const [serumGlucoseMgDl, setGluc] = useState<number>(265);
  const [serumBicarbonateMeqL, setBicarb] = useState<number>(18);
  const [patientWeightKg, setWeight] = useState<number>(70);
  const [suspectedCulpritDrug, setCulprit] = useState<string>('Allopurinol');
  const [activeMalignancy, setMalignancy] = useState<boolean>(false);
  const [ocularInvolvementPresent, setOcular] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/sjs-ten-scorten/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          ageYears,
          activeMalignancy,
          heartRateBpm,
          detachedBsaPct,
          serumBunMgDl,
          serumGlucoseMgDl,
          serumBicarbonateMeqL,
          patientWeightKg,
          ocularInvolvementPresent,
          suspectedCulpritDrug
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
        <span>🔥</span> Phase 143: SJS-TEN-SCORTEN-BURN-ICU (SCORTEN Mortality & Modified Fluid Formula)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AGE (yrs)</label>
              <input type="number" value={ageYears} onChange={e => setAge(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HR (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BSA DETACH (%)</label>
              <input type="number" value={detachedBsaPct} onChange={e => setBsa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BUN (mg/dL)</label>
              <input type="number" value={serumBunMgDl} onChange={e => setBun(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GLUCOSE</label>
              <input type="number" value={serumGlucoseMgDl} onChange={e => setGluc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BICARB (mEq)</label>
              <input type="number" value={serumBicarbonateMeqL} onChange={e => setBicarb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CULPRIT DRUG</label>
              <input type="text" value={suspectedCulpritDrug} onChange={e => setCulprit(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeMalignancy} onChange={e => setMalignancy(e.target.checked)} />
              Active Malignancy (+1)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ocularInvolvementPresent} onChange={e => setOcular(e.target.checked)} />
              Ocular / Conjunctival Sloughing
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING SCORTEN...' : 'COMPUTE SCORTEN & BURN-ICU TRANSFER'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>SCORTEN & Epidermal Resuscitation</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>SCORTEN / Mortality:</span>
                <span style={{ fontWeight: 'bold', color: result.scortenScore >= 3 ? '#ef4444' : '#fbbf24' }}>
                  {result.scortenScore}/7 ({result.predictedMortalityPct}% Predicted)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Classification / 24h Fluid:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.epidermalClassification} | {result.fluidResuscitation24hMl} mL</span>
              </div>
              {result.dermatologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fde68a', fontSize: '11px' }}>🔥 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter BSA detachment and metabolic labs to calculate SCORTEN and fluid target.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 144: AMNIOTIC-FLUID-EMBOLISM-AFE SUB-HUB
// ============================================================================
export const AmnioticFluidEmbolismHub: React.FC = () => {
  const [temperatureC, setTemp] = useState<number>(36.9);
  const [plateletsK, setPlt] = useState<number>(42);
  const [ptProlongationRatio, setPtRatio] = useState<number>(1.7);
  const [fibrinogenMgDl, setFib] = useState<number>(110);
  const [patientUndeliveredGestationalWeeks, setGestWeeks] = useState<number>(38);
  const [cardiacArrestMinutesElapsed, setArrestMin] = useState<number>(4);
  const [suddenCardiorespiratoryCollapse, setCollapse] = useState<boolean>(true);
  const [onsetDuringLaborOrWithin30MinDelivery, setOnset] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/amniotic-fluid-embolism/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          suddenCardiorespiratoryCollapse,
          onsetDuringLaborOrWithin30MinDelivery,
          temperatureC,
          plateletsK,
          ptProlongationRatio,
          fibrinogenMgDl,
          patientUndeliveredGestationalWeeks,
          cardiacArrestMinutesElapsed
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#ec4899', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🤰</span> Phase 144: AMNIOTIC-FLUID-EMBOLISM-AFE (Clark Criteria, Ob-DIC & 4-Min Hysterotomy)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TEMP (°C) [&lt;38]</label>
              <input type="number" step="0.1" value={temperatureC} onChange={e => setTemp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PLATELETS (K)</label>
              <input type="number" value={plateletsK} onChange={e => setPlt(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PT RATIO</label>
              <input type="number" step="0.1" value={ptProlongationRatio} onChange={e => setPtRatio(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>FIBRINOGEN</label>
              <input type="number" value={fibrinogenMgDl} onChange={e => setFib(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GEST. WEEKS</label>
              <input type="number" value={patientUndeliveredGestationalWeeks} onChange={e => setGestWeeks(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ARREST MIN</label>
              <input type="number" value={cardiacArrestMinutesElapsed} onChange={e => setArrestMin(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={suddenCardiorespiratoryCollapse} onChange={e => setCollapse(e.target.checked)} />
              Sudden Cardiorespiratory Arrest / Hypotension
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={onsetDuringLaborOrWithin30MinDelivery} onChange={e => setOnset(e.target.checked)} />
              Onset During Labor or Within 30 Min of Delivery
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#db2777', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING AFE...' : 'EVALUATE SMFM AFE CRITERIA & OB-DIC'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#ec4899' }}>AFE & Perimortem Protocol</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Clark AFE / Ob-DIC:</span>
                <span style={{ fontWeight: 'bold', color: result.afeCriteriaMet ? '#ef4444' : '#fbbf24' }}>
                  {result.afeCriteriaMet ? 'AFE MET' : 'INDETERMINATE'} (DIC {result.obstetricIsthDicScore}/5)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>4-Min Hysterotomy:</span>
                <span style={{ fontWeight: 'bold', color: result.perimortemCesareanIndicated ? '#ef4444' : '#10b981' }}>
                  {result.perimortemCesareanIndicated ? 'MANDATED STAT' : 'STANDBY / DELIVERED'}
                </span>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#f9a8d4', fontSize: '11px' }}>
                💉 {result.aokAdjunctProtocol}
              </div>
              {result.obstetricCriticalDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fbcfe8', fontSize: '11px' }}>🚨 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter peripartum collapse vitals and coagulation labs to evaluate AFE protocol.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 145: HYPERTENSIVE-EMERGENCY-AORTIC-PRES SUB-HUB
// ============================================================================
export const HypertensiveEmergencyHub: React.FC = () => {
  const [emergencyPhenotype, setPhenotype] = useState<
    'ACUTE_AORTIC_DISSECTION' | 'PHEOCHROMOCYTOMA_CRISIS' | 'PRES_OR_ENCEPHALOPATHY' | 'ACUTE_ISCHEMIC_STROKE_TPA' | 'ACUTE_ISCHEMIC_STROKE_NO_TPA' | 'INTRACEREBRAL_HEMORRHAGE'
  >('ACUTE_AORTIC_DISSECTION');
  const [systolicBpMmhg, setSbp] = useState<number>(216);
  const [diastolicBpMmhg, setDbp] = useState<number>(118);
  const [heartRateBpm, setHr] = useState<number>(106);
  const [vasodilatorStartedBeforeBetaBlocker, setVasoFirst] = useState<boolean>(true);
  const [betaBlockerStartedBeforeAlphaBlocker, setBetaFirst] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hypertensive-emergency/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          emergencyPhenotype,
          systolicBpMmhg,
          diastolicBpMmhg,
          heartRateBpm,
          vasodilatorStartedBeforeBetaBlocker,
          betaBlockerStartedBeforeAlphaBlocker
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
        <span>🩺</span> Phase 145: HYPERTENSIVE-EMERGENCY-AORTIC-PRES (Organ-Specific BP Targets & Sequence Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8', marginBottom: '4px' }}>HYPERTENSIVE EMERGENCY PHENOTYPE</label>
            <select value={emergencyPhenotype} onChange={e => setPhenotype(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
              <option value="ACUTE_AORTIC_DISSECTION">Acute Aortic Dissection (SBP &lt; 120, HR &lt; 60; Beta-Blocker FIRST)</option>
              <option value="PHEOCHROMOCYTOMA_CRISIS">Pheochromocytoma Crisis (Alpha-Blocker FIRST)</option>
              <option value="PRES_OR_ENCEPHALOPATHY">PRES / Hypertensive Encephalopathy (Max 25% MAP drop / 1h)</option>
              <option value="ACUTE_ISCHEMIC_STROKE_TPA">Acute Ischemic Stroke - tPA/TNK Candidate (&lt; 185/110)</option>
              <option value="ACUTE_ISCHEMIC_STROKE_NO_TPA">Acute Ischemic Stroke - No tPA (Permissive up to 220/120)</option>
              <option value="INTRACEREBRAL_HEMORRHAGE">Acute Intracerebral Hemorrhage (Target SBP 130-140)</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP (mmHg)</label>
              <input type="number" value={systolicBpMmhg} onChange={e => setSbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DBP (mmHg)</label>
              <input type="number" value={diastolicBpMmhg} onChange={e => setDbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HR (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={vasodilatorStartedBeforeBetaBlocker} onChange={e => setVasoFirst(e.target.checked)} />
              Vasodilator Started Before Beta-Blocker (Dissection Hazard)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={betaBlockerStartedBeforeAlphaBlocker} onChange={e => setBetaFirst(e.target.checked)} />
              Beta-Blocker Started Before Alpha-Blocker (Pheo Hazard)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING TARGETS...' : 'COMPUTE ORGAN-SPECIFIC BP TARGETS'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Titration Ceiling & Safety Guard</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Current MAP / 1h Floor:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.currentMapMmhg} mmHg (Floor &ge; {result.targetMapFloor1HrMmhg})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Target SBP Ceiling:</span>
                <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>&le; {result.targetSbpCeilingMmhg} mmHg</span>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#6ee7b7', fontSize: '11px' }}>
                💊 {result.firstLineAgent}
              </div>
              {result.hypertensionDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: result.sequenceSafetyViolation ? '#fca5a5' : '#a7f3d0', fontSize: '11px' }}>🩺 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Select organ emergency phenotype to compute safe MAP floors and drug sequencing.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 14 MASTER HUB
// ============================================================================
export const VascularPortalDermObSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p141' | 'p142' | 'p143' | 'p144' | 'p145'>('p141');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🩺</span> Suite 14: Pulmonary Vascular, Portal, Dermatologic, OB-AFE & Hypertensive Emergencies
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          PERT Massive PE Stratifier, Baveno VII Variceal Hemorrhage & TIPS, SJS/TEN SCORTEN Burn-ICU, Amniotic Fluid Embolism Ob-DIC, and Organ-Specific Hypertensive Targets (Phases 141–145).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p141', label: '🫁 Phase 141: MASSIVE-PE-PERT', color: '#38bdf8' },
          { id: 'p142', label: '🩸 Phase 142: VARICEAL-PORTAL', color: '#f43f5e' },
          { id: 'p143', label: '🔥 Phase 143: SJS-TEN-SCORTEN', color: '#f59e0b' },
          { id: 'p144', label: '🤰 Phase 144: AFE-OB-DIC', color: '#ec4899' },
          { id: 'p145', label: '🩺 Phase 145: HTN-EMERGENCY', color: '#10b981' }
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
        {activeTab === 'p141' && <MassivePePertHub />}
        {activeTab === 'p142' && <VaricealHemorrhageHub />}
        {activeTab === 'p143' && <SjsTenScortenHub />}
        {activeTab === 'p144' && <AmnioticFluidEmbolismHub />}
        {activeTab === 'p145' && <HypertensiveEmergencyHub />}
      </div>
    </div>
  );
};

export default VascularPortalDermObSuiteHub;
