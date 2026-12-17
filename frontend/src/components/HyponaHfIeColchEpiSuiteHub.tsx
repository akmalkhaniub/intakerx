import React, { useState } from 'react';

// ============================================================================
// PHASE 186: HYPONATREMIA-ODS-GUARD SUB-HUB
// ============================================================================
export const HyponatremiaOdsGuardHub: React.FC = () => {
  const [baselineNaMeqL, setBaseNa] = useState<number>(108);
  const [currentNaMeqL, setCurrNa] = useState<number>(117);
  const [urineOutputMlHr, setUop] = useState<number>(280);
  const [urineOsmolalityMosmKg, setUosm] = useState<number>(110);
  const [serumPotassiumMeqL, setPot] = useState<number>(2.8);
  const [severeNeuroSymptoms, setNeuro] = useState<boolean>(true);
  const [highOdsRiskFactors, setOdsRisk] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hyponatremia-ods/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          baselineNaMeqL,
          currentNaMeqL,
          severeNeuroSymptoms,
          highOdsRiskFactors,
          urineOutputMlHr,
          urineOsmolalityMosmKg,
          serumPotassiumMeqL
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
        <span>💧</span> Phase 186: HYPONATREMIA-ODS-GUARD (3% Saline &amp; DDAVP Aquaresis Brake)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BASELINE Na+ (mEq/L)</label>
              <input type="number" step="0.5" value={baselineNaMeqL} onChange={e => setBaseNa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CURRENT Na+ (mEq/L)</label>
              <input type="number" step="0.5" value={currentNaMeqL} onChange={e => setCurrNa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>URINE OUTPUT (mL/hr)</label>
              <input type="number" value={urineOutputMlHr} onChange={e => setUop(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>URINE OSM (mOsm/kg)</label>
              <input type="number" value={urineOsmolalityMosmKg} onChange={e => setUosm(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM K+ (mEq/L)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setPot(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeNeuroSymptoms} onChange={e => setNeuro(e.target.checked)} />
              Seizures / Coma / Herniation
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={highOdsRiskFactors} onChange={e => setOdsRisk(e.target.checked)} />
              High ODS Risk (Chronic / EtOH / Cirrhosis)
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Na+ & ODS...' : 'Run Hyponatremia 3% Saline & ODS Brake'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#38bdf8' }}>24h Rise: +{result.naRise24hMeqL} (Cap &le; {result.safe24hCorrectionCapMeqL})</span>
                <span style={{ color: result.ddavpAndD5wBrakeMandated ? '#ef4444' : '#22c55e' }}>
                  DDAVP Brake: {result.ddavpAndD5wBrakeMandated ? 'ACTIVE' : 'Standby'}
                </span>
              </div>
              {result.hyponatremiaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BRAKE') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BRAKE') ? '3px solid #ef4444' : '3px solid #38bdf8' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate 3% saline rescue, aquaresis DDAVP/D5W brake, and Edelman hypokalemia multiplier.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 187: HYDROFLUORIC-ACID-CALCIUM SUB-HUB
// ============================================================================
export const HydrofluoricAcidCalciumHub: React.FC = () => {
  const [hfConcentrationPct, setConc] = useState<number>(70);
  const [tbsaBurnPct, setTbsa] = useState<number>(3);
  const [ionizedCalciumMmolL, setIca] = useState<number>(0.78);
  const [qtcMs, setQtc] = useState<number>(542);
  const [inhalationalOrIngestionExposure, setInhale] = useState<boolean>(false);
  const [subqOrIaCalciumChlorideOrdered, setCacl2] = useState<boolean>(true);
  const [refractoryDigitalPain, setDigital] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hydrofluoric-acid/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          hfConcentrationPct,
          tbsaBurnPct,
          inhalationalOrIngestionExposure,
          ionizedCalciumMmolL,
          qtcMs,
          subqOrIaCalciumChlorideOrdered,
          refractoryDigitalPain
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
        <span>🧪</span> Phase 187: HYDROFLUORIC-ACID-CALCIUM (VF Arrest &amp; SubQ CaCl2 Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HF CONC (%)</label>
              <input type="number" value={hfConcentrationPct} onChange={e => setConc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TBSA BURN (%)</label>
              <input type="number" step="0.5" value={tbsaBurnPct} onChange={e => setTbsa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>IONIZED Ca (mmol/L)</label>
              <input type="number" step="0.05" value={ionizedCalciumMmolL} onChange={e => setIca(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>QTc (ms)</label>
              <input type="number" value={qtcMs} onChange={e => setQtc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={inhalationalOrIngestionExposure} onChange={e => setInhale(e.target.checked)} />
              Inhalational / Ingestion Exposure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={refractoryDigitalPain} onChange={e => setDigital(e.target.checked)} />
              Refractory Digital / Hand Pain
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={subqOrIaCalciumChlorideOrdered} onChange={e => setCacl2(e.target.checked)} />
              SubQ / Intra-Arterial CaCl2 Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating HF Burn...' : 'Run Hydrofluoric Acid Calcium Rescue Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: result.systemicVfRiskHigh ? '#ef4444' : '#22c55e' }}>
                  Systemic VF Risk: {result.systemicVfRiskHigh ? 'CRITICAL' : 'Low'}
                </span>
                <span style={{ color: '#f97316' }}>IA Ca Gluconate: {result.intraArterialCalciumIndicated ? 'YES' : 'No'}</span>
              </div>
              {result.hfDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enter HF concentration, TBSA, ionized calcium, and QTc to orchestrate systemic Ca/Mg rescue.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 188: INFECTIVE-ENDOCARDITIS-SURGERY SUB-HUB
// ============================================================================
export const InfectiveEndocarditisSurgeryHub: React.FC = () => {
  const [vegetationSizeMm, setVegSize] = useState<number>(14.5);
  const [bloodCultureSetsDrawnBeforeAbx, setBcSets] = useState<number>(1);
  const [acuteHeartFailureOrSevereRegurg, setHf] = useState<boolean>(true);
  const [newAvBlockOrPrProlongationOrAbscess, setAvBlock] = useState<boolean>(true);
  const [priorEmbolicEvent, setEmboli] = useState<boolean>(true);
  const [persistentBacteremiaGe5Days, setPersist] = useState<boolean>(false);
  const [nativeValveAnticoagulationOrderedForEmboli, setAnticoag] = useState<boolean>(true);
  const [septicShockPresent, setShock] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/infective-endocarditis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          vegetationSizeMm,
          acuteHeartFailureOrSevereRegurg,
          newAvBlockOrPrProlongationOrAbscess,
          priorEmbolicEvent,
          persistentBacteremiaGe5Days,
          nativeValveAnticoagulationOrderedForEmboli,
          bloodCultureSetsDrawnBeforeAbx,
          septicShockPresent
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
        <span>🫀</span> Phase 188: INFECTIVE-ENDOCARDITIS-SURGERY (Root Abscess &amp; ICH Anticoag Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>VEGETATION SIZE (mm)</label>
              <input type="number" step="0.5" value={vegetationSizeMm} onChange={e => setVegSize(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BLOOD CULTURE SETS DRAWN</label>
              <input type="number" value={bloodCultureSetsDrawnBeforeAbx} onChange={e => setBcSets(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={acuteHeartFailureOrSevereRegurg} onChange={e => setHf(e.target.checked)} />
              Acute HF / Severe Regurgitation
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={newAvBlockOrPrProlongationOrAbscess} onChange={e => setAvBlock(e.target.checked)} />
              New AV Block / PR Prolong / Root Abscess
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={priorEmbolicEvent} onChange={e => setEmboli(e.target.checked)} />
              Prior Septic Embolic Event
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={persistentBacteremiaGe5Days} onChange={e => setPersist(e.target.checked)} />
              Persistent Bacteremia &ge; 5 Days
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={nativeValveAnticoagulationOrderedForEmboli} onChange={e => setAnticoag(e.target.checked)} />
              Anticoagulation Ordered for Emboli
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={septicShockPresent} onChange={e => setShock(e.target.checked)} />
              Active Septic Shock
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Valve Surgery...' : 'Run Infective Endocarditis Surgical & ICH Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: result.urgentValveSurgeryMandated ? '#ef4444' : '#22c55e' }}>
                  Urgent Valve Surgery: {result.urgentValveSurgeryMandated ? `YES (${result.surgeryTriggers.length} triggers)` : 'No'}
                </span>
                <span style={{ color: result.anticoagIchBlock ? '#ef4444' : '#22c55e' }}>
                  ICH Block: {result.anticoagIchBlock ? 'ACTIVE' : 'Clear'}
                </span>
              </div>
              {result.endocarditisDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('ABSCESS') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #fb923c' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate ACC/AHA Class I surgical indications, perivalvular AV block, and mycotic ICH anticoagulation guard.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 189: COLCHICINE-TOXICITY-GUARD SUB-HUB
// ============================================================================
export const ColchicineToxicityGuardHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(60);
  const [totalColchicineIngestedMg, setDoseMg] = useState<number>(54);
  const [hoursSinceIngestion, setHours] = useState<number>(4);
  const [cyp3a4OrPgpInhibitorCoPrescribed, setCyp] = useState<boolean>(true);
  const [hemodialysisOrderedForClearance, setHd] = useState<boolean>(true);
  const [renalOrHepaticImpairment, setOrgan] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/colchicine-toxicity/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          totalColchicineIngestedMg,
          hoursSinceIngestion,
          cyp3a4OrPgpInhibitorCoPrescribed,
          hemodialysisOrderedForClearance,
          renalOrHepaticImpairment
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
        <span>☠️</span> Phase 189: COLCHICINE-TOXICITY-GUARD (0.8 mg/kg MODS, HD Block &amp; CYP3A4)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>COLCHICINE (mg)</label>
              <input type="number" step="0.6" value={totalColchicineIngestedMg} onChange={e => setDoseMg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HRS POST-INGEST</label>
              <input type="number" value={hoursSinceIngestion} onChange={e => setHours(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={cyp3a4OrPgpInhibitorCoPrescribed} onChange={e => setCyp(e.target.checked)} />
              Clarithromycin / Cyclosporine / Ritonavir
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={hemodialysisOrderedForClearance} onChange={e => setHd(e.target.checked)} />
              HD Ordered for Toxin Clearance
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={renalOrHepaticImpairment} onChange={e => setOrgan(e.target.checked)} />
              Renal / Hepatic Impairment
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Colchicine...' : 'Run Colchicine Toxicity & CYP3A4 Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>Dose: {result.colchicineMgKg} mg/kg ({result.mortalityRiskTier})</span>
                <span style={{ color: '#38bdf8' }}>MDAC: {result.multiDoseCharcoalIndicated ? 'STAT' : 'No'}</span>
              </div>
              {result.colchicineDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('LETHALITY') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Calculate mg/kg lethality tier, MDAC, G-CSF planning, and block ineffective HD / CYP3A4 inhibitors.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 190: EPIGLOTTITIS-AIRWAY-GUARD SUB-HUB
// ============================================================================
export const EpiglottitisAirwayGuardHub: React.FC = () => {
  const [tripodingOrDroolingOrStridor, setStridor] = useState<boolean>(true);
  const [muffledVoiceOrThumbprintSign, setThumbprint] = useState<boolean>(true);
  const [isPediatricPatient, setPeds] = useState<boolean>(true);
  const [tongueDepressorOrSupineCtOrdered, setTongue] = useState<boolean>(true);
  const [routineIvOrPhlebotomyBeforeAirwayOrdered, setIvStick] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/epiglottitis-airway/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          tripodingOrDroolingOrStridor,
          muffledVoiceOrThumbprintSign,
          isPediatricPatient,
          tongueDepressorOrSupineCtOrdered,
          routineIvOrPhlebotomyBeforeAirwayOrdered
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
        <span>🫁</span> Phase 190: EPIGLOTTITIS-AIRWAY-GUARD (OR Airway &amp; Laryngospasm Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={tripodingOrDroolingOrStridor} onChange={e => setStridor(e.target.checked)} />
              Tripoding / Drooling / Inspiratory Stridor
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={muffledVoiceOrThumbprintSign} onChange={e => setThumbprint(e.target.checked)} />
              Muffled Voice / Thumbprint X-Ray Sign
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={isPediatricPatient} onChange={e => setPeds(e.target.checked)} />
              Pediatric Patient
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={tongueDepressorOrSupineCtOrdered} onChange={e => setTongue(e.target.checked)} />
              Tongue Depressor / Supine CT Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={routineIvOrPhlebotomyBeforeAirwayOrdered} onChange={e => setIvStick(e.target.checked)} />
              Pre-Airway IV Stick / Phlebotomy Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#10b981', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Airway...' : 'Run Acute Epiglottitis Airway Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#10b981' }}>OR ENT+Anesthesia: {result.orAirwaySetupMandated ? 'STAT' : 'Routine'}</span>
                <span style={{ color: result.tongueDepressorSupineBlock ? '#ef4444' : '#22c55e' }}>
                  Supine/Tongue Block: {result.tongueDepressorSupineBlock ? 'ACTIVE' : 'Clear'}
                </span>
              </div>
              {result.epiglottitisDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('HAZARD') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #10b981' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce upright OR airway control and block tongue-depressor, supine CT, and pediatric agitation hazards.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 23 HUB (PHASES 186–190)
// ============================================================================
export const HyponaHfIeColchEpiSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'hypona' | 'hf' | 'ie' | 'colch' | 'epi'>('hypona');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          💧 Suite 23: Hyponatremia ODS, HF Burn, Endocarditis, Colchicine &amp; Epiglottitis (Phases 186–190)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          Critical-care safety engines for 3% saline + DDAVP ODS braking, hydrofluoric acid VF calcium rescue, valve surgery triggers, colchicine lethality, and supraglottic airway protection.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'hypona', label: '💧 P186: Hyponatremia ODS' },
            { id: 'hf', label: '🧪 P187: HF Acid Calcium' },
            { id: 'ie', label: '🫀 P188: Endocarditis Surgery' },
            { id: 'colch', label: '☠️ P189: Colchicine Toxicity' },
            { id: 'epi', label: '🫁 P190: Epiglottitis Airway' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #38bdf8' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#0c4a6e' : '#1e293b',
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

      {activeSubTab === 'hypona' && <HyponatremiaOdsGuardHub />}
      {activeSubTab === 'hf' && <HydrofluoricAcidCalciumHub />}
      {activeSubTab === 'ie' && <InfectiveEndocarditisSurgeryHub />}
      {activeSubTab === 'colch' && <ColchicineToxicityGuardHub />}
      {activeSubTab === 'epi' && <EpiglottitisAirwayGuardHub />}
    </div>
  );
};
