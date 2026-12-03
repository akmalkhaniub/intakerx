import React, { useState } from 'react';

// ============================================================================
// PHASE 136: THYROID-STORM-BURCH-WARTOFSKY SUB-HUB
// ============================================================================
export const ThyroidStormHub: React.FC = () => {
  const [temperatureC, setTemperatureC] = useState<number>(39.6);
  const [cnsStatus, setCnsStatus] = useState<'ABSENT' | 'MILD_AGITATION' | 'MODERATE_DELIRIUM_PSYCHOSIS' | 'SEVERE_SEIZURE_COMA'>('MODERATE_DELIRIUM_PSYCHOSIS');
  const [giHepaticStatus, setGiHepaticStatus] = useState<'ABSENT' | 'MODERATE_DIARRHEA_NAUSEA' | 'SEVERE_JAUNDICE'>('MODERATE_DIARRHEA_NAUSEA');
  const [heartRateBpm, setHeartRateBpm] = useState<number>(146);
  const [chfSeverity, setChfSeverity] = useState<'ABSENT' | 'MILD_PEDAL_EDEMA' | 'MODERATE_BIBASILAR_RALES' | 'SEVERE_PULMONARY_EDEMA'>('MODERATE_BIBASILAR_RALES');
  const [atrialFibrillationPresent, setAtrialFibrillationPresent] = useState<boolean>(true);
  const [precipitantHistoryPresent, setPrecipitantHistoryPresent] = useState<boolean>(true);
  const [thionamideAdministeredMinutesAgo, setThionamideAdministeredMinutesAgo] = useState<number>(20);
  const [aspirinOrderedOrActive, setAspirinOrderedOrActive] = useState<boolean>(true);
  const [severeAsthmaOrBronchospasm, setSevereAsthmaOrBronchospasm] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/thyroid-storm/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          temperatureC,
          cnsStatus,
          giHepaticStatus,
          heartRateBpm,
          chfSeverity,
          atrialFibrillationPresent,
          precipitantHistoryPresent,
          thionamideAdministeredMinutesAgo,
          aspirinOrderedOrActive,
          severeAsthmaOrBronchospasm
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
        <span>🔥</span> Phase 136: THYROID-STORM-BURCH-WARTOFSKY (BWPS & Iodine Timing Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TEMP (°C)</label>
              <input type="number" step="0.1" value={temperatureC} onChange={e => setTemperatureC(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HEART RATE (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHeartRateBpm(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MIN POST-PTU</label>
              <input type="number" value={thionamideAdministeredMinutesAgo} onChange={e => setThionamideAdministeredMinutesAgo(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CNS STATUS</label>
              <select value={cnsStatus} onChange={e => setCnsStatus(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="ABSENT">Absent (0)</option>
                <option value="MILD_AGITATION">Agitation (+10)</option>
                <option value="MODERATE_DELIRIUM_PSYCHOSIS">Delirium / Psychosis (+20)</option>
                <option value="SEVERE_SEIZURE_COMA">Seizure / Coma (+30)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GI / HEPATIC</label>
              <select value={giHepaticStatus} onChange={e => setGiHepaticStatus(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="ABSENT">Absent (0)</option>
                <option value="MODERATE_DIARRHEA_NAUSEA">Diarrhea / Nausea (+10)</option>
                <option value="SEVERE_JAUNDICE">Unexplained Jaundice (+20)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CHF SEVERITY</label>
              <select value={chfSeverity} onChange={e => setChfSeverity(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="ABSENT">Absent (0)</option>
                <option value="MILD_PEDAL_EDEMA">Pedal Edema (+5)</option>
                <option value="MODERATE_BIBASILAR_RALES">Bibasilar Rales (+10)</option>
                <option value="SEVERE_PULMONARY_EDEMA">Pulmonary Edema (+15)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={atrialFibrillationPresent} onChange={e => setAtrialFibrillationPresent(e.target.checked)} />
              Atrial Fibrillation (+10)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={precipitantHistoryPresent} onChange={e => setPrecipitantHistoryPresent(e.target.checked)} />
              Precipitant Event (+10)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={aspirinOrderedOrActive} onChange={e => setAspirinOrderedOrActive(e.target.checked)} />
              Aspirin / Salicylate Active
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeAsthmaOrBronchospasm} onChange={e => setSevereAsthmaOrBronchospasm(e.target.checked)} />
              Severe Asthma / Bronchospasm
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#ea580c', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING BWPS...' : 'CALCULATE BWPS & ENDOCRINE SEQUENCE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f97316' }}>Burch-Wartofsky Arbitration</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>BWPS Score:</span>
                <span style={{ fontWeight: 'bold', color: result.bwpsTotalScore >= 45 ? '#ef4444' : '#f59e0b' }}>
                  {result.bwpsTotalScore} / 140 ({result.stormClassification})
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Iodine Gate (&ge;60m post-PTU):</span>
                <span style={{ fontWeight: 'bold', color: result.iodineTimingSafe ? '#10b981' : '#ef4444' }}>
                  {result.iodineTimingSafe ? 'SAFE TO ADMINISTER' : 'HOLD (JOD-BASEDOW RISK)'}
                </span>
              </div>
              {result.endocrineDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fed7aa', fontSize: '11px' }}>⚠️ {d}</div>
              ))}
              {result.pharmacologicalSequence.map((s: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '5px', borderRadius: '4px', marginBottom: '3px', color: '#cbd5e1', fontSize: '11px' }}>💊 {s}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter thyrotoxicosis parameters to compute BWPS and enforce iodine timing sequence.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 137: HYPERTHERMIC-SYNDROME-ARBITRATOR SUB-HUB
// ============================================================================
export const HyperthermicSyndromeHub: React.FC = () => {
  const [coreTemperatureC, setCoreTemperatureC] = useState<number>(40.3);
  const [endTidalCo2Mmhg, setEndTidalCo2Mmhg] = useState<number>(68);
  const [creatineKinaseUL, setCreatineKinaseUL] = useState<number>(24000);
  const [patientWeightKg, setPatientWeightKg] = useState<number>(80);
  const [volatileAnestheticOrSuccinylcholineExposure, setVolatileExposure] = useState<boolean>(true);
  const [serotonergicAgentExposure, setSerotonergicExposure] = useState<boolean>(false);
  const [dopamineAntagonistExposure, setDopamineExposure] = useState<boolean>(false);
  const [masseterSpasmOrGeneralizedRigidity, setMasseterSpasm] = useState<boolean>(true);
  const [leadPipeRigidity, setLeadPipeRigidity] = useState<boolean>(false);
  const [spontaneousOrInducibleClonus, setClonus] = useState<boolean>(false);
  const [ocularClonusOrHyperreflexia, setHyperreflexia] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hyperthermic-syndrome/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          coreTemperatureC,
          volatileAnestheticOrSuccinylcholineExposure,
          serotonergicAgentExposure,
          dopamineAntagonistExposure,
          endTidalCo2Mmhg,
          masseterSpasmOrGeneralizedRigidity,
          leadPipeRigidity,
          spontaneousOrInducibleClonus,
          ocularClonusOrHyperreflexia,
          creatineKinaseUL,
          patientWeightKg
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
        <span>🌡️</span> Phase 137: HYPERTHERMIC-SYNDROME-ARBITRATOR (MH vs Serotonin vs NMS)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TEMP (°C)</label>
              <input type="number" step="0.1" value={coreTemperatureC} onChange={e => setCoreTemperatureC(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>EtCO2 (mmHg)</label>
              <input type="number" value={endTidalCo2Mmhg} onChange={e => setEndTidalCo2Mmhg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CK (U/L)</label>
              <input type="number" value={creatineKinaseUL} onChange={e => setCreatineKinaseUL(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setPatientWeightKg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={volatileAnestheticOrSuccinylcholineExposure} onChange={e => setVolatileExposure(e.target.checked)} />
              Volatile Anesthetic / Succinylcholine
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={masseterSpasmOrGeneralizedRigidity} onChange={e => setMasseterSpasm(e.target.checked)} />
              Masseter Spasm / MH Rigidity
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={serotonergicAgentExposure} onChange={e => setSerotonergicExposure(e.target.checked)} />
              Serotonergic Exposure (SSRI/MAOI/Linezolid)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={spontaneousOrInducibleClonus} onChange={e => setClonus(e.target.checked)} />
              Spontaneous / Inducible Clonus
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ocularClonusOrHyperreflexia} onChange={e => setHyperreflexia(e.target.checked)} />
              Ocular Clonus / Hyperreflexia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={dopamineAntagonistExposure} onChange={e => setDopamineExposure(e.target.checked)} />
              Dopamine Antagonist (Antipsychotic)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={leadPipeRigidity} onChange={e => setLeadPipeRigidity(e.target.checked)} />
              Lead-Pipe Rigidity (NMS)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'ARBITRATING TOXIDROME...' : 'ARBITRATE MH vs SEROTONIN SYNDROME vs NMS'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#ef4444' }}>Hyperthermic Emergency Arbitration</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Primary Syndrome:</span>
                <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>{result.primarySyndrome}</span>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {result.dantroleneIndicated && (
                  <span style={{ backgroundColor: '#7f1d1d', color: '#fecaca', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
                    DANTROLENE {result.dantroleneInitialDoseMg} mg IV
                  </span>
                )}
                {result.cyproheptadineIndicated && (
                  <span style={{ backgroundColor: '#1e3a8a', color: '#bfdbfe', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
                    CYPROHEPTADINE 12 mg
                  </span>
                )}
                {result.bromocriptineIndicated && (
                  <span style={{ backgroundColor: '#14532d', color: '#bbf7d0', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
                    BROMOCRIPTINE 2.5-5 mg
                  </span>
                )}
              </div>
              {result.syndromeDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fca5a5', fontSize: '11px' }}>🌡️ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Select exposures and neuromuscular signs to differentiate lethal hyperthermic crises.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 138: TUMOR-LYSIS-CAIRO-BISHOP SUB-HUB
// ============================================================================
export const TumorLysisHub: React.FC = () => {
  const [uricAcidMgDl, setUricAcidMgDl] = useState<number>(12.2);
  const [potassiumMeqL, setPotassiumMeqL] = useState<number>(6.3);
  const [phosphorusMgDl, setPhosphorusMgDl] = useState<number>(9.0);
  const [calciumMgDl, setCalciumMgDl] = useState<number>(6.8);
  const [creatinineMgDl, setCreatinineMgDl] = useState<number>(2.5);
  const [baselineCreatinineMgDl, setBaselineCreatinineMgDl] = useState<number>(0.9);
  const [patientWeightKg, setPatientWeightKg] = useState<number>(70);
  const [cardiacArrhythmiaPresent, setCardiacArrhythmiaPresent] = useState<boolean>(false);
  const [seizureOrTetanyPresent, setSeizureOrTetanyPresent] = useState<boolean>(false);
  const [g6pdDeficiencyKnownOrSuspected, setG6pdDeficiency] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/tumor-lysis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          uricAcidMgDl,
          potassiumMeqL,
          phosphorusMgDl,
          calciumMgDl,
          creatinineMgDl,
          baselineCreatinineMgDl,
          cardiacArrhythmiaPresent,
          seizureOrTetanyPresent,
          g6pdDeficiencyKnownOrSuspected,
          patientWeightKg
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#eab308', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧬</span> Phase 138: TUMOR-LYSIS-CAIRO-BISHOP (Rasburicase & G6PD Safety Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>URIC ACID</label>
              <input type="number" step="0.1" value={uricAcidMgDl} onChange={e => setUricAcidMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>POTASSIUM</label>
              <input type="number" step="0.1" value={potassiumMeqL} onChange={e => setPotassiumMeqL(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PHOSPHORUS</label>
              <input type="number" step="0.1" value={phosphorusMgDl} onChange={e => setPhosphorusMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CALCIUM</label>
              <input type="number" step="0.1" value={calciumMgDl} onChange={e => setCalciumMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CREATININE</label>
              <input type="number" step="0.1" value={creatinineMgDl} onChange={e => setCreatinineMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BASELINE Cr</label>
              <input type="number" step="0.1" value={baselineCreatinineMgDl} onChange={e => setBaselineCreatinineMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setPatientWeightKg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={g6pdDeficiencyKnownOrSuspected} onChange={e => setG6pdDeficiency(e.target.checked)} />
              G6PD Deficiency Known or Suspected (Blocks Rasburicase!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={cardiacArrhythmiaPresent} onChange={e => setCardiacArrhythmiaPresent(e.target.checked)} />
              Cardiac Arrhythmia / ECG Toxicity
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={seizureOrTetanyPresent} onChange={e => setSeizureOrTetanyPresent(e.target.checked)} />
              Symptomatic Hypocalcemia (Seizure / Tetany)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#ca8a04', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING TLS...' : 'EVALUATE CAIRO-BISHOP TLS & RASBURICASE SAFETY'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#eab308' }}>Tumor Lysis Arbitration</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>TLS Classification:</span>
                <span style={{ fontWeight: 'bold', color: result.clinicalTlsPresent ? '#ef4444' : '#fbbf24' }}>
                  {result.clinicalTlsPresent ? 'CLINICAL TLS' : result.labTlsPresent ? 'LABORATORY TLS' : 'NO TLS'} ({result.labTlsCriteriaMet}/4)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Ca x PO4 Product:</span>
                <span style={{ fontWeight: 'bold', color: result.calciumPhosphateProduct > 60 ? '#ef4444' : '#10b981' }}>
                  {result.calciumPhosphateProduct} mg²/dL²
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Rasburicase Status:</span>
                <span style={{ fontWeight: 'bold', color: result.g6pdContraindicationBlock ? '#ef4444' : result.rasburicaseIndicated ? '#10b981' : '#94a3b8' }}>
                  {result.g6pdContraindicationBlock ? 'BLOCKED (G6PD)' : result.rasburicaseIndicated ? `INDICATED (${result.rasburicaseDoseMg} mg IV)` : 'NOT INDICATED'}
                </span>
              </div>
              {result.oncologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fef08a', fontSize: '11px' }}>🧬 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter oncologic metabolic labs to evaluate Cairo-Bishop TLS and G6PD guardrails.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 139: HLH-HSCORE-CYTOKINE-STORM SUB-HUB
// ============================================================================
export const HlhHscoreHub: React.FC = () => {
  const [temperatureC, setTemperatureC] = useState<number>(39.7);
  const [organomegaly, setOrganomegaly] = useState<'NONE' | 'HEPATOMEGALY_OR_SPLENOMEGALY' | 'BOTH'>('BOTH');
  const [cytopeniaLineages, setCytopeniaLineages] = useState<0 | 1 | 2 | 3>(3);
  const [ferritinNgMl, setFerritinNgMl] = useState<number>(14500);
  const [triglyceridesMgDl, setTriglyceridesMgDl] = useState<number>(390);
  const [fibrinogenMgDl, setFibrinogenMgDl] = useState<number>(160);
  const [astUL, setAstUL] = useState<number>(185);
  const [knownUnderlyingImmunosuppression, setImmunosuppression] = useState<boolean>(true);
  const [hemophagocytosisOnMarrow, setHemophagocytosis] = useState<boolean>(true);
  const [autoimmuneMasOrSepsisTrigger, setMasTrigger] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hlh-hscore/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          knownUnderlyingImmunosuppression,
          temperatureC,
          organomegaly,
          cytopeniaLineages,
          ferritinNgMl,
          triglyceridesMgDl,
          fibrinogenMgDl,
          astUL,
          hemophagocytosisOnMarrow,
          autoimmuneMasOrSepsisTrigger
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
        <span>🧪</span> Phase 139: HLH-HSCORE-CYTOKINE-STORM (Fardet HScore & HLH-94 / Anakinra)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TEMP (°C)</label>
              <input type="number" step="0.1" value={temperatureC} onChange={e => setTemperatureC(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>FERRITIN</label>
              <input type="number" value={ferritinNgMl} onChange={e => setFerritinNgMl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TRIGLYCERIDES</label>
              <input type="number" value={triglyceridesMgDl} onChange={e => setTriglyceridesMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>FIBRINOGEN</label>
              <input type="number" value={fibrinogenMgDl} onChange={e => setFibrinogenMgDl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AST (U/L)</label>
              <input type="number" value={astUL} onChange={e => setAstUL(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ORGANOMEGALY</label>
              <select value={organomegaly} onChange={e => setOrganomegaly(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="NONE">None (0)</option>
                <option value="HEPATOMEGALY_OR_SPLENOMEGALY">Hepato OR Spleno (+23)</option>
                <option value="BOTH">Both (+38)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CYTOPENIAS</label>
              <select value={cytopeniaLineages} onChange={e => setCytopeniaLineages(Number(e.target.value) as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={0}>0 Lineages (0)</option>
                <option value={1}>1 Lineage (0)</option>
                <option value={2}>2 Lineages (+24)</option>
                <option value={3}>3 Lineages (+34)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={knownUnderlyingImmunosuppression} onChange={e => setImmunosuppression(e.target.checked)} />
              Known Underlying Immunosuppression (+18)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={hemophagocytosisOnMarrow} onChange={e => setHemophagocytosis(e.target.checked)} />
              Hemophagocytosis on Bone Marrow Aspirate (+35)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={autoimmuneMasOrSepsisTrigger} onChange={e => setMasTrigger(e.target.checked)} />
              Autoimmune MAS / Sepsis Trigger (Prefer Anakinra over Etoposide)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING HSCORE...' : 'COMPUTE FARDET HSCORE & HLH PROBABILITY'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>HLH / Cytokine Storm Assessment</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Fardet HScore:</span>
                <span style={{ fontWeight: 'bold', color: result.hscoreTotal >= 169 ? '#ef4444' : '#38bdf8' }}>
                  {result.hscoreTotal} / 337 ({result.hlhProbabilityPct}% Prob)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Regimen:</span>
                <span style={{ fontWeight: 'bold', color: '#c084fc', textAlign: 'right' }}>{result.recommendedRegimen}</span>
              </div>
              {result.cytokineStormDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>🧪 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter ferritin, cytopenias, and organomegaly to calculate Fardet HScore.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 140: MYASTHENIC-CRISIS-CHOLINERGIC-GUARD SUB-HUB
// ============================================================================
export const MyasthenicCrisisHub: React.FC = () => {
  const [vitalCapacityMlKg, setVitalCapacityMlKg] = useState<number>(15.5);
  const [nifCmH2O, setNifCmH2O] = useState<number>(-22);
  const [mepCmH2O, setMepCmH2O] = useState<number>(32);
  const [bulbarWeaknessOrDysphagia, setBulbarWeakness] = useState<boolean>(true);
  const [muscarinicToxicitySludge, setMuscarinicSludge] = useState<boolean>(false);
  const [renalFailureOrHypercoagulable, setRenalOrClot] = useState<boolean>(true);
  const [medsText, setMedsText] = useState<string>('Levofloxacin 750 mg, Magnesium Sulfate 2g, Metoprolol 25 mg');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const activeMedications = medsText.split(',').map(s => s.trim()).filter(Boolean);
      const res = await fetch('/api/clinician/myasthenic-crisis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          vitalCapacityMlKg,
          nifCmH2O,
          mepCmH2O,
          bulbarWeaknessOrDysphagia,
          muscarinicToxicitySludge,
          activeMedications,
          renalFailureOrHypercoagulable
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#14b8a6', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧠</span> Phase 140: MYASTHENIC-CRISIS-CHOLINERGIC-GUARD (20/30/40 Rule & PLEX/IVIG)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>VC (mL/kg) [&lt;20]</label>
              <input type="number" step="0.5" value={vitalCapacityMlKg} onChange={e => setVitalCapacityMlKg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>NIF (cmH2O) [&gt;-30]</label>
              <input type="number" value={nifCmH2O} onChange={e => setNifCmH2O(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MEP (cmH2O) [&lt;40]</label>
              <input type="number" value={mepCmH2O} onChange={e => setMepCmH2O(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8', marginBottom: '4px' }}>ACTIVE MEDICATIONS (COMMA-SEPARATED)</label>
            <input type="text" value={medsText} onChange={e => setMedsText(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={bulbarWeaknessOrDysphagia} onChange={e => setBulbarWeakness(e.target.checked)} />
              Severe Bulbar Weakness / Dysphagia / Weak Cough
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={muscarinicToxicitySludge} onChange={e => setMuscarinicSludge(e.target.checked)} />
              Muscarinic SLUDGE Toxicity (Cholinergic Crisis)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={renalFailureOrHypercoagulable} onChange={e => setRenalOrClot(e.target.checked)} />
              Renal Failure or Hypercoagulable State (Favors PLEX over IVIG)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0d9488', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING NEUROMUSCULAR CRISIS...' : 'EVALUATE 20/30/40 RULE & DRUG GUARDRAIL'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#14b8a6' }}>Neuromuscular Respiratory Guard</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Crisis Arbitration:</span>
                <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>{result.crisisType}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>20/30/40 Intubation:</span>
                <span style={{ fontWeight: 'bold', color: result.intubation203040Triggered ? '#ef4444' : '#10b981' }}>
                  {result.intubation203040Triggered ? 'ELECTIVE INTUBATION TRIGGERED' : 'MONITORING'}
                </span>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#99f6e4', fontSize: '11px' }}>
                🛡️ {result.airwayRsiGuardrail}
              </div>
              {result.neurologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#ccfbf1', fontSize: '11px' }}>🧠 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter bedside VC, NIF, MEP, and medication list to evaluate myasthenic vs cholinergic crisis.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 13 MASTER HUB
// ============================================================================
export const EndocrineHyperthermiaOncoSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p136' | 'p137' | 'p138' | 'p139' | 'p140'>('p136');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🔥</span> Suite 13: Endocrine Emergencies, Hyperthermic Toxidromes, Oncologic Lysis & Autoimmune Crises
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          Thyroid Storm BWPS & Iodine Gate, MH vs Serotonin vs NMS Arbitrator, Cairo-Bishop TLS & G6PD Guard, Fardet HLH HScore, and Myasthenic 20/30/40 Crisis Guard (Phases 136–140).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p136', label: '🔥 Phase 136: THYROID-STORM', color: '#f97316' },
          { id: 'p137', label: '🌡️ Phase 137: HYPERTHERMIA-TOX', color: '#ef4444' },
          { id: 'p138', label: '🧬 Phase 138: TUMOR-LYSIS-TLS', color: '#eab308' },
          { id: 'p139', label: '🧪 Phase 139: HLH-HSCORE', color: '#a855f7' },
          { id: 'p140', label: '🧠 Phase 140: MYASTHENIC-GUARD', color: '#14b8a6' }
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
        {activeTab === 'p136' && <ThyroidStormHub />}
        {activeTab === 'p137' && <HyperthermicSyndromeHub />}
        {activeTab === 'p138' && <TumorLysisHub />}
        {activeTab === 'p139' && <HlhHscoreHub />}
        {activeTab === 'p140' && <MyasthenicCrisisHub />}
      </div>
    </div>
  );
};

export default EndocrineHyperthermiaOncoSuiteHub;
