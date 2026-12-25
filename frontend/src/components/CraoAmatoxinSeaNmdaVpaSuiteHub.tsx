import React, { useState } from 'react';

// ============================================================================
// PHASE 201: CENTRAL-RETINAL-ARTERY-OCCLUSION SUB-HUB
// ============================================================================
export const CentralRetinalArteryOcclusionHub: React.FC = () => {
  const [patientAgeYears, setAge] = useState<number>(68);
  const [hoursSinceVisionLoss, setHours] = useState<number>(2.5);
  const [painlessMonocularLossWithRapdOrCherryRedSpot, setCrao] = useState<boolean>(true);
  const [gcaRedFlagsPresent, setGca] = useState<boolean>(true);
  const [outpatientOphthoDischargeOrdered, setOutpt] = useState<boolean>(true);
  const [aggressiveBpLoweringOrdered, setDropBp] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/crao-eye-stroke/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientAgeYears,
          hoursSinceVisionLoss,
          painlessMonocularLossWithRapdOrCherryRedSpot,
          gcaRedFlagsPresent,
          outpatientOphthoDischargeOrdered,
          aggressiveBpLoweringOrdered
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
        <span>👁️</span> Phase 201: CENTRAL-RETINAL-ARTERY-OCCLUSION ("Eye Stroke" &amp; Discharge Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PATIENT AGE (yrs)</label>
              <input type="number" value={patientAgeYears} onChange={e => setAge(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HRS SINCE VISION LOSS</label>
              <input type="number" step="0.5" value={hoursSinceVisionLoss} onChange={e => setHours(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={painlessMonocularLossWithRapdOrCherryRedSpot} onChange={e => setCrao(e.target.checked)} />
              Painless Monocular Loss + RAPD / Cherry-Red Spot
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={gcaRedFlagsPresent} onChange={e => setGca(e.target.checked)} />
              Arteritic GCA Red Flags Present
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={outpatientOphthoDischargeOrdered} onChange={e => setOutpt(e.target.checked)} />
              Outpatient Ophtho Discharge Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={aggressiveBpLoweringOrdered} onChange={e => setDropBp(e.target.checked)} />
              Aggressive Acute BP Lowering Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Eye Stroke...' : 'Run CRAO Eye-Stroke & GCA Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>tPA Window: {result.tpaWindowEligible ? 'OPEN (<=4.5h)' : 'Closed'}</span>
                <span style={{ color: '#38bdf8' }}>HBOT: {result.hbotWindowEligible ? 'Eligible' : 'No'}</span>
              </div>
              {result.craoDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Assess IV thrombolysis / HBOT window, arteritic GCA screen, and stroke-unit admission guardrails.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 202: AMATOXIN-MUSHROOM-LIVER SUB-HUB
// ============================================================================
export const AmatoxinMushroomLiverHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(70);
  const [giOnsetLatencyHours, setLatency] = useState<number>(11.5);
  const [inrValue, setInr] = useState<number>(2.6);
  const [astOrAltUL, setAst] = useState<number>(2850);
  const [hepaticEncephalopathyPresent, setEnceph] = useState<boolean>(false);
  const [giSymptomsImprovedWithin48hDischargeOrdered, setHoneymoon] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/amatoxin-mushroom/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          giOnsetLatencyHours,
          inrValue,
          astOrAltUL,
          hepaticEncephalopathyPresent,
          giSymptomsImprovedWithin48hDischargeOrdered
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
        <span>🍄</span> Phase 202: AMATOXIN-MUSHROOM-LIVER (Silibinin &amp; Phase 2 Honeymoon Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GI LATENCY (hrs)</label>
              <input type="number" step="0.5" value={giOnsetLatencyHours} onChange={e => setLatency(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>INR</label>
              <input type="number" step="0.1" value={inrValue} onChange={e => setInr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AST / ALT (U/L)</label>
              <input type="number" value={astOrAltUL} onChange={e => setAst(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={hepaticEncephalopathyPresent} onChange={e => setEnceph(e.target.checked)} />
              Hepatic Encephalopathy Present
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={giSymptomsImprovedWithin48hDischargeOrdered} onChange={e => setHoneymoon(e.target.checked)} />
              Phase 2 GI Improved — Discharge Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Amatoxin...' : 'Run Amatoxin Silibinin & Transplant Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#f97316' }}>Silibinin Load: {result.silibininLoadMg} mg IV</span>
                <span style={{ color: result.transplantTransferMandated ? '#ef4444' : '#22c55e' }}>
                  Transplant: {result.transplantTransferMandated ? 'STAT TRANSFER' : 'Monitor'}
                </span>
              </div>
              {result.amatoxinDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('TRANSFER') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate delayed GI latency (&ge; 6h), triple hepatoprotection, and Phase 2 honeymoon discharge block.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 203: SPINAL-EPIDURAL-ABSCESS SUB-HUB
// ============================================================================
export const SpinalEpiduralAbscessHub: React.FC = () => {
  const [severeLocalizedBackPain, setBackPain] = useState<boolean>(true);
  const [ivduOrBacteremiaOrEpiduralProcedure, setRisk] = useState<boolean>(true);
  const [feverOrElevatedEsrCrp, setFever] = useState<boolean>(true);
  const [neurologicDeficitOrSepsisPresent, setNeuro] = useState<boolean>(true);
  const [lumbarPunctureOrdered, setLp] = useState<boolean>(true);
  const [antibioticsHeldWaitingForBiopsy, setHoldAbx] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/spinal-epidural-abscess/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          severeLocalizedBackPain,
          ivduOrBacteremiaOrEpiduralProcedure,
          feverOrElevatedEsrCrp,
          neurologicDeficitOrSepsisPresent,
          lumbarPunctureOrdered,
          antibioticsHeldWaitingForBiopsy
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
        <span>🦴</span> Phase 203: SPINAL-EPIDURAL-ABSCESS (LP Seeding &amp; Biopsy-Abx Delay Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeLocalizedBackPain} onChange={e => setBackPain(e.target.checked)} />
              Severe Localized Spinal Back Pain
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={ivduOrBacteremiaOrEpiduralProcedure} onChange={e => setRisk(e.target.checked)} />
              IVDU / Bacteremia / Epidural Catheter
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={feverOrElevatedEsrCrp} onChange={e => setFever(e.target.checked)} />
              Fever or Elevated ESR / CRP
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={neurologicDeficitOrSepsisPresent} onChange={e => setNeuro(e.target.checked)} />
              Neurologic Deficit or Sepsis
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={lumbarPunctureOrdered} onChange={e => setLp(e.target.checked)} />
              Lumbar Puncture (LP) Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={antibioticsHeldWaitingForBiopsy} onChange={e => setHoldAbx(e.target.checked)} />
              Antibiotics Held Waiting for Biopsy
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating SEA...' : 'Run Spinal Epidural Abscess Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>Whole-Spine MRI: {result.statMriAndNeurosurgMandated ? 'STAT' : 'No'}</span>
                <span style={{ color: result.lumbarPunctureSeedingBlock ? '#ef4444' : '#22c55e' }}>
                  LP Block: {result.lumbarPunctureSeedingBlock ? 'CANCEL LP' : 'Clear'}
                </span>
              </div>
              {result.seaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce STAT whole-spine gadolinium MRI, cancel lumbar puncture seeding, and prevent antibiotic delays.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 204: AUTOIMMUNE-ENCEPHALITIS-NMDA SUB-HUB
// ============================================================================
export const AutoimmuneEncephalitisNmdaHub: React.FC = () => {
  const [subacutePsychosisOrCatatoniaUnder3Mo, setPsych] = useState<boolean>(true);
  const [orofacialDyskinesiasOrSeizuresOrAutonomicInstability, setDysk] = useState<boolean>(true);
  const [csfPleocytosisOrExtremeDeltaBrushEeg, setEeg] = useState<boolean>(true);
  const [haloperidolOrHighPotencyAntipsychoticOrdered, setHaldol] = useState<boolean>(true);
  const [immunotherapyHeldWaitingForCsfAntibodies, setWaitAb] = useState<boolean>(true);
  const [hsvPcrRuledOutOrAcyclovirStarted, setHsv] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/autoimmune-encephalitis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          subacutePsychosisOrCatatoniaUnder3Mo,
          orofacialDyskinesiasOrSeizuresOrAutonomicInstability,
          csfPleocytosisOrExtremeDeltaBrushEeg,
          haloperidolOrHighPotencyAntipsychoticOrdered,
          immunotherapyHeldWaitingForCsfAntibodies,
          hsvPcrRuledOutOrAcyclovirStarted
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
        <span>🧠</span> Phase 204: AUTOIMMUNE-ENCEPHALITIS-NMDA (Empiric Immuno &amp; Haloperidol Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={subacutePsychosisOrCatatoniaUnder3Mo} onChange={e => setPsych(e.target.checked)} />
              Subacute (&lt;3 mo) Psychosis / Catatonia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={orofacialDyskinesiasOrSeizuresOrAutonomicInstability} onChange={e => setDysk(e.target.checked)} />
              Orofacial Dyskinesias / Seizures / Autonomic
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={csfPleocytosisOrExtremeDeltaBrushEeg} onChange={e => setEeg(e.target.checked)} />
              CSF Pleocytosis / Extreme Delta Brush EEG
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22c55e', cursor: 'pointer' }}>
              <input type="checkbox" checked={hsvPcrRuledOutOrAcyclovirStarted} onChange={e => setHsv(e.target.checked)} />
              HSV PCR Negative / Acyclovir Started
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={haloperidolOrHighPotencyAntipsychoticOrdered} onChange={e => setHaldol(e.target.checked)} />
              Haloperidol / High-Potency D2 Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={immunotherapyHeldWaitingForCsfAntibodies} onChange={e => setWaitAb(e.target.checked)} />
              Steroids/IVIG Held Waiting for CSF Panel
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#a855f7', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Anti-NMDA...' : 'Run Anti-NMDA Encephalitis & Teratoma Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#a855f7' }}>Empiric Immuno: {result.empiricImmunotherapyMandated ? 'STAT' : 'No'}</span>
                <span style={{ color: '#38bdf8' }}>Teratoma Screen: {result.teratomaScreeningMandated ? 'MANDATED' : 'No'}</span>
              </div>
              {result.nmdaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #a855f7' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Apply Graus criteria, initiate empiric steroids+IVIG/PLEX, block Haloperidol NMS, and screen for teratoma.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 205: VALPROIC-ACID-CARNITINE-EXTRIP SUB-HUB
// ============================================================================
export const ValproicAcidCarnitineExtripHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [serumVpaMgL, setVpa] = useState<number>(1120);
  const [serumAmmoniaUmolL, setNh3] = useState<number>(195);
  const [encephalopathyOrCerebralEdemaOrShock, setComa] = useState<boolean>(true);
  const [normalLftsAstAlt, setNormLft] = useState<boolean>(true);
  const [carbapenemCoPrescribedForEpilepsy, setCarbapenem] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/valproic-acid-carnitine/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          serumVpaMgL,
          serumAmmoniaUmolL,
          encephalopathyOrCerebralEdemaOrShock,
          normalLftsAstAlt,
          carbapenemCoPrescribedForEpilepsy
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
        <span>⚗️</span> Phase 205: VALPROIC-ACID-CARNITINE-EXTRIP (L-Carnitine, HD &amp; Carbapenem Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM VPA (mg/L)</label>
              <input type="number" value={serumVpaMgL} onChange={e => setVpa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AMMONIA (µmol/L)</label>
              <input type="number" value={serumAmmoniaUmolL} onChange={e => setNh3(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={encephalopathyOrCerebralEdemaOrShock} onChange={e => setComa(e.target.checked)} />
              Encephalopathy / Cerebral Edema / Shock
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={normalLftsAstAlt} onChange={e => setNormLft(e.target.checked)} />
              Normal AST / ALT (Diagnostic Trap)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={carbapenemCoPrescribedForEpilepsy} onChange={e => setCarbapenem(e.target.checked)} />
              Meropenem / Ertapenem Co-Prescribed
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#06b6d4', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating VPA Toxicity...' : 'Run Valproic Acid L-Carnitine & EXTRIP Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#06b6d4' }}>L-Carnitine: {result.ivCarnitineLoadMg} mg IV</span>
                <span style={{ color: result.extripHdMandated ? '#ef4444' : '#22c55e' }}>
                  EXTRIP HD: {result.extripHdMandated ? 'STAT HD' : 'No'}
                </span>
              </div>
              {result.vpaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('ALERT') || d.includes('TRAP') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('ALERT') ? '3px solid #ef4444' : '3px solid #06b6d4' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Calculate 100 mg/kg IV L-Carnitine load, EXTRIP HD threshold, and carbapenem interaction guardrails.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 26 HUB (PHASES 201–205)
// ============================================================================
export const CraoAmatoxinSeaNmdaVpaSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'crao' | 'amatoxin' | 'sea' | 'nmda' | 'vpa'>('crao');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          👁️ Suite 26: CRAO Eye Stroke, Amatoxin, Epidural Abscess, Anti-NMDA &amp; Valproic Acid (Phases 201–205)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          High-acuity neuro-ophthalmic, hepatotoxic, spinal-infectious, autoimmune, and EXTRIP toxicology guardrails.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'crao', label: '👁️ P201: CRAO Eye Stroke' },
            { id: 'amatoxin', label: '🍄 P202: Amatoxin Liver' },
            { id: 'sea', label: '🦴 P203: Epidural Abscess' },
            { id: 'nmda', label: '🧠 P204: Anti-NMDA Enceph' },
            { id: 'vpa', label: '⚗️ P205: Valproic Acid VHE' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #06b6d4' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#164e63' : '#1e293b',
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

      {activeSubTab === 'crao' && <CentralRetinalArteryOcclusionHub />}
      {activeSubTab === 'amatoxin' && <AmatoxinMushroomLiverHub />}
      {activeSubTab === 'sea' && <SpinalEpiduralAbscessHub />}
      {activeSubTab === 'nmda' && <AutoimmuneEncephalitisNmdaHub />}
      {activeSubTab === 'vpa' && <ValproicAcidCarnitineExtripHub />}
    </div>
  );
};
