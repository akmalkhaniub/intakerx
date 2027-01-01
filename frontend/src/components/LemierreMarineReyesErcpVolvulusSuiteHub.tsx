import React, { useState } from 'react';

// ============================================================================
// PHASE 221: LEMIERRES-SYNDROME-GUARD SUB-HUB
// ============================================================================
export const LemierresSyndromeGuardHub: React.FC = () => {
  const [recentPharyngitisWithLateralNeckPainFever, setPharyngitis] = useState<boolean>(true);
  const [ijvThrombosisOrCavitaryLungEmboli, setIjv] = useState<boolean>(true);
  const [cavernousSinusExtensionOrRefractoryBacteremia, setCavernous] = useState<boolean>(true);
  const [macrolideOrSoloCephalosporinOrdered, setMacro] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/lemierres-syndrome/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          recentPharyngitisWithLateralNeckPainFever,
          ijvThrombosisOrCavitaryLungEmboli,
          cavernousSinusExtensionOrRefractoryBacteremia,
          macrolideOrSoloCephalosporinOrdered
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
        <span>🦠</span> Phase 221: LEMIERRES-SYNDROME-GUARD (Fusobacterium Anaerobic Coverage Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={recentPharyngitisWithLateralNeckPainFever} onChange={e => setPharyngitis(e.target.checked)} />
              Pharyngitis + Lateral Neck Pain / Rigors
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={ijvThrombosisOrCavitaryLungEmboli} onChange={e => setIjv(e.target.checked)} />
              IJV Thrombosis / Cavitary Lung Emboli
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', cursor: 'pointer' }}>
              <input type="checkbox" checked={cavernousSinusExtensionOrRefractoryBacteremia} onChange={e => setCavernous(e.target.checked)} />
              Cavernous Sinus Extension / Refractory Sepsis
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={macrolideOrSoloCephalosporinOrdered} onChange={e => setMacro(e.target.checked)} />
              Macrolide / Solo Cephalosporin Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Lemierre\'s...' : 'Run Lemierre\'s Syndrome Anaerobic Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>Anaerobic Block: {result.anaerobicCoverageFailureBlock ? 'SWITCH ABX' : 'Safe'}</span>
                <span style={{ color: '#38bdf8' }}>Anticoag: {result.anticoagEscalationIndicated ? 'ESCALATE' : 'Abx Only'}</span>
              </div>
              {result.lemierresDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce beta-lactamase-stable anaerobic Fusobacterium coverage and cavernous sinus anticoagulation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 222: MARINE-NEUROTOXIN-ARBITRATOR SUB-HUB
// ============================================================================
export const MarineNeurotoxinArbitratorHub: React.FC = () => {
  const [pufferfishOrBlueRingOctopusParalysis, setTtx] = useState<boolean>(false);
  const [reefFishColdAllodyniaOrBradycardia, setCig] = useState<boolean>(true);
  const [darkMeatFishFlushingPepperyTaste, setScomb] = useState<boolean>(false);
  const [dehydratedOrHypotensivePresent, setDehyd] = useState<boolean>(true);
  const [ivMannitolOrderedBeforeRehydration, setMannitol] = useState<boolean>(true);
  const [trueIgeFishAllergyMislabeled, setMislabel] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/marine-neurotoxin/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          pufferfishOrBlueRingOctopusParalysis,
          reefFishColdAllodyniaOrBradycardia,
          darkMeatFishFlushingPepperyTaste,
          dehydratedOrHypotensivePresent,
          ivMannitolOrderedBeforeRehydration,
          trueIgeFishAllergyMislabeled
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
        <span>🌊</span> Phase 222: MARINE-NEUROTOXIN-ARBITRATOR (TTX / Ciguatera / Scombroid)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={pufferfishOrBlueRingOctopusParalysis} onChange={e => setTtx(e.target.checked)} />
              TTX: Pufferfish / Rapid Flaccid Paralysis
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', cursor: 'pointer' }}>
              <input type="checkbox" checked={reefFishColdAllodyniaOrBradycardia} onChange={e => setCig(e.target.checked)} />
              Ciguatera: Cold Allodynia / Bradycardia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={darkMeatFishFlushingPepperyTaste} onChange={e => setScomb(e.target.checked)} />
              Scombroid: Tuna / Flushing / Peppery Taste
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={dehydratedOrHypotensivePresent} onChange={e => setDehyd(e.target.checked)} />
              Dehydrated / Hypotensive Present
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={ivMannitolOrderedBeforeRehydration} onChange={e => setMannitol(e.target.checked)} />
              IV Mannitol Ordered Before Rehydration
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={trueIgeFishAllergyMislabeled} onChange={e => setMislabel(e.target.checked)} />
              Mislabeled as IgE Fish Allergy
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#06b6d4', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Arbitrating Marine Toxin...' : 'Run Marine Neurotoxin Arbitrator'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#06b6d4' }}>{result.likelyToxinSyndrome}</span>
                <span style={{ color: result.mannitolDehydrationBlock ? '#ef4444' : '#22c55e' }}>
                  Mannitol Guard: {result.mannitolDehydrationBlock ? 'HOLD' : 'Safe'}
                </span>
              </div>
              {result.marineDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #06b6d4' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Differentiate Tetrodotoxin, Ciguatera, and Scombroid and block dehydrated IV Mannitol.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 223: REYES-SYNDROME-ASPIRIN-GUARD SUB-HUB
// ============================================================================
export const ReyesSyndromeAspirinGuardHub: React.FC = () => {
  const [patientAgeYears, setAge] = useState<number>(9);
  const [viralIllnessInfluenzaOrVaricella, setViral] = useState<boolean>(true);
  const [kawasakiDiseaseConfirmed, setKawa] = useState<boolean>(false);
  const [salicylateOrPeptoBismolOrdered, setAsa] = useState<boolean>(true);
  const [acuteEncephalopathyWithHighAmmoniaNormalBili, setEnceph] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/reyes-syndrome/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientAgeYears,
          viralIllnessInfluenzaOrVaricella,
          kawasakiDiseaseConfirmed,
          salicylateOrPeptoBismolOrdered,
          acuteEncephalopathyWithHighAmmoniaNormalBili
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
        <span>👶</span> Phase 223: REYES-SYNDROME-ASPIRIN-GUARD (Salicylate Block &amp; PICU ICP)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>PATIENT AGE (years)</label>
            <input type="number" value={patientAgeYears} onChange={e => setAge(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={viralIllnessInfluenzaOrVaricella} onChange={e => setViral(e.target.checked)} />
              Influenza / Varicella / Viral Illness
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22c55e', cursor: 'pointer' }}>
              <input type="checkbox" checked={kawasakiDiseaseConfirmed} onChange={e => setKawa(e.target.checked)} />
              Kawasaki Disease Confirmed (Exception)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={salicylateOrPeptoBismolOrdered} onChange={e => setAsa(e.target.checked)} />
              Aspirin / Pepto-Bismol Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={acuteEncephalopathyWithHighAmmoniaNormalBili} onChange={e => setEnceph(e.target.checked)} />
              Encephalopathy + High NH3 + Normal Bili
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Reye\'s...' : 'Run Reye\'s Syndrome & Pediatric Salicylate Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#f97316' }}>PICU ICP Protocol: {result.icpAndHypoglycemiaProtocolMandated ? 'STAT' : 'No'}</span>
                <span style={{ color: result.pediatricSalicylateBlock ? '#ef4444' : '#22c55e' }}>
                  Salicylate: {result.pediatricSalicylateBlock ? 'BLOCKED' : 'Clear'}
                </span>
              </div>
              {result.reyesDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Block pediatric Aspirin/Pepto-Bismol in viral illness and trigger PICU D10W + ICP + IEM workup.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 224: POST-ERCP-PANCREATITIS-GUARD SUB-HUB
// ============================================================================
export const PostErcpPancreatitisGuardHub: React.FC = () => {
  const [highRiskPatientOrProcedure, setHighRisk] = useState<boolean>(true);
  const [nsaidAllergyOrActiveGiBleedOrSevereAki, setNoNsaid] = useState<boolean>(false);
  const [inadvertentPancreaticDuctCannulation, setPdWire] = useState<boolean>(true);
  const [oralNsaidOrderedInsteadOfRectal, setOralNsaid] = useState<boolean>(true);
  const [normalSalineOrderedInsteadOfLr, setNsFluid] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/post-ercp-pancreatitis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          highRiskPatientOrProcedure,
          nsaidAllergyOrActiveGiBleedOrSevereAki,
          inadvertentPancreaticDuctCannulation,
          oralNsaidOrderedInsteadOfRectal,
          normalSalineOrderedInsteadOfLr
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
        <span>🧪</span> Phase 224: POST-ERCP-PANCREATITIS-GUARD (Rectal Indomethacin &amp; LR Protocol)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={highRiskPatientOrProcedure} onChange={e => setHighRisk(e.target.checked)} />
              High-Risk ERCP (SOD / Prior PEP / Difficult)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={inadvertentPancreaticDuctCannulation} onChange={e => setPdWire(e.target.checked)} />
              Inadvertent PD Wire / Contrast Cannulation
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={nsaidAllergyOrActiveGiBleedOrSevereAki} onChange={e => setNoNsaid(e.target.checked)} />
              NSAID Allergy / GI Bleed / Severe AKI
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={oralNsaidOrderedInsteadOfRectal} onChange={e => setOralNsaid(e.target.checked)} />
              Oral NSAID Ordered Instead of Rectal
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={normalSalineOrderedInsteadOfLr} onChange={e => setNsFluid(e.target.checked)} />
              0.9% Normal Saline Ordered Instead of LR
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating PEP...' : 'Run Post-ERCP Pancreatitis Prophylaxis Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>Rectal Indo: {result.rectalIndomethacinMandated ? '100 mg STAT' : 'Contraindicated'}</span>
                <span style={{ color: '#38bdf8' }}>PD Stent: {result.prophylacticPdStentMandated ? '5-Fr MANDATED' : 'No'}</span>
              </div>
              {result.pepDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Mandate 100 mg Rectal Indomethacin, 5-Fr PD stent, and Lactated Ringer\'s to prevent necrotizing PEP.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 225: SIGMOID-VOLVULUS-GUARD SUB-HUB
// ============================================================================
export const SigmoidVolvulusGuardHub: React.FC = () => {
  const [coffeeBeanSignOrCtWhirlSign, setCoffee] = useState<boolean>(true);
  const [peritonitisOrFreeAirOrPneumatosisOrShock, setPerf] = useState<boolean>(true);
  const [flexibleSigmoidoscopyDetorsionOrdered, setScope] = useState<boolean>(true);
  const [blindRigidRectalTubeOrdered, setBlindTube] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/sigmoid-volvulus/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          coffeeBeanSignOrCtWhirlSign,
          peritonitisOrFreeAirOrPneumatosisOrShock,
          flexibleSigmoidoscopyDetorsionOrdered,
          blindRigidRectalTubeOrdered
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
        <span>🩺</span> Phase 225: SIGMOID-VOLVULUS-GUARD (Hartmann&apos;s Resection &amp; Blind-Tube Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={coffeeBeanSignOrCtWhirlSign} onChange={e => setCoffee(e.target.checked)} />
              Coffee-Bean X-Ray / CT Whirl Sign
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={peritonitisOrFreeAirOrPneumatosisOrShock} onChange={e => setPerf(e.target.checked)} />
              Peritonitis / Free Air / Pneumatosis / Shock
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={flexibleSigmoidoscopyDetorsionOrdered} onChange={e => setScope(e.target.checked)} />
              Flexible Sigmoidoscopy Detorsion Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={blindRigidRectalTubeOrdered} onChange={e => setBlindTube(e.target.checked)} />
              Blind Rigid Rectal Tube Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#22c55e', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Volvulus...' : 'Run Sigmoid Volvulus Decompression Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: result.statHartmannResectionMandated ? '#ef4444' : '#22c55e' }}>
                  {result.statHartmannResectionMandated ? 'STAT HARTMANN OR' : 'Flex Sig Detorsion'}
                </span>
                <span style={{ color: result.blindRectalTubeBlock ? '#ef4444' : '#38bdf8' }}>
                  Blind Tube: {result.blindRectalTubeBlock ? 'BLOCKED' : 'Clear'}
                </span>
              </div>
              {result.volvulusDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #22c55e' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce STAT Hartmann\'s for strangulated volvulus and block blind rectal tubes or necrotic endoscopy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 30 HUB (PHASES 221–225)
// ============================================================================
export const LemierreMarineReyesErcpVolvulusSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'lemierre' | 'marine' | 'reyes' | 'ercp' | 'volvulus'>('lemierre');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          🌊 Suite 30: Lemierre&apos;s, Marine Neurotoxins, Reye&apos;s, Post-ERCP &amp; Sigmoid Volvulus (Phases 221–225)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          30th Suite Milestone: Deterministic guardrails for anaerobic IJV thrombophlebitis, marine neurotoxins, pediatric salicylates, PEP prophylaxis, and volvulus decompression.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'lemierre', label: '🦠 P221: Lemierre\'s IJV' },
            { id: 'marine', label: '🌊 P222: Marine Toxins' },
            { id: 'reyes', label: '👶 P223: Reye\'s Aspirin' },
            { id: 'ercp', label: '🧪 P224: Post-ERCP PEP' },
            { id: 'volvulus', label: '🩺 P225: Sigmoid Volvulus' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #0ea5e9' : '1px solid #334155',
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

      {activeSubTab === 'lemierre' && <LemierresSyndromeGuardHub />}
      {activeSubTab === 'marine' && <MarineNeurotoxinArbitratorHub />}
      {activeSubTab === 'reyes' && <ReyesSyndromeAspirinGuardHub />}
      {activeSubTab === 'ercp' && <PostErcpPancreatitisGuardHub />}
      {activeSubTab === 'volvulus' && <SigmoidVolvulusGuardHub />}
    </div>
  );
};
