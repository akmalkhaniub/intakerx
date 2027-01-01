import React, { useState, useEffect, useRef } from 'react';
import { FileText, Play, CheckCircle2, ShieldCheck, Edit3, RefreshCw, Phone, Printer, Bell } from 'lucide-react';
import AmbientScribe from './AmbientScribe';
import FollowUpTracker from './FollowUpTracker';
import ImageGalleryViewer from './ImageGalleryViewer';
import ClinicalOrderBuilder from './ClinicalOrderBuilder';
import TelehealthRoom from './TelehealthRoom';
import WaitingRoomQueueManager from './WaitingRoomQueueManager';
import ClinicalTrialMatcher from './ClinicalTrialMatcher';
import CaseConferenceRoom from './CaseConferenceRoom';
import PriorAuthClaimBuilder from './PriorAuthClaimBuilder';
import DisasterModeBanner from './DisasterModeBanner';
import SpecializedTriageModule from './SpecializedTriageModule';
import { ComputerAssistedCoding } from './ComputerAssistedCoding';
import AntimicrobialPgxAdvisor from './AntimicrobialPgxAdvisor';
import ReferralManager from './ReferralManager';
import IpassRoundingSuite from './IpassRoundingSuite';
import { PopulationHealthDashboard } from './PopulationHealthDashboard';
import SepsisWatchdog from './SepsisWatchdog';
import RevCycleAppealsHub from './RevCycleAppealsHub';
import HospitalAtHomeCommand from './HospitalAtHomeCommand';
import { VoiceBiomarkersConsole } from './VoiceBiomarkersConsole';
import { TransferCenterHub } from './TransferCenterHub';
import { OperatingRoomHub } from './OperatingRoomHub';
import { InfectionControlHub } from './InfectionControlHub';
import { MedsToBedsCommand } from './MedsToBedsCommand';
import { GenomicTumorBoard } from './GenomicTumorBoard';
import { BehavioralHealthCommand } from './BehavioralHealthCommand';
import { IcuShockNavigator } from './IcuShockNavigator';
import { CdiCommandHub } from './CdiCommandHub';
import { OrganMatchHub } from './OrganMatchHub';
import { ObstetricCommandHub } from './ObstetricCommandHub';
import { CleanroomCompoundingHub } from './CleanroomCompoundingHub';
import { CodeStrokeHub } from './CodeStrokeHub';
import { HemoSurgeCommand } from './HemoSurgeCommand';
import { CathAlertHub } from './CathAlertHub';
import { McsHub } from './McsHub';
import { TraumaOneHub } from './TraumaOneHub';
import { NrpSafeHub } from './NrpSafeHub';
import { AirwayCodeHub } from './AirwayCodeHub';
import { ToxAlertHub } from './ToxAlertHub';
import { CrrtNavigatorHub } from './CrrtNavigatorHub';
import { TheranosticsHub } from './TheranosticsHub';
import { HemoSwanHub } from './HemoSwanHub';
import { SpineAlertHub } from './SpineAlertHub';
import { CbrneTriageHub } from './CbrneTriageHub';
import { HbotSafeHub } from './HbotSafeHub';
import { LiverAliveHub } from './LiverAliveHub';
import { CdsHooksHub } from './CdsHooksHub';
import { TeleIcuHub } from './TeleIcuHub';
import { NeuroCritHub } from './NeuroCritHub';
import { CellShieldHub } from './CellShieldHub';
import { EcprCommandHub } from './EcprCommandHub';
import { TwinOrchestraHub } from './TwinOrchestraHub';
import { VascularLimbHub } from './VascularLimbHub';
import { MetabolicKetoHub } from './MetabolicKetoHub';
import { CoagRotemHub } from './CoagRotemHub';
import { RoundingHudHub } from './RoundingHudHub';
import { PancreasAlertHub } from './PancreasAlertHub';
import { PheresisCmdHub } from './PheresisCmdHub';
import { VadPulseHub } from './VadPulseHub';
import { ComfortCareHub } from './ComfortCareHub';
import { CodeNavigatorHub } from './CodeNavigatorHub';
import { PneumoDrainHub } from './PneumoDrainHub';
import { StatusPulmoHub } from './StatusPulmoHub';
import { AortaCodeHub } from './AortaCodeHub';
import { GraftPulseHub } from './GraftPulseHub';
import { RejectGuardHub } from './RejectGuardHub';
import { ImmunoTdmHub } from './ImmunoTdmHub';
import { ProphylaxRxHub } from './ProphylaxRxHub';
import { NeoVentHub } from './NeoVentHub';
import { CongenitalHeartHub } from './CongenitalHeartHub';
import { PphnResidualHub } from './PphnResidualHub';
import { SurgNeoHub } from './SurgNeoHub';
import { IcpCrisisHub } from './IcpCrisisHub';
import { SubarachNavHub } from './SubarachNavHub';
import { StatusEpilepticusHub } from './StatusEpilepticusHub';
import { SpinalCordHub } from './SpinalCordHub';
import { MaternalCodeHub } from './MaternalCodeHub';
import { PreeclampsiaShieldHub } from './PreeclampsiaShieldHub';
import { ObHemorrhageHub } from './ObHemorrhageHub';
import { BurnResusHub } from './BurnResusHub';
import { CenturyOrchestratorHub } from './CenturyOrchestratorHub';
import { IcuSimulatorHub } from './IcuSimulatorHub';
import { FhirCdsHub } from './FhirCdsHub';
import { AmbientCodeHub } from './AmbientCodeHub';
import { ExtremeMedicineSuiteHub } from './ExtremeMedicineSuiteHub';
import { SpaceMedicineSuiteHub } from './SpaceMedicineSuiteHub';
import { ClosedLoopIcuSuiteHub } from './ClosedLoopIcuSuiteHub';
import { PrecisionGovernanceSuiteHub } from './PrecisionGovernanceSuiteHub';
import { SpecialtyCriticalCareSuiteHub } from './SpecialtyCriticalCareSuiteHub';
import { TraumaMicrovascularSuiteHub } from './TraumaMicrovascularSuiteHub';
import { CardiothoracicMcsSuiteHub } from './CardiothoracicMcsSuiteHub';
import { EndocrineHyperthermiaOncoSuiteHub } from './EndocrineHyperthermiaOncoSuiteHub';
import { VascularPortalDermObSuiteHub } from './VascularPortalDermObSuiteHub';
import { ToxNstiOphthSuiteHub } from './ToxNstiOphthSuiteHub';
import { RareEmergenciesSuiteHub } from './RareEmergenciesSuiteHub';
import { NeuroToxEnvHemeSuiteHub } from './NeuroToxEnvHemeSuiteHub';
import { CardiotoxHypoCoagGbsSuiteHub } from './CardiotoxHypoCoagGbsSuiteHub';
import { ToxEndoOrthoNutrSuiteHub } from './ToxEndoOrthoNutrSuiteHub';
import { AntidotesHrsPedsSuiteHub } from './AntidotesHrsPedsSuiteHub';
import { IronHyperkHitGlaucomaBotulismSuiteHub } from './IronHyperkHitGlaucomaBotulismSuiteHub';
import { PheoInhSulfWernickeMtxSuiteHub } from './PheoInhSulfWernickeMtxSuiteHub';
import { HyponaHfIeColchEpiSuiteHub } from './HyponaHfIeColchEpiSuiteHub';
import { BrugadaLeukoSympPriapismRabiesSuiteHub } from './BrugadaLeukoSympPriapismRabiesSuiteHub';
import { CesBoerhaaveMalaGcaItbSuiteHub } from './CesBoerhaaveMalaGcaItbSuiteHub';
import { CraoAmatoxinSeaNmdaVpaSuiteHub } from './CraoAmatoxinSeaNmdaVpaSuiteHub';
import { EctopicTheoSvcLudwigsParaquatSuiteHub } from './EctopicTheoSvcLudwigsParaquatSuiteHub';
import { CvstLeadPpcmSbpTraliSuiteHub } from './CvstLeadPpcmSbpTraliSuiteHub';
import { MegacolonPorphyriaTetanusAltitudeIntussusSuiteHub } from './MegacolonPorphyriaTetanusAltitudeIntussusSuiteHub';
import { LemierreMarineReyesErcpVolvulusSuiteHub } from './LemierreMarineReyesErcpVolvulusSuiteHub';

interface ClinicianDashboardProps {
  backendUrl: string;
}

export default function ClinicianDashboard({ backendUrl }: ClinicianDashboardProps) {
  // Auth Simulation State
  const [token, setToken] = useState<string>(localStorage.getItem('intakerx_clinician_token') || '');
  const [clinician, setClinician] = useState<any>(JSON.parse(localStorage.getItem('intakerx_clinician_user') || 'null'));
  const [email, setEmail] = useState('dr.smith@clinic.com');
  const [password, setPassword] = useState('admin2026');
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Dashboard Data State
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [sessionDetail, setSessionDetail] = useState<any | null>(null);
  
  // SOAP Edit State
  const [editChiefComplaint, setEditChiefComplaint] = useState('');
  const [editHpi, setEditHpi] = useState('');
  const [editPastHistory, setEditPastHistory] = useState('');
  const [editAllergies, setEditAllergies] = useState<string[]>([]);
  const [editMeds, setEditMeds] = useState<any[]>([]);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // FHIR Export State
  const [showFhirModal, setShowFhirModal] = useState(false);
  const [fhirContent, setFhirContent] = useState('');
  const [fhirFormat, setFhirFormat] = useState<'json' | 'xml'>('json');
  const [isExporting, setIsExporting] = useState(false);

  // Clinical Decision Support State
  const [interactions, setInteractions] = useState<any[]>([]);
  const [isCheckingInteractions, setIsCheckingInteractions] = useState(false);
  const [cdsTab, setCdsTab] = useState<'alerts' | 'graph' | 'differential' | 'photos'>('alerts');
  const [differentialData, setDifferentialData] = useState<any | null>(null);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isLoadingDifferential, setIsLoadingDifferential] = useState<boolean>(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Active Telephony Call Monitor State
  const [activeCalls, setActiveCalls] = useState<any[]>([]);
  const [bargeInText, setBargeInText] = useState('');
  const [isSendingBargeIn, setIsSendingBargeIn] = useState(false);

  // Longitudinal patient history state for SVG trend charting
  const [patientHistory, setPatientHistory] = useState<any[]>([]);

  // Security Observability States
  const [currentTab, setCurrentTab] = useState<'workspace' | 'security' | 'analytics' | 'ehr_sandbox' | 'ambient_scribe' | 'followup_tracker' | 'orders' | 'telehealth' | 'waiting_room' | 'trials' | 'conference' | 'billing_prior_auth' | 'specialized_triage' | 'cac_coding' | 'antimicrobial_pgx' | 'referrals' | 'ipass_rounding' | 'population_health' | 'sepsis_watchdog' | 'revcycle_appeals' | 'hospital_at_home' | 'voice_biomarkers' | 'transfer_center' | 'perioperative' | 'infection_control' | 'meds_to_beds' | 'genomic_tumor_board' | 'behavioral_health' | 'icu_shock' | 'autonomous_cdi' | 'organ_transplant' | 'labor_delivery' | 'cleanroom_compounding' | 'code_stroke' | 'hemo_surge' | 'cath_alert' | 'mcs_hub' | 'trauma_one' | 'nrp_safe' | 'airway_code' | 'tox_alert' | 'crrt_navigator' | 'theranostics' | 'hemo_swan' | 'spine_alert' | 'cbrne_triage' | 'hbot_safe' | 'liver_alive' | 'cds_hooks' | 'tele_icu' | 'neuro_crit' | 'cell_shield' | 'ecpr_command' | 'twin_orchestra' | 'vascular_limb' | 'metabolic_keto' | 'coag_rotem' | 'rounding_hud' | 'pancreas_alert' | 'pheresis_cmd' | 'vad_pulse' | 'comfort_care' | 'code_navigator' | 'pneumo_drain' | 'status_pulmo' | 'aorta_code' | 'graft_pulse' | 'reject_guard' | 'immuno_tdm' | 'prophylax_rx' | 'neo_vent' | 'congenital_heart' | 'pphn_residual' | 'surg_neo' | 'icp_crisis' | 'subarach_nav' | 'status_epilepticus' | 'spinal_cord' | 'maternal_code' | 'preeclampsia_shield' | 'ob_hemorrhage' | 'burn_resus' | 'century_orchestrator' | 'icu_simulator' | 'fhir_cds_gateway' | 'ambient_code' | 'extreme_medicine' | 'space_medicine' | 'closed_loop_icu' | 'precision_governance' | 'specialty_critical_care' | 'trauma_microvascular' | 'cardiothoracic_mcs' | 'endocrine_hyperthermia_onco' | 'vascular_portal_derm_ob' | 'tox_nsti_ophth' | 'rare_emergencies' | 'neuro_tox_env_heme' | 'cardiotox_hypo_coag_gbs' | 'tox_endo_ortho_nutr' | 'antidotes_hrs_peds' | 'iron_hyperk_hit_glaucoma_botulism' | 'pheo_inh_sulf_wernicke_mtx' | 'hypona_hf_ie_colch_epi' | 'brugada_leuko_symp_priapism_rabies' | 'ces_boerhaave_mala_gca_itb' | 'crao_amatoxin_sea_nmda_vpa' | 'ectopic_theo_svc_ludwigs_paraquat' | 'cvst_lead_ppcm_sbp_trali' | 'megacolon_porphyria_tetanus_altitude_intussus' | 'lemierre_marine_reyes_ercp_volvulus'>('workspace');
  const [securityData, setSecurityData] = useState<any>(null);
  const [isLoadingSecurity, setIsLoadingSecurity] = useState<boolean>(false);

  // Analytics Dashboard States
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState<boolean>(false);

  // EHR Integration Sandbox States
  const [ehrTransactions, setEhrTransactions] = useState<any[]>([]);
  const [isLoadingEhr, setIsLoadingEhr] = useState<boolean>(false);
  const [selectedEhrTarget, setSelectedEhrTarget] = useState<'Epic Systems' | 'Cerner Millennium' | 'AthenaHealth'>('Epic Systems');
  const [selectedEhrProtocol, setSelectedEhrProtocol] = useState<'FHIR_R4' | 'HL7_V2'>('FHIR_R4');
  const [selectedEhrSessionId, setSelectedEhrSessionId] = useState<string>('');
  const [selectedPayloadModal, setSelectedPayloadModal] = useState<any | null>(null);
  const [isSyncingEhr, setIsSyncingEhr] = useState<boolean>(false);
  const [isDispatchingWebhook, setIsDispatchingWebhook] = useState<boolean>(false);

  // Push Notification States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(0);
  const [showNotifMenu, setShowNotifMenu] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<any | null>(null);

  // Vitals Telemetry Playback Slider State
  const [playbackIndex, setPlaybackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  // Discharge summary state
  const [dischargeSummary, setDischargeSummary] = useState<string>('');
  const [isGeneratingDischarge, setIsGeneratingDischarge] = useState<boolean>(false);

  // Care gaps state
  const [careGaps, setCareGaps] = useState<any[]>([]);

  // Print Summary Attestation States
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [attestSoap, setAttestSoap] = useState(false);
  const [attestTimeline, setAttestTimeline] = useState(false);
  const [attestCds, setAttestCds] = useState(false);
  const [isSigned, setIsSigned] = useState(false);

  // Clinical Copilot state
  const [copilotQuery, setCopilotQuery] = useState('');
  const [copilotHistory, setCopilotHistory] = useState<Array<{ sender: 'user' | 'copilot', text: string, citations?: any[] }>>([]);
  const [isCopilotLoading, setIsCopilotLoading] = useState(false);
  const [showCopilotSidebar, setShowCopilotSidebar] = useState(false);

  // Sync token to storage
  useEffect(() => {
    if (token) {
      localStorage.setItem('intakerx_clinician_token', token);
      localStorage.setItem('intakerx_clinician_user', JSON.stringify(clinician));
      loadSessionsList();
    } else {
      localStorage.removeItem('intakerx_clinician_token');
      localStorage.removeItem('intakerx_clinician_user');
      setSessions([]);
      setSelectedSessionId('');
      setSessionDetail(null);
    }
  }, [token]);

  // Periodic polling for status changes (every 5 seconds)
  useEffect(() => {
    let interval: any;
    if (token) {
      interval = setInterval(() => {
        loadSessionsList();
        if (selectedSessionId) {
          loadSessionDetails(selectedSessionId, false); // silent refresh
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [token, selectedSessionId]);

  // Poll active voice telephony calls
  useEffect(() => {
    let activeCallInterval: any;
    if (token) {
      const fetchActiveCalls = async () => {
        try {
          const res = await fetch(`${backendUrl}/api/clinician/active-calls`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setActiveCalls(data.activeCalls || []);
          }
        } catch (err) {
          console.error('Failed to poll active calls:', err);
        }
      };
      fetchActiveCalls();
      activeCallInterval = setInterval(fetchActiveCalls, 3000);
    }
    return () => clearInterval(activeCallInterval);
  }, [token]);

  // Handle auditory clinical alarms for telemetry distress
  useEffect(() => {
    const playAlertSound = () => {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (e) {
        console.error('AudioContext alarm error:', e);
      }
    };

    const hasAlarm = activeCalls.some(c => c.vitals && (c.vitals.spo2 < 92 || c.vitals.heartRate > 130));
    if (hasAlarm) {
      playAlertSound();
    }
  }, [activeCalls]);

  // Vitals Telemetry Playback Slider animation loop
  useEffect(() => {
    let timer: any;
    if (isPlaying && sessionDetail?.vitals && sessionDetail.vitals.length > 0) {
      const intervalMs = Math.max(100, 1000 / playbackSpeed);
      timer = setInterval(() => {
        setPlaybackIndex((prev) => {
          if (prev >= sessionDetail.vitals.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
    }
    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, sessionDetail]);

  // Auth Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: 'clinician' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed.');

      setToken(data.token);
      setClinician(data.user);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Data Fetching
  const loadSessionsList = async () => {
    try {
      const res = await fetch(`${backendUrl}/api/intake/sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setSessions(data);
    } catch (err) {
      console.error('Failed to load sessions list:', err);
    }
  };

  const loadSecurityDetails = async () => {
    setIsLoadingSecurity(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/security-details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSecurityData(data);
      }
    } catch (err) {
      console.error('Failed to load security details:', err);
    } finally {
      setIsLoadingSecurity(false);
    }
  };

  useEffect(() => {
    if (token && currentTab === 'security') {
      loadSecurityDetails();
      const interval = setInterval(loadSecurityDetails, 10000); // refresh every 10s
      return () => clearInterval(interval);
    }
  }, [token, currentTab]);

  const loadAnalytics = async () => {
    setIsLoadingAnalytics(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalyticsData(data);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    if (token && currentTab === 'analytics') {
      loadAnalytics();
    }
  }, [token, currentTab]);

  const loadEhrTransactions = async () => {
    setIsLoadingEhr(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/ehr/transactions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEhrTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load EHR transactions:', err);
    } finally {
      setIsLoadingEhr(false);
    }
  };

  useEffect(() => {
    if (token && currentTab === 'ehr_sandbox') {
      loadEhrTransactions();
    }
  }, [token, currentTab]);

  const handleSimulateEhrSync = async () => {
    const targetSessionId = selectedEhrSessionId || (sessions.length > 0 ? sessions[0].id : null);
    if (!targetSessionId) {
      alert('Please select an active session to sync.');
      return;
    }

    setIsSyncingEhr(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/ehr/sync-simulate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sessionId: targetSessionId,
          targetEhr: selectedEhrTarget,
          protocol: selectedEhrProtocol
        })
      });
      if (res.ok) {
        const data = await res.json();
        setEhrTransactions(prev => [data.transaction, ...prev]);
        setSelectedPayloadModal(data.transaction);
      }
    } catch (err) {
      console.error('EHR sync simulation failed:', err);
    } finally {
      setIsSyncingEhr(false);
    }
  };

  const handleSimulateWebhook = async (eventType: 'bed_assigned' | 'lab_ready' | 'chart_cosigned') => {
    setIsDispatchingWebhook(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/ehr/webhook-simulate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          eventType,
          targetEhr: selectedEhrTarget
        })
      });
      if (res.ok) {
        const data = await res.json();
        setEhrTransactions(prev => [data.transaction, ...prev]);
      }
    } catch (err) {
      console.error('Webhook simulation failed:', err);
    } finally {
      setIsDispatchingWebhook(false);
    }
  };

  // Audio tone generator for incoming push alerts
  const playNotificationBeep = (severity: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      if (severity === 'critical') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.setValueAtTime(440, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      }
    } catch (e) {
      // Audio playback silently catches if browser policy blocks autoplay before interaction
    }
  };

  // SSE Stream Listener for real-time notifications
  useEffect(() => {
    if (!token) return;
    const streamUrl = `${backendUrl}/api/clinician/notifications/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(streamUrl);

    es.onmessage = (event) => {
      try {
        const notif = JSON.parse(event.data);
        if (notif.type === 'connected') return;

        setNotifications(prev => [notif, ...prev].slice(0, 40));
        setUnreadNotifsCount(prev => prev + 1);
        setActiveToast(notif);
        playNotificationBeep(notif.severity);

        // Auto-refresh sessions list when a notification indicates patient change
        loadSessionsList();
      } catch (err) {
        console.error('Failed to parse SSE notification:', err);
      }
    };

    es.onerror = () => {
      // EventSource automatically retries connections
    };

    return () => {
      es.close();
    };
  }, [token]);

  // Auto-dismiss floating toast after 5 seconds
  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(() => setActiveToast(null), 5000);
    return () => clearTimeout(timer);
  }, [activeToast]);

  const loadSessionDetails = async (id: string, showLoadingSpinner = true) => {
    setCopilotQuery('');
    setCopilotHistory([]);
    setShowCopilotSidebar(false);
    setShowPrintModal(false);
    setAttestSoap(false);
    setAttestTimeline(false);
    setAttestCds(false);
    setIsSigned(false);
    setCdsTab('alerts');
    setHoveredNodeId(null);
    setSelectedNodeId(null);
    setPlaybackIndex(0);
    setIsPlaying(false);
    setPlaybackSpeed(1);
    if (showLoadingSpinner) setIsLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/intake/sessions/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSessionDetail(data);
      setSelectedSessionId(id);

      // Populate edit fields with summary data (fallback to defaults if summary not generated yet)
      const summary = data.summary?.summaryData || {};
      setEditChiefComplaint(summary.chiefComplaint || data.symptoms?.[0]?.name || '');
      setEditHpi(summary.historyOfPresentIllness || 'Chief complaint description: ' + (data.symptoms?.[0]?.name || 'Pending'));
      setEditPastHistory(summary.pastMedicalHistory || '');
      setEditAllergies(summary.allergies || []);
      setEditMeds(summary.medications || data.medications || []);
      setIsEditing(false);

      // Load active interactions
      await loadInteractions(id);
      await loadDifferentialDiagnosis(id);
      await loadAttachments(id);

      // Load patient history for symptom tracking charts
      if (data.session.patientId) {
        loadPatientHistory(data.session.patientId);
      }

      // Load discharge summary
      try {
        const dischargeRes = await fetch(`${backendUrl}/api/clinician/sessions/${id}/discharge`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (dischargeRes.ok) {
          const dischargeData = await dischargeRes.json();
          setDischargeSummary(dischargeData.dischargeSummary || '');
        } else {
          setDischargeSummary('');
        }
      } catch (e) {
        setDischargeSummary('');
      }

      // Load care gaps alerts
      try {
        const gapsRes = await fetch(`${backendUrl}/api/clinician/sessions/${id}/care-gaps`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (gapsRes.ok) {
          const gapsData = await gapsRes.json();
          setCareGaps(gapsData.alerts || []);
        } else {
          setCareGaps([]);
        }
      } catch (e) {
        setCareGaps([]);
      }
    } catch (err: any) {
      console.error(err);
      alert('Error loading session details: ' + err.message);
    } finally {
      if (showLoadingSpinner) setIsLoading(false);
    }
  };

  const loadInteractions = async (id: string) => {
    setIsCheckingInteractions(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${id}/interactions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setInteractions(data.alerts || []);
      }
    } catch (err) {
      console.error('Failed to load clinical interactions:', err);
    } finally {
      setIsCheckingInteractions(false);
    }
  };

  const loadDifferentialDiagnosis = async (sessionId: string) => {
    setIsLoadingDifferential(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${sessionId}/differential-diagnosis`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDifferentialData(data);
      }
    } catch (err) {
      console.error('Failed to load differential diagnosis:', err);
    } finally {
      setIsLoadingDifferential(false);
    }
  };

  const loadAttachments = async (sessionId: string) => {
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${sessionId}/attachments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAttachments(data);
      }
    } catch (err) {
      console.error('Failed to load attachments:', err);
    }
  };

  const loadPatientHistory = async (patientId: number) => {
    try {
      const res = await fetch(`${backendUrl}/api/clinician/patients/${patientId}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPatientHistory(data.history || []);
      }
    } catch (err) {
      console.error('Failed to load patient history:', err);
    }
  };

  const handleGenerateDischarge = async () => {
    setIsGeneratingDischarge(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${selectedSessionId}/discharge`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setDischargeSummary(data.dischargeSummary);
      } else {
        alert('Failed to generate discharge summary: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Generation error: ' + err.message);
    } finally {
      setIsGeneratingDischarge(false);
    }
  };

  const handleDownloadDischarge = () => {
    if (!dischargeSummary || !sessionDetail) return;
    const blob = new Blob([dischargeSummary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Discharge_Summary_${sessionDetail.session.patientName.replace(/\s+/g, '_')}_${sessionDetail.session.preferredLanguage}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef(false);
  const lastX = useRef(0);
  const lastY = useRef(0);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    lastX.current = clientX - rect.left;
    lastY.current = clientY - rect.top;
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;
    if ('touches' in e) {
      if (e.cancelable) e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const currentX = clientX - rect.left;
    const currentY = clientY - rect.top;

    ctx.beginPath();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(lastX.current, lastY.current);
    ctx.lineTo(currentX, currentY);
    ctx.stroke();

    lastX.current = currentX;
    lastY.current = currentY;
    setIsSigned(true);
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsSigned(false);
  };

  const handleSendCopilotQuery = async (queryText?: string) => {
    const textToSend = queryText || copilotQuery;
    if (!textToSend.trim()) return;

    const userMsg = { sender: 'user' as const, text: textToSend };
    setCopilotHistory(prev => [...prev, userMsg]);
    if (!queryText) setCopilotQuery('');
    
    setIsCopilotLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${selectedSessionId}/copilot/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query: textToSend })
      });
      const data = await res.json();
      if (res.ok) {
        setCopilotHistory(prev => [...prev, {
          sender: 'copilot' as const,
          text: data.answer,
          citations: data.citations
        }]);
      } else {
        setCopilotHistory(prev => [...prev, {
          sender: 'copilot' as const,
          text: `Error: ${data.error || 'Failed to get answer.'}`
        }]);
      }
    } catch (err: any) {
      setCopilotHistory(prev => [...prev, {
        sender: 'copilot' as const,
        text: `Connection failed: ${err.message}`
      }]);
    } finally {
      setIsCopilotLoading(false);
    }
  };

  const getSeverityScore = (severity: string | number): number => {
    if (typeof severity === 'number') return severity;
    if (!severity) return 0;
    const lower = String(severity).toLowerCase();
    if (lower === 'severe' || lower === 'high') return 9;
    if (lower === 'moderate' || lower === 'medium') return 6;
    if (lower === 'mild' || lower === 'low') return 3;
    const num = parseInt(lower, 10);
    return isNaN(num) ? 1 : num;
  };

  const getSessionMaxSeverity = (session: any): number => {
    if (!session.symptoms || session.symptoms.length === 0) return 0;
    return Math.max(...session.symptoms.map((s: any) => getSeverityScore(s.severity)));
  };

  // SOAP Save
  const handleSaveSummary = async () => {
    setIsSaving(true);
    try {
      const summaryData = {
        ...sessionDetail.summary?.summaryData,
        chiefComplaint: editChiefComplaint,
        historyOfPresentIllness: editHpi,
        pastMedicalHistory: editPastHistory,
        allergies: editAllergies,
        medications: editMeds,
        triageLevel: sessionDetail.session.triageLevel,
        triageRationale: sessionDetail.session.triageRationale,
        redFlagsIdentified: sessionDetail.symptoms.filter((s: any) => s.isRedFlag).map((s: any) => s.name)
      };

      const res = await fetch(`${backendUrl}/api/clinician/sessions/${selectedSessionId}/summary`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ summaryData })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error);
      }

      setIsEditing(false);
      await loadSessionDetails(selectedSessionId);
      await loadSessionsList();
    } catch (err: any) {
      alert('Save failed: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // EHR Sync Handoff
  const handleSyncToEHR = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${selectedSessionId}/sync`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error);
      }

      // Refresh to update sync status indicator
      await loadSessionDetails(selectedSessionId);
    } catch (err: any) {
      alert('Sync enqueue failed: ' + err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  // Send clinician override text to active voice session
  const handleSendBargeIn = async () => {
    if (!bargeInText.trim() || !selectedSessionId) return;
    setIsSendingBargeIn(true);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/active-calls/${selectedSessionId}/barge-in`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: bargeInText })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to send barge-in message.');
      }

      setBargeInText('');
      // Force refresh of details to show the updated dialogue log
      await loadSessionDetails(selectedSessionId, false);
    } catch (err: any) {
      alert('Barge-in failed: ' + err.message);
    } finally {
      setIsSendingBargeIn(false);
    }
  };

  // FHIR Export Handlers
  const handleExportFhir = async (format: 'json' | 'xml') => {
    setIsExporting(true);
    setFhirFormat(format);
    try {
      const res = await fetch(`${backendUrl}/api/clinician/sessions/${selectedSessionId}/fhir?format=${format}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to export FHIR bundle.');
      }

      if (format === 'json') {
        const data = await res.json();
        setFhirContent(JSON.stringify(data, null, 2));
      } else {
        const text = await res.text();
        setFhirContent(text);
      }
      setShowFhirModal(true);
    } catch (err: any) {
      alert('FHIR export failed: ' + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadFhirFile = () => {
    const mimeType = fhirFormat === 'json' ? 'application/fhir+json' : 'application/fhir+xml';
    const blob = new Blob([fhirContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fhir-bundle-${selectedSessionId}.${fhirFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(fhirContent);
    alert('Copied to clipboard!');
  };

  // Helpers for text diff indicators
  const renderFieldDiff = (fieldKey: string, currentValue: string) => {
    const original = sessionDetail?.summary?.summaryData?.[fieldKey] || '';
    if (currentValue === original) return null;
    return (
      <div style={styles.diffPanel}>
        <span style={styles.diffHeader}>Clinician Edit Preview:</span>
        <div style={styles.diffComparison}>
          <div style={styles.diffDeleted}>- {original || '(empty)'}</div>
          <div style={styles.diffAdded}>+ {currentValue}</div>
        </div>
      </div>
    );
  };

  const renderDifferentialDiagnosis = () => {
    if (isLoadingDifferential) {
      return (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
          <RefreshCw className="pulse-red" size={24} color="#a855f7" style={{ marginBottom: '8px' }} />
          <div>Computing AI differential diagnosis & clinical reasoning matrix...</div>
        </div>
      );
    }

    const candidates = differentialData?.candidates || [];
    if (candidates.length === 0) {
      return (
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
          No differential diagnosis candidates computed for this encounter.
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left', marginTop: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Ranked by Bayesian probability & clinical feature correlation:
          </span>
          <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 'bold' }}>
            ● RAG Protocol Matching Active
          </span>
        </div>

        {candidates.map((c: any) => {
          const isHighProb = c.probability >= 70;
          const isMedProb = c.probability >= 40 && c.probability < 70;
          const probColor = isHighProb ? '#10b981' : isMedProb ? '#f59e0b' : '#64748b';
          const urgencyColor = c.urgency === 'emergency' ? '#ef4444' : c.urgency === 'urgent' ? '#f59e0b' : '#10b981';

          return (
            <div
              key={c.rank}
              style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: `1px solid ${isHighProb ? 'rgba(16, 185, 129, 0.3)' : 'var(--glass-border)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(168, 85, 247, 0.2)',
                    color: '#c084fc',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {c.rank}
                  </span>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'white' }}>{c.condition}</strong>
                    <span style={{
                      marginLeft: '8px',
                      fontSize: '10px',
                      fontFamily: 'monospace',
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      color: '#94a3b8',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}>
                      ICD-10: {c.icd10}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{
                    fontSize: '9px',
                    fontWeight: 'bold',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: c.urgency === 'emergency' ? 'rgba(239, 68, 68, 0.2)' : c.urgency === 'urgent' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: urgencyColor
                  }}>
                    {c.urgency.toUpperCase()}
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: probColor, fontFamily: 'monospace' }}>
                    {c.probability}%
                  </span>
                </div>
              </div>

              {/* Probability Bar */}
              <div style={{ width: '100%', height: '4px', backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${c.probability}%`, height: '100%', backgroundColor: probColor, borderRadius: '2px', transition: 'width 0.4s' }}></div>
              </div>

              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                {c.rationale}
              </p>

              {/* Supporting Evidence Chips */}
              {c.supportingEvidence && c.supportingEvidence.length > 0 && (
                <div>
                  <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Supporting Findings:</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {c.supportingEvidence.map((ev: string, i: number) => (
                      <span key={i} style={{ fontSize: '9px', backgroundColor: 'rgba(59, 130, 246, 0.12)', color: '#60a5fa', padding: '2px 6px', borderRadius: '4px' }}>
                        ✓ {ev}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Rule-Out Workup Checklist */}
              {c.ruleOutCriteria && c.ruleOutCriteria.length > 0 && (
                <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.25)', padding: '8px', borderRadius: '6px' }}>
                  <span style={{ fontSize: '10px', color: '#f59e0b', fontWeight: 'bold', display: 'block', marginBottom: '3px' }}>
                    Recommended Confirmatory Workup:
                  </span>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '10px', color: 'var(--text-main)', lineHeight: '1.4' }}>
                    {c.ruleOutCriteria.map((ro: string, i: number) => (
                      <li key={i}>{ro}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setEditHpi(prev => prev + `\n\n[Differential Diagnosis]: ${c.condition} (${c.icd10}) - Probability: ${c.probability}%\n[Plan / Rule-Out Workup]: ${c.ruleOutCriteria.join('; ')}`);
                  setIsEditing(true);
                  alert(`Added "${c.condition}" and confirmatory workup into SOAP note!`);
                }}
                style={{
                  alignSelf: 'flex-end',
                  background: 'rgba(168, 85, 247, 0.1)',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                  color: '#c084fc',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                + Accept into SOAP Note
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  const renderCDSGraph = () => {
    if (!sessionDetail) return null;

    // 1. Normalize medications and allergies
    const graphMeds = editMeds.map((m: any) => {
      const name = typeof m === 'string' ? m : m.name || '';
      return { id: `med-${name.toLowerCase().trim()}`, label: name, type: 'med' as const };
    }).filter(n => n.label.trim() !== '');

    const graphAllergies = editAllergies.map((allergy: any) => {
      const name = typeof allergy === 'string' ? allergy : allergy.name || '';
      return { id: `allergy-${name.toLowerCase().trim()}`, label: name, type: 'allergy' as const };
    }).filter(n => n.label.trim() !== '');

    // Eliminate duplicates by id
    const seenIds = new Set<string>();
    const allNodes: Array<{ id: string; label: string; type: 'med' | 'allergy' }> = [];
    [...graphMeds, ...graphAllergies].forEach(n => {
      if (!seenIds.has(n.id)) {
        seenIds.add(n.id);
        allNodes.push(n);
      }
    });

    if (allNodes.length === 0) {
      return (
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
          No active medications or allergies logged for this patient.
        </div>
      );
    }

    // 2. Identify links from interactions list
    const findMedNode = (itemName: string) => {
      const itemLower = itemName.toLowerCase().trim();
      return graphMeds.find(n => n.label.toLowerCase().includes(itemLower) || itemLower.includes(n.label.toLowerCase()));
    };

    const findAllergyNode = (itemName: string) => {
      const itemLower = itemName.toLowerCase().trim();
      return graphAllergies.find(n => n.label.toLowerCase().includes(itemLower) || itemLower.includes(n.label.toLowerCase()));
    };

    const graphLinks: Array<{ source: string; target: string; alert: any; key: string }> = [];
    const conflictingNodeIds = new Set<string>();

    interactions.forEach((alert) => {
      if (alert.ruleType === 'drug_drug') {
        const srcNode = findMedNode(alert.triggerItem);
        const tgtNode = findMedNode(alert.conflictItem);
        if (srcNode && tgtNode) {
          graphLinks.push({
            source: srcNode.id,
            target: tgtNode.id,
            alert,
            key: `${srcNode.id}-${tgtNode.id}`
          });
          conflictingNodeIds.add(srcNode.id);
          conflictingNodeIds.add(tgtNode.id);
        }
      } else if (alert.ruleType === 'drug_allergy') {
        const srcNode = findMedNode(alert.triggerItem);
        const tgtNode = findAllergyNode(alert.conflictItem);
        if (srcNode && tgtNode) {
          graphLinks.push({
            source: srcNode.id,
            target: tgtNode.id,
            alert,
            key: `${srcNode.id}-${tgtNode.id}`
          });
          conflictingNodeIds.add(srcNode.id);
          conflictingNodeIds.add(tgtNode.id);
        }
      }
    });

    // 3. Arrange nodes in a circular layout
    const CX = 225;
    const CY = 120;
    const radius = 75;
    const nodesWithCoords = allNodes.map((node, idx) => {
      const angle = (idx / allNodes.length) * 2 * Math.PI - Math.PI / 2; // Start from top
      const x = CX + radius * Math.cos(angle);
      const y = CY + radius * Math.sin(angle);
      const isConflicting = conflictingNodeIds.has(node.id);
      return { ...node, x, y, isConflicting };
    });

    const coordsMap: Record<string, { x: number; y: number }> = {};
    nodesWithCoords.forEach(n => {
      coordsMap[n.id] = { x: n.x, y: n.y };
    });

    const isHoverActive = hoveredNodeId !== null;
    const hoveredNode = nodesWithCoords.find(n => n.id === hoveredNodeId);
    
    const connectedToHovered = new Set<string>();
    if (hoveredNode) {
      connectedToHovered.add(hoveredNode.id);
      graphLinks.forEach(l => {
        if (l.source === hoveredNode.id) connectedToHovered.add(l.target);
        if (l.target === hoveredNode.id) connectedToHovered.add(l.source);
      });
    }

    const getLinkStyle = (link: any) => {
      const isHigh = link.alert.severity === 'high';
      const color = isHigh ? '#ef4444' : '#f59e0b';
      let opacity = 0.85;
      if (isHoverActive) {
        const isRelated = link.source === hoveredNodeId || link.target === hoveredNodeId;
        opacity = isRelated ? 1.0 : 0.15;
      }
      return {
        stroke: color,
        strokeWidth: isHoverActive && (link.source === hoveredNodeId || link.target === hoveredNodeId) ? 4.5 : 3,
        opacity,
        transition: 'all 0.2s ease'
      };
    };

    const getNodeStyle = (node: any) => {
      let opacity = 1.0;
      if (isHoverActive) {
        opacity = connectedToHovered.has(node.id) ? 1.0 : 0.25;
      }
      return {
        opacity,
        transition: 'all 0.25s ease',
        cursor: 'pointer'
      };
    };

    const activeDetailId = selectedNodeId || hoveredNodeId;
    const activeDetailNode = nodesWithCoords.find(n => n.id === activeDetailId);
    const activeDetailAlerts = activeDetailNode 
      ? graphLinks.filter(l => l.source === activeDetailNode.id || l.target === activeDetailNode.id).map(l => l.alert)
      : [];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{
          position: 'relative',
          backgroundColor: '#090d16',
          border: '1px solid var(--glass-border)',
          borderRadius: '8px',
          overflow: 'hidden',
          padding: '10px'
        }}>
          <svg viewBox="0 0 450 240" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
            <defs>
              <filter id="glow-red-node" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-amber-node" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="grad-med-safe" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
              <linearGradient id="grad-allergy-safe" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#581c87" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
              <linearGradient id="grad-conflict-high" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7f1d1d" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
              <linearGradient id="grad-conflict-mod" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>

            <circle cx={CX} cy={CY} r={radius} fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="1" strokeDasharray="3 3" />
            
            {graphLinks.length === 0 && graphMeds.length > 1 && (
              <path
                d={graphMeds.map((m, i) => {
                  const coord = coordsMap[m.id];
                  if (!coord) return '';
                  return `${i === 0 ? 'M' : 'L'} ${coord.x} ${coord.y}`;
                }).join(' ') + ' Z'}
                fill="none"
                stroke="rgba(16, 185, 129, 0.12)"
                strokeWidth="1.5"
                strokeDasharray="2 3"
              />
            )}

            {graphLinks.map((link) => {
              const p1 = coordsMap[link.source];
              const p2 = coordsMap[link.target];
              if (!p1 || !p2) return null;
              const style = getLinkStyle(link);
              const isHigh = link.alert.severity === 'high';
              const filterId = isHigh ? 'url(#glow-red-node)' : 'url(#glow-amber-node)';
              return (
                <g key={link.key}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={style.stroke}
                    strokeWidth={style.strokeWidth + 4}
                    opacity={style.opacity * 0.4}
                    filter={filterId}
                  />
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={style.stroke}
                    strokeWidth={style.strokeWidth}
                    opacity={style.opacity}
                    strokeDasharray={link.alert.severity === 'high' ? undefined : '5 3'}
                  />
                </g>
              );
            })}

            {nodesWithCoords.map((node) => {
              const style = getNodeStyle(node);
              const isSelected = selectedNodeId === node.id;
              let gradId = node.type === 'med' ? 'url(#grad-med-safe)' : 'url(#grad-allergy-safe)';
              let strokeColor = node.type === 'med' ? '#60a5fa' : '#c084fc';
              let filterUrl = undefined;

              if (node.isConflicting) {
                const nodeAlerts = graphLinks.filter(l => l.source === node.id || l.target === node.id);
                const hasHigh = nodeAlerts.some(l => l.alert.severity === 'high');
                gradId = hasHigh ? 'url(#grad-conflict-high)' : 'url(#grad-conflict-mod)';
                strokeColor = hasHigh ? '#ef4444' : '#f59e0b';
                filterUrl = hasHigh ? 'url(#glow-red-node)' : 'url(#glow-amber-node)';
              }

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  style={style}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                >
                  {isSelected && (
                    <circle
                      r="21"
                      fill="none"
                      stroke="#a855f7"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                  )}
                  {node.isConflicting && (
                    <circle
                      r="18"
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="1.5"
                      className="pulse-red-ring"
                      opacity="0.6"
                    />
                  )}
                  <circle
                    r="13"
                    fill={gradId}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    filter={filterUrl}
                  />
                  <text
                    y="3"
                    fill="white"
                    fontSize="9px"
                    fontWeight="bold"
                    textAnchor="middle"
                    style={{ userSelect: 'none', pointerEvents: 'none' }}
                  >
                    {node.type === 'med' ? '💊' : '🛡️'}
                  </text>
                  <text
                    y={node.y > CY ? 24 : -18}
                    fill={isSelected ? '#c084fc' : node.isConflicting ? strokeColor : '#94a3b8'}
                    fontSize="9px"
                    fontWeight={isSelected || node.isConflicting ? 'bold' : 'normal'}
                    textAnchor="middle"
                    style={{ userSelect: 'none', pointerEvents: 'none' }}
                  >
                    {node.label.length > 13 ? node.label.substring(0, 11) + '..' : node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredNode && (
            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '8px',
              right: '8px',
              backgroundColor: 'rgba(9, 13, 22, 0.95)',
              border: `1px solid ${hoveredNode.isConflicting ? '#ef4444' : 'var(--glass-border)'}`,
              borderRadius: '6px',
              padding: '6px 10px',
              fontSize: '11px',
              color: 'white',
              textAlign: 'left',
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
              pointerEvents: 'none',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: '1px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', color: hoveredNode.type === 'med' ? '#60a5fa' : '#c084fc' }}>
                  {hoveredNode.type === 'med' ? 'Medication' : 'Allergen'}: {hoveredNode.label}
                </span>
                <span style={{
                  fontSize: '8px',
                  padding: '1px 3px',
                  borderRadius: '2px',
                  backgroundColor: hoveredNode.isConflicting ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  color: hoveredNode.isConflicting ? '#ef4444' : '#10b981'
                }}>
                  {hoveredNode.isConflicting ? 'WARNING' : 'CLEAR'}
                </span>
              </div>
              <span style={{ color: '#94a3b8', fontSize: '9px' }}>
                {hoveredNode.isConflicting 
                  ? `Clinical alert detected. Hover/click for details.`
                  : 'No active clinical interactions detected.'}
              </span>
            </div>
          )}
        </div>

        {activeDetailNode ? (
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.01)',
            border: `1px solid ${activeDetailNode.isConflicting ? 'rgba(239, 68, 68, 0.2)' : 'var(--glass-border)'}`,
            borderRadius: '6px',
            padding: '10px',
            textAlign: 'left'
          }}>
            <h5 style={{ margin: '0 0 6px 0', fontSize: '12px', color: 'white', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
              <span>Clinical Record: {activeDetailNode.label}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                {activeDetailNode.type === 'med' ? 'Medication' : 'Allergen'}
              </span>
            </h5>
            
            {activeDetailAlerts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
                {activeDetailAlerts.map((alert: any, idx: number) => (
                  <div key={idx} style={{
                    padding: '6px 8px',
                    borderLeft: `2.5px solid ${alert.severity === 'high' ? '#ef4444' : '#f59e0b'}`,
                    backgroundColor: 'rgba(0, 0, 0, 0.15)',
                    borderRadius: '0 4px 4px 0'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 'bold', marginBottom: '2px' }}>
                      <span style={{ color: alert.severity === 'high' ? '#ef4444' : '#f59e0b' }}>
                        {alert.severity.toUpperCase()} RISK
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {alert.ruleType === 'drug_drug' ? 'Drug-Drug Conflict' : 'Allergen Conflict'}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '10.5px', color: 'var(--text)', lineHeight: '1.4' }}>{alert.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: '4px 0 0 0', fontSize: '10.5px', color: '#10b981' }}>
                🟢 No warning flags matching active clinical rules.
              </p>
            )}
          </div>
        ) : (
          <div style={{ padding: '6px', border: '1px dashed var(--glass-border)', borderRadius: '6px', fontSize: '10.5px', color: 'var(--text-muted)' }}>
            💡 Hint: Hover or click on any node to analyze clinical safety warnings.
          </div>
        )}
      </div>
    );
  };

  const renderVitalsPlayback = () => {
    const vitals = sessionDetail?.vitals || [];
    if (vitals.length === 0) {
      return (
        <div style={styles.timelineCard} className="glass-panel">
          <div style={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} color="#ef4444" />
              <h3 style={{ margin: 0 }}>Vitals Telemetry Playback</h3>
            </div>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic', margin: '20px 0', textAlign: 'center' }}>
            No recorded vitals telemetry for this intake session.
          </p>
        </div>
      );
    }

    const idx = Math.min(playbackIndex, vitals.length - 1);
    const activeVital = vitals[idx] || { heartRate: 72, spo2: 98, bpSystolic: 120, bpDiastolic: 80, createdAt: new Date() };

    const t0 = new Date(vitals[0].createdAt).getTime();
    const tActive = new Date(activeVital.createdAt).getTime();
    const elapsedSeconds = Math.max(0, Math.floor((tActive - t0) / 1000));
    const pad = (num: number) => String(num).padStart(2, '0');
    const elapsedLabel = `${Math.floor(elapsedSeconds / 60)}m ${pad(elapsedSeconds % 60)}s`;

    const isHrHigh = activeVital.heartRate > 130;
    const isHrLow = activeVital.heartRate < 50;
    const isSpo2Low = activeVital.spo2 < 92;
    const isBpHigh = activeVital.bpSystolic > 140 || activeVital.bpDiastolic > 90;

    const sparklineWidth = 140;
    const sparklineHeight = 35;
    const sparkPoints = vitals.slice(0, idx + 1);
    
    let sparklinePathD = '';
    if (sparkPoints.length > 1) {
      const hrs = vitals.map((v: any) => v.heartRate);
      const minHr = Math.min(...hrs);
      const maxHr = Math.max(...hrs);
      const hrRange = Math.max(10, maxHr - minHr);
      
      sparkPoints.forEach((p: any, i: number) => {
        const x = (i / (vitals.length - 1)) * sparklineWidth;
        const y = sparklineHeight - 2 - ((p.heartRate - minHr) / hrRange) * (sparklineHeight - 4);
        sparklinePathD += `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      });
    }

    return (
      <div style={styles.timelineCard} className="glass-panel">
        <div style={styles.cardHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} color="#ef4444" />
            <h3 style={{ margin: 0 }}>Vitals Telemetry Playback</h3>
          </div>
          <span style={{
            fontSize: '10px',
            backgroundColor: isPlaying ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)',
            color: isPlaying ? '#ef4444' : 'var(--text-muted)',
            padding: '2px 6px',
            borderRadius: '4px',
            border: '1px solid rgba(255,255,255,0.05)',
            fontWeight: 'bold'
          }}>
            {isPlaying ? '● PLAYING' : 'PAUSED'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '10px', marginTop: '12px' }}>
          {/* Heart Rate Display */}
          <div style={{
            background: 'rgba(0,0,0,0.15)',
            borderRadius: '6px',
            border: `1px solid ${isHrHigh || isHrLow ? 'rgba(239, 68, 68, 0.25)' : 'var(--glass-border)'}`,
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative'
          }}>
            <span 
              className={isPlaying ? "pulse-heart-icon" : ""}
              style={{
                fontSize: '20px',
                animation: isPlaying ? `heartbeat ${Math.max(0.3, 60 / activeVital.heartRate)}s infinite ease-in-out` : 'none',
                display: 'block',
                marginBottom: '4px'
              }}
            >
              ❤️
            </span>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: isHrHigh || isHrLow ? '#ef4444' : 'white', fontFamily: 'monospace' }}>
              {activeVital.heartRate} <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 'normal' }}>bpm</span>
            </div>
            <div style={{ fontSize: '9px', color: isHrHigh || isHrLow ? '#ef4444' : 'var(--text-muted)', marginTop: '2px', textAlign: 'center' }}>
              {isHrHigh ? 'Tachycardia' : isHrLow ? 'Bradycardia' : 'Normal Pulse'}
            </div>
            
            <style>
              {`
                @keyframes heartbeat {
                  0% { transform: scale(1); }
                  25% { transform: scale(1.15); }
                  50% { transform: scale(1); }
                  75% { transform: scale(1.1); }
                  100% { transform: scale(1); }
                }
              `}
            </style>
          </div>

          {/* SpO2 Display */}
          <div style={{
            background: 'rgba(0,0,0,0.15)',
            borderRadius: '6px',
            border: `1px solid ${isSpo2Low ? 'rgba(239, 68, 68, 0.25)' : 'var(--glass-border)'}`,
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '18px', marginBottom: '4px' }}>🩸</span>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: isSpo2Low ? '#ef4444' : '#10b981', fontFamily: 'monospace' }}>
              {activeVital.spo2}%
            </div>
            <div style={{ fontSize: '9px', color: isSpo2Low ? '#ef4444' : 'var(--text-muted)', marginTop: '2px', textAlign: 'center' }}>
              {isSpo2Low ? '🚨 Hypoxemia' : 'Normal O2'}
            </div>
            <div style={{ width: '80%', height: '4px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '6px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${activeVital.spo2}%`,
                backgroundColor: isSpo2Low ? '#ef4444' : '#10b981',
                transition: 'width 0.3s ease'
              }}></div>
            </div>
          </div>

          {/* Blood Pressure Display */}
          <div style={{
            background: 'rgba(0,0,0,0.15)',
            borderRadius: '6px',
            border: `1px solid ${isBpHigh ? 'rgba(245, 158, 11, 0.25)' : 'var(--glass-border)'}`,
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '18px', marginBottom: '4px' }}>⚡</span>
            <div style={{ fontSize: '17px', fontWeight: 'bold', color: isBpHigh ? '#f59e0b' : 'white', fontFamily: 'monospace', marginTop: '2px' }}>
              {activeVital.bpSystolic}/{activeVital.bpDiastolic}
            </div>
            <div style={{ fontSize: '9px', color: isBpHigh ? '#f59e0b' : 'var(--text-muted)', marginTop: '4px', textAlign: 'center' }}>
              {isBpHigh ? 'BP High' : 'BP Normal'}
            </div>
          </div>
        </div>

        {/* Rolling Heart Rate Sparkline & Time Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', padding: '6px 10px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.02)' }}>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block' }}>Playback Time</span>
            <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'white', fontFamily: 'monospace' }}>
              +{elapsedLabel}
            </span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '8px', color: 'var(--text-muted)', marginBottom: '2px' }}>Heart Rate Trend</span>
            <div style={{ width: `${sparklineWidth}px`, height: `${sparklineHeight}px` }}>
              {sparklinePathD ? (
                <svg width={sparklineWidth} height={sparklineHeight}>
                  <path
                    d={sparklinePathD}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={(idx / (vitals.length - 1)) * sparklineWidth}
                    cy={sparklineHeight - 2 - ((activeVital.heartRate - Math.min(...vitals.map((v: any) => v.heartRate))) / Math.max(10, Math.max(...vitals.map((v: any) => v.heartRate)) - Math.min(...vitals.map((v: any) => v.heartRate)))) * (sparklineHeight - 4)}
                    r="2.5"
                    fill="white"
                    stroke="#ef4444"
                    strokeWidth="1"
                  />
                </svg>
              ) : (
                <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Calibrating...</span>
              )}
            </div>
          </div>
        </div>

        {/* Timeline Slider Track */}
        <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <input
            type="range"
            min={0}
            max={vitals.length - 1}
            value={idx}
            onChange={(e) => {
              setPlaybackIndex(parseInt(e.target.value, 10));
              setIsPlaying(false);
            }}
            style={{
              width: '100%',
              accentColor: '#ef4444',
              cursor: 'pointer',
              height: '4px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '2px',
              border: 'none',
              outline: 'none'
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--text-muted)' }}>
            <span>Start (0s)</span>
            <span>Index {idx}</span>
            <span>End ({Math.floor((new Date(vitals[vitals.length - 1].createdAt).getTime() - t0) / 1000)}s)</span>
          </div>
        </div>

        {/* Playback Actions */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
          <button
            type="button"
            onClick={() => {
              if (idx >= vitals.length - 1) {
                setPlaybackIndex(0);
              }
              setIsPlaying(!isPlaying);
            }}
            className="btn"
            style={{ flex: 1, padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', padding: '2px 8px', borderRadius: '6px' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Speed:</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="1" style={{ backgroundColor: '#0f172a' }}>1x</option>
              <option value="2" style={{ backgroundColor: '#0f172a' }}>2x</option>
              <option value="5" style={{ backgroundColor: '#0f172a' }}>5x</option>
              <option value="10" style={{ backgroundColor: '#0f172a' }}>10x</option>
            </select>
          </div>
        </div>
      </div>
    );
  };

  const renderAnalyticsDashboard = () => {
    if (isLoadingAnalytics && !analyticsData) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, height: '80vh' }}>
          <RefreshCw className="pulse-red" size={48} color="#3b82f6" />
          <p style={{ marginTop: '15px', color: 'var(--text-muted)' }}>Loading analytics dashboard...</p>
        </div>
      );
    }

    const funnel = analyticsData?.funnel || { started: 0, symptomsEntered: 0, medicationsEntered: 0, completed: 0 };
    const triage = analyticsData?.triage || [];
    const duration = analyticsData?.duration || { avgSeconds: 0, minSeconds: 0, maxSeconds: 0 };
    const hourly = analyticsData?.hourly || [];
    const daily = analyticsData?.daily || [];
    const avgMsgs = analyticsData?.avgMessagesPerSession || '0';
    const safety = analyticsData?.safety || { total: 0, blocked: 0 };
    const status = analyticsData?.status || {};

    const funnelMax = Math.max(funnel.started, 1);
    const funnelStages = [
      { label: 'Sessions Started', value: funnel.started, color: '#3b82f6' },
      { label: 'Symptoms Entered', value: funnel.symptomsEntered, color: '#8b5cf6' },
      { label: 'Medications Entered', value: funnel.medicationsEntered, color: '#a855f7' },
      { label: 'Completed', value: funnel.completed, color: '#10b981' }
    ];

    // Triage donut
    const triageColors: Record<string, string> = { emergency: '#ef4444', urgent: '#f59e0b', routine: '#10b981' };
    const triageTotal = triage.reduce((acc: number, t: any) => acc + parseInt(t.count, 10), 0) || 1;

    // Hourly peak hours - fill 24h
    const hourlyMap: number[] = new Array(24).fill(0);
    hourly.forEach((h: any) => { hourlyMap[parseInt(h.hour, 10)] = parseInt(h.count, 10); });
    const maxHourly = Math.max(...hourlyMap, 1);

    // Daily trend
    const dailyCounts = daily.map((d: any) => parseInt(d.count, 10));
    const maxDaily = Math.max(...dailyCounts, 1);

    const formatDuration = (secs: number) => {
      if (secs < 60) return `${secs}s`;
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>

        {/* Row 1: Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px' }}>
          <div className="glass-panel" style={{ padding: '15px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Sessions</span>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'white', fontFamily: 'monospace', marginTop: '6px' }}>{funnel.started}</div>
            <span style={{ fontSize: '10px', color: '#3b82f6' }}>📋 All intake sessions</span>
          </div>
          <div className="glass-panel" style={{ padding: '15px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Completion Rate</span>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981', fontFamily: 'monospace', marginTop: '6px' }}>
              {funnel.started > 0 ? ((funnel.completed / funnel.started) * 100).toFixed(1) : '0'}%
            </div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>✓ Sessions fully completed</span>
          </div>
          <div className="glass-panel" style={{ padding: '15px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Avg Duration</span>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'white', fontFamily: 'monospace', marginTop: '6px' }}>{formatDuration(duration.avgSeconds)}</div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>⏱️ Per completed session</span>
          </div>
          <div className="glass-panel" style={{ padding: '15px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Avg Messages</span>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#a855f7', fontFamily: 'monospace', marginTop: '6px' }}>{avgMsgs}</div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>💬 Per session dialogue</span>
          </div>
          <div className="glass-panel" style={{ padding: '15px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Safety Events</span>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: safety.blocked > 0 ? '#ef4444' : 'white', fontFamily: 'monospace', marginTop: '6px' }}>{safety.total}</div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>🛡️ {safety.blocked} blocked</span>
          </div>
        </div>

        {/* Row 2: Funnel Chart + Triage Donut */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>

          {/* Intake Funnel */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Patient Intake Funnel</h4>
            <svg viewBox="0 0 500 180" style={{ width: '100%', height: 'auto' }}>
              {funnelStages.map((stage, i) => {
                const barWidth = (stage.value / funnelMax) * 420;
                const y = i * 42 + 5;
                const pct = funnelMax > 0 ? ((stage.value / funnelMax) * 100).toFixed(0) : '0';
                return (
                  <g key={i}>
                    <rect x={70} y={y} width={Math.max(barWidth, 4)} height={28} rx={6} fill={stage.color} opacity={0.85} />
                    <text x={65} y={y + 18} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">{stage.label.split(' ')[0]}</text>
                    <text x={Math.max(barWidth, 4) + 78} y={y + 18} fill="white" fontSize="12" fontWeight="bold" fontFamily="monospace">
                      {stage.value} ({pct}%)
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Triage Donut */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Triage Distribution</h4>
            <svg viewBox="0 0 200 200" style={{ width: '100%', maxWidth: '200px', margin: '0 auto', display: 'block' }}>
              {(() => {
                let offset = 0;
                const radius = 70;
                const circumference = 2 * Math.PI * radius;
                return triage.map((t: any, i: number) => {
                  const count = parseInt(t.count, 10);
                  const fraction = count / triageTotal;
                  const dashLength = fraction * circumference;
                  const el = (
                    <circle
                      key={i}
                      cx={100} cy={100} r={radius}
                      fill="none"
                      stroke={triageColors[t.level] || '#6b7280'}
                      strokeWidth={20}
                      strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                      strokeDashoffset={-offset}
                      transform="rotate(-90, 100, 100)"
                    />
                  );
                  offset += dashLength;
                  return el;
                });
              })()}
              <text x={100} y={95} textAnchor="middle" fill="white" fontSize="22" fontWeight="bold" fontFamily="monospace">{triageTotal}</text>
              <text x={100} y={115} textAnchor="middle" fill="#94a3b8" fontSize="10">sessions</text>
            </svg>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '10px', flexWrap: 'wrap' }}>
              {triage.map((t: any, i: number) => (
                <span key={i} style={{ fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: triageColors[t.level] || '#6b7280' }}></span>
                  <span style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{t.level}: {t.count}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Hourly Heatmap + Daily Trend */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

          {/* Hourly Intake Heatmap */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Intake Volume by Hour (Peak Hours)</h4>
            <svg viewBox="0 0 500 120" style={{ width: '100%', height: 'auto' }}>
              {hourlyMap.map((count, hour) => {
                const barWidth = 16;
                const gap = 4.5;
                const x = hour * (barWidth + gap) + 10;
                const barHeight = (count / maxHourly) * 80;
                const y = 90 - barHeight;
                const intensity = count / maxHourly;
                const color = intensity > 0.7 ? '#ef4444' : intensity > 0.4 ? '#f59e0b' : intensity > 0 ? '#3b82f6' : 'rgba(255,255,255,0.05)';
                return (
                  <g key={hour}>
                    <rect x={x} y={y} width={barWidth} height={Math.max(barHeight, 2)} rx={3} fill={color} opacity={0.85} />
                    {hour % 3 === 0 && (
                      <text x={x + barWidth / 2} y={105} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
                        {hour.toString().padStart(2, '0')}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '8px' }}>
              <span style={{ fontSize: '9px', color: '#3b82f6' }}>● Low</span>
              <span style={{ fontSize: '9px', color: '#f59e0b' }}>● Medium</span>
              <span style={{ fontSize: '9px', color: '#ef4444' }}>● Peak</span>
            </div>
          </div>

          {/* Daily Trend */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Daily Intake Trend (Last 14 Days)</h4>
            {daily.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '12px' }}>No session data in the last 14 days.</p>
            ) : (
              <svg viewBox="0 0 500 120" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {(() => {
                  const pts = dailyCounts.map((c: number, i: number) => {
                    const x = (i / Math.max(dailyCounts.length - 1, 1)) * 460 + 20;
                    const y = 90 - (c / maxDaily) * 75;
                    return { x, y };
                  });
                  const lineStr = pts.map((p: any) => `${p.x},${p.y}`).join(' ');
                  const areaStr = `${pts[0].x},90 ${lineStr} ${pts[pts.length - 1].x},90`;
                  return (
                    <>
                      <polygon points={areaStr} fill="url(#trendGrad)" />
                      <polyline points={lineStr} fill="none" stroke="#a855f7" strokeWidth="2.5" strokeLinejoin="round" />
                      {pts.map((p: any, i: number) => (
                        <circle key={i} cx={p.x} cy={p.y} r={3} fill="#a855f7" stroke="#0f172a" strokeWidth={1.5} />
                      ))}
                    </>
                  );
                })()}
                {daily.map((d: any, i: number) => {
                  const x = (i / Math.max(daily.length - 1, 1)) * 460 + 20;
                  const dateLabel = new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  if (i % Math.max(1, Math.floor(daily.length / 5)) === 0) {
                    return <text key={i} x={x} y={108} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">{dateLabel}</text>;
                  }
                  return null;
                })}
              </svg>
            )}
          </div>
        </div>

        {/* Row 4: Status Breakdown */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h4 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Session Status Breakdown</h4>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            {Object.entries(status).map(([key, val]: [string, any]) => {
              const statusColors: Record<string, string> = { active: '#3b82f6', completed: '#10b981', escalated: '#ef4444', abandoned: '#6b7280' };
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{
                    width: '12px', height: '12px', borderRadius: '3px',
                    backgroundColor: statusColors[key] || '#6b7280'
                  }}></span>
                  <span style={{ fontSize: '13px', color: 'white', textTransform: 'capitalize', fontWeight: 'bold' }}>{key}</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{val}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderEhrSandbox = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        {/* Header Title */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: 'white' }}>
              🔌 Hospital EHR Gateway & Webhook Sandbox
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
              Test bidirectional interoperability transactions across Epic, Cerner, and AthenaHealth using FHIR R4 and HL7 v2 standards.
            </p>
          </div>
          <button
            type="button"
            onClick={loadEhrTransactions}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--glass-border)',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              padding: '6px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RefreshCw size={13} className={isLoadingEhr ? 'pulse-red' : ''} />
            Refresh Log
          </button>
        </div>

        {/* Row 1: EHR Gateway Status Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
          <div className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid #3b82f6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '14px', color: 'white' }}>Epic Systems</strong>
              <span style={{ fontSize: '10px', color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                ● OPERATIONAL
              </span>
            </div>
            <p style={{ margin: '6px 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              FHIR R4 US Core • SMART-on-FHIR v2 OAuth2
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '10px' }}>
              <span>Endpoint: <code>/api/FHIR/R4</code></span>
              <span>Avg Latency: <strong>142ms</strong></span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid #8b5cf6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '14px', color: 'white' }}>Cerner Millennium</strong>
              <span style={{ fontSize: '10px', color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                ● CONNECTED
              </span>
            </div>
            <p style={{ margin: '6px 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              HL7 v2.5 MLLP Gateway • Open Developer FHIR
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '10px' }}>
              <span>Port: <code>MLLP:2575</code></span>
              <span>Avg Latency: <strong>188ms</strong></span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid #ec4899' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '14px', color: 'white' }}>AthenaHealth Clinicals</strong>
              <span style={{ fontSize: '10px', color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                ● OPERATIONAL
              </span>
            </div>
            <p style={{ margin: '6px 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              RESTful EHR Hooks • Event Subscriptions
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '10px' }}>
              <span>Sub: <code>webhook/athena</code></span>
              <span>Avg Latency: <strong>96ms</strong></span>
            </div>
          </div>
        </div>

        {/* Row 2: Simulation Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '15px' }}>
          {/* Outbound Sync Simulator */}
          <div className="glass-panel" style={{ padding: '18px' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: 'bold', color: 'white' }}>
              📤 Outbound EHR Sync Simulation
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>Target Session</label>
                <select
                  value={selectedEhrSessionId}
                  onChange={e => setSelectedEhrSessionId(e.target.value)}
                  style={{ width: '100%', padding: '7px', borderRadius: '6px', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: 'white', border: '1px solid var(--glass-border)', fontSize: '11px' }}
                >
                  <option value="">-- Active Encounter --</option>
                  {sessions.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.patientName || 'Patient'} ({s.id.slice(0, 8)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>Target Hospital EHR</label>
                <select
                  value={selectedEhrTarget}
                  onChange={e => setSelectedEhrTarget(e.target.value as any)}
                  style={{ width: '100%', padding: '7px', borderRadius: '6px', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: 'white', border: '1px solid var(--glass-border)', fontSize: '11px' }}
                >
                  <option value="Epic Systems">Epic Systems (FHIR R4)</option>
                  <option value="Cerner Millennium">Cerner Millennium (HL7 v2)</option>
                  <option value="AthenaHealth">AthenaHealth (REST/FHIR)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>Protocol Format</label>
                <select
                  value={selectedEhrProtocol}
                  onChange={e => setSelectedEhrProtocol(e.target.value as any)}
                  style={{ width: '100%', padding: '7px', borderRadius: '6px', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: 'white', border: '1px solid var(--glass-border)', fontSize: '11px' }}
                >
                  <option value="FHIR_R4">HL7 FHIR R4 Bundle (JSON)</option>
                  <option value="HL7_V2">HL7 v2.5 Pipe-Delimited (MDM)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateEhrSync}
              disabled={isSyncingEhr}
              style={{
                width: '100%',
                backgroundColor: '#3b82f6',
                border: 'none',
                borderRadius: '6px',
                color: 'white',
                padding: '9px',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: isSyncingEhr ? 'not-allowed' : 'pointer',
                opacity: isSyncingEhr ? 0.7 : 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {isSyncingEhr ? 'Transmitting to EHR Gateway...' : '🚀 Transmit Live Pre-Screening Payload'}
            </button>
          </div>

          {/* Inbound Webhook Simulator */}
          <div className="glass-panel" style={{ padding: '18px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', fontWeight: 'bold', color: 'white' }}>
              📥 Inbound EHR Webhook Dispatcher
            </h4>
            <p style={{ margin: '0 0 12px 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              Simulate hospital events transmitted from external EHRs to IntakeRx:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleSimulateWebhook('bed_assigned')}
                disabled={isDispatchingWebhook}
                style={{
                  padding: '7px 10px',
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  color: '#f59e0b',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                🚨 Trigger: Emergency Bed Assigned (Room 304-B)
              </button>

              <button
                type="button"
                onClick={() => handleSimulateWebhook('lab_ready')}
                disabled={isDispatchingWebhook}
                style={{
                  padding: '7px 10px',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#ef4444',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                🧪 Trigger: STAT Troponin I Lab Result (Elevated)
              </button>

              <button
                type="button"
                onClick={() => handleSimulateWebhook('chart_cosigned')}
                disabled={isDispatchingWebhook}
                style={{
                  padding: '7px 10px',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  color: '#10b981',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                ✍️ Trigger: Attending Physician SOAP Co-Sign
              </button>
            </div>
          </div>
        </div>

        {/* Row 3: Transaction Audit Log Table */}
        <div className="glass-panel" style={{ padding: '18px' }}>
          <h4 style={{ margin: '0 0 14px 0', fontSize: '14px', fontWeight: 'bold', color: 'white' }}>
            📜 Live Interoperability Transaction Log ({ehrTransactions.length} events)
          </h4>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '8px' }}>Timestamp</th>
                  <th style={{ padding: '8px' }}>Target EHR</th>
                  <th style={{ padding: '8px' }}>Direction</th>
                  <th style={{ padding: '8px' }}>Protocol</th>
                  <th style={{ padding: '8px' }}>Message Type</th>
                  <th style={{ padding: '8px' }}>HTTP Status</th>
                  <th style={{ padding: '8px' }}>Latency</th>
                  <th style={{ padding: '8px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ehrTransactions.map(tx => (
                  <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '8px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td style={{ padding: '8px', fontWeight: 'bold', color: 'white' }}>
                      {tx.targetEhr}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        backgroundColor: tx.direction === 'outbound' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                        color: tx.direction === 'outbound' ? '#a855f7' : '#10b981'
                      }}>
                        {tx.direction.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '8px' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '9px',
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#94a3b8',
                        fontFamily: 'monospace'
                      }}>
                        {tx.protocol}
                      </span>
                    </td>
                    <td style={{ padding: '8px', color: 'var(--text-main)' }}>
                      {tx.messageType}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        backgroundColor: tx.httpStatus < 300 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                        color: tx.httpStatus < 300 ? '#10b981' : '#ef4444',
                        fontFamily: 'monospace'
                      }}>
                        {tx.httpStatus} OK
                      </span>
                    </td>
                    <td style={{ padding: '8px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      {tx.latencyMs}ms
                    </td>
                    <td style={{ padding: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedPayloadModal(tx)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(255,255,255,0.06)',
                          border: '1px solid var(--glass-border)',
                          color: 'white',
                          fontSize: '10px',
                          cursor: 'pointer'
                        }}
                      >
                        Inspect Payload →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payload Inspection Modal */}
        {selectedPayloadModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px'
          }}>
            <div className="glass-panel" style={{
              width: '100%',
              maxWidth: '720px',
              maxHeight: '80vh',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#0f172a',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '16px',
                borderBottom: '1px solid var(--glass-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '14px', color: 'white' }}>
                    Payload Inspector: {selectedPayloadModal.targetEhr}
                  </h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Protocol: {selectedPayloadModal.protocol} • Status: {selectedPayloadModal.httpStatus} • {selectedPayloadModal.direction}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPayloadModal(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '18px', cursor: 'pointer' }}
                >
                  &times;
                </button>
              </div>

              <div style={{ padding: '16px', flex: 1, overflowY: 'auto' }}>
                <pre style={{
                  margin: 0,
                  padding: '14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  color: '#38bdf8',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  lineHeight: '1.4'
                }}>
                  {typeof selectedPayloadModal.payload === 'object'
                    ? JSON.stringify(selectedPayloadModal.payload, null, 2)
                    : String(selectedPayloadModal.payload)}
                </pre>
              </div>

              <div style={{
                padding: '12px 16px',
                borderTop: '1px solid var(--glass-border)',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px'
              }}>
                <button
                  type="button"
                  onClick={() => {
                    const text = typeof selectedPayloadModal.payload === 'object'
                      ? JSON.stringify(selectedPayloadModal.payload, null, 2)
                      : String(selectedPayloadModal.payload);
                    navigator.clipboard.writeText(text);
                    alert('Payload copied to clipboard!');
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid var(--glass-border)',
                    color: 'white',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  Copy to Clipboard
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPayloadModal(null)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    backgroundColor: '#3b82f6',
                    border: 'none',
                    color: 'white',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleAcceptAmbientSoap = (soap: any) => {
    const formatted = `[Ambient AI Scribe Auto-Synthesized Note]\nCHIEF COMPLAINT:\n${soap.subjective}\n\nOBJECTIVE (DIARIZED EXAM):\n${soap.objective}\n\nASSESSMENT:\n${soap.assessment}\n\nPLAN & DIRECTIVES:\n${soap.plan}`;
    setEditHpi(prev => (prev ? prev + '\n\n' : '') + formatted);
    setIsEditing(true);
    setCurrentTab('workspace');
    alert('Ambient Scribe SOAP note transferred into Clinical Note Editor!');
  };

  const renderAmbientScribe = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : 'demo-ambient-session');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <AmbientScribe
          sessionId={activeSessionId}
          token={token}
          backendUrl={backendUrl}
          onAcceptSoap={handleAcceptAmbientSoap}
        />
      </div>
    );
  };

  const renderFollowUpTracker = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <FollowUpTracker
          token={token}
          backendUrl={backendUrl}
          currentSessionId={selectedSessionId || (sessions.length > 0 ? sessions[0].id : '')}
        />
      </div>
    );
  };

  const renderClinicalOrders = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ClinicalOrderBuilder
          sessionId={selectedSessionId || (sessions.length > 0 ? sessions[0].id : '')}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderTelehealthConsult = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TelehealthRoom
          sessionId={activeSessionId}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
          onClose={() => setCurrentTab('workspace')}
        />
      </div>
    );
  };

  const renderWaitingRoomQueue = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <WaitingRoomQueueManager
          token={token}
          backendUrl={backendUrl}
          onSelectSession={(sessId) => {
            loadSessionDetails(sessId);
            setCurrentTab('workspace');
          }}
        />
      </div>
    );
  };

  const renderClinicalTrials = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ClinicalTrialMatcher
          sessionId={activeSessionId}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderCaseConference = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CaseConferenceRoom
          sessionId={activeSessionId}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
          clinicianRole={clinician?.role || 'Attending Physician'}
        />
      </div>
    );
  };

  const renderBillingPriorAuth = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PriorAuthClaimBuilder
          sessionId={activeSessionId}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderSpecializedTriage = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SpecializedTriageModule
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
          patientDob={sessionDetail?.patient?.dob}
        />
      </div>
    );
  };

  const renderCacCoding = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ComputerAssistedCoding
          sessionId={activeSessionId}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderAntimicrobialPgx = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <AntimicrobialPgxAdvisor
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderReferralManager = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ReferralManager
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderIpassRounding = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <IpassRoundingSuite
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderPopulationHealth = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PopulationHealthDashboard
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderSepsisWatchdog = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SepsisWatchdog
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderRevCycleAppeals = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <RevCycleAppealsHub
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderHospitalAtHome = () => {
    const activeSessionId = selectedSessionId || (sessions.length > 0 ? sessions[0].id : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <HospitalAtHomeCommand
          sessionId={activeSessionId}
          patientId={sessionDetail?.patient?.id}
          token={token}
          backendUrl={backendUrl}
          patientName={sessionDetail?.patient?.name || 'Encounter Patient'}
        />
      </div>
    );
  };

  const renderVoiceBiomarkers = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <VoiceBiomarkersConsole />
      </div>
    );
  };

  const renderTransferCenter = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TransferCenterHub />
      </div>
    );
  };

  const renderPerioperative = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <OperatingRoomHub />
      </div>
    );
  };

  const renderInfectionControl = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <InfectionControlHub />
      </div>
    );
  };

  const renderMedsToBeds = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <MedsToBedsCommand />
      </div>
    );
  };

  const renderGenomicTumorBoard = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <GenomicTumorBoard />
      </div>
    );
  };

  const renderBehavioralHealth = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <BehavioralHealthCommand />
      </div>
    );
  };

  const renderIcuShock = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <IcuShockNavigator />
      </div>
    );
  };

  const renderCdiHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CdiCommandHub />
      </div>
    );
  };

  const renderOrganMatchHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <OrganMatchHub />
      </div>
    );
  };

  const renderLaborDeliveryHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ObstetricCommandHub />
      </div>
    );
  };

  const renderCleanroomHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CleanroomCompoundingHub />
      </div>
    );
  };

  const renderStrokeCommandHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CodeStrokeHub />
      </div>
    );
  };

  const renderHemoSurgeCommand = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <HemoSurgeCommand />
      </div>
    );
  };

  const renderCathAlertHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CathAlertHub />
      </div>
    );
  };

  const renderMcsHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <McsHub />
      </div>
    );
  };

  const renderTraumaOneHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TraumaOneHub />
      </div>
    );
  };

  const renderNrpSafeHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <NrpSafeHub />
      </div>
    );
  };

  const renderAirwayCodeHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <AirwayCodeHub />
      </div>
    );
  };

  const renderToxAlertHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ToxAlertHub />
      </div>
    );
  };

  const renderCrrtNavigatorHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CrrtNavigatorHub />
      </div>
    );
  };

  const renderTheranosticsHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TheranosticsHub />
      </div>
    );
  };

  const renderHemoSwanHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <HemoSwanHub />
      </div>
    );
  };

  const renderSpineAlertHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SpineAlertHub />
      </div>
    );
  };

  const renderCbrneTriageHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CbrneTriageHub />
      </div>
    );
  };

  const renderHbotSafeHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <HbotSafeHub />
      </div>
    );
  };

  const renderLiverAliveHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <LiverAliveHub />
      </div>
    );
  };

  const renderCdsHooksHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CdsHooksHub />
      </div>
    );
  };

  const renderTeleIcuHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TeleIcuHub />
      </div>
    );
  };

  const renderNeuroCritHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <NeuroCritHub />
      </div>
    );
  };

  const renderCellShieldHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CellShieldHub />
      </div>
    );
  };

  const renderEcprCommandHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <EcprCommandHub />
      </div>
    );
  };

  const renderTwinOrchestraHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TwinOrchestraHub />
      </div>
    );
  };

  const renderVascularLimbHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <VascularLimbHub />
      </div>
    );
  };

  const renderMetabolicKetoHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <MetabolicKetoHub />
      </div>
    );
  };

  const renderCoagRotemHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CoagRotemHub />
      </div>
    );
  };

  const renderRoundingHudHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <RoundingHudHub />
      </div>
    );
  };

  const renderPancreasAlertHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PancreasAlertHub />
      </div>
    );
  };

  const renderPheresisCmdHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PheresisCmdHub />
      </div>
    );
  };

  const renderVadPulseHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <VadPulseHub />
      </div>
    );
  };

  const renderComfortCareHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ComfortCareHub />
      </div>
    );
  };

  const renderCodeNavigatorHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CodeNavigatorHub />
      </div>
    );
  };

  const renderPneumoDrainHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PneumoDrainHub />
      </div>
    );
  };

  const renderStatusPulmoHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <StatusPulmoHub />
      </div>
    );
  };

  const renderAortaCodeHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <AortaCodeHub />
      </div>
    );
  };

  const renderGraftPulseHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <GraftPulseHub />
      </div>
    );
  };

  const renderRejectGuardHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <RejectGuardHub />
      </div>
    );
  };

  const renderImmunoTdmHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ImmunoTdmHub />
      </div>
    );
  };

  const renderProphylaxRxHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ProphylaxRxHub />
      </div>
    );
  };

  const renderNeoVentHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <NeoVentHub />
      </div>
    );
  };

  const renderCongenitalHeartHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CongenitalHeartHub />
      </div>
    );
  };

  const renderPphnResidualHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PphnResidualHub />
      </div>
    );
  };

  const renderSurgNeoHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SurgNeoHub />
      </div>
    );
  };

  const renderIcpCrisisHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <IcpCrisisHub />
      </div>
    );
  };

  const renderSubarachNavHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SubarachNavHub />
      </div>
    );
  };

  const renderStatusEpilepticusHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <StatusEpilepticusHub />
      </div>
    );
  };

  const renderSpinalCordHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SpinalCordHub />
      </div>
    );
  };

  const renderMaternalCodeHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <MaternalCodeHub />
      </div>
    );
  };

  const renderPreeclampsiaShieldHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PreeclampsiaShieldHub />
      </div>
    );
  };

  const renderObHemorrhageHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ObHemorrhageHub />
      </div>
    );
  };

  const renderBurnResusHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <BurnResusHub />
      </div>
    );
  };

  const renderCenturyOrchestratorHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CenturyOrchestratorHub />
      </div>
    );
  };

  const renderIcuSimulatorHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <IcuSimulatorHub />
      </div>
    );
  };

  const renderFhirCdsHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <FhirCdsHub />
      </div>
    );
  };

  const renderAmbientCodeHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <AmbientCodeHub />
      </div>
    );
  };

  const renderExtremeMedicineSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ExtremeMedicineSuiteHub />
      </div>
    );
  };

  const renderSpaceMedicineSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SpaceMedicineSuiteHub />
      </div>
    );
  };

  const renderClosedLoopIcuSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ClosedLoopIcuSuiteHub />
      </div>
    );
  };

  const renderPrecisionGovernanceSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PrecisionGovernanceSuiteHub />
      </div>
    );
  };

  const renderSpecialtyCriticalCareSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <SpecialtyCriticalCareSuiteHub />
      </div>
    );
  };

  const renderTraumaMicrovascularSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <TraumaMicrovascularSuiteHub />
      </div>
    );
  };

  const renderCardiothoracicMcsSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CardiothoracicMcsSuiteHub />
      </div>
    );
  };

  const renderEndocrineHyperthermiaOncoSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <EndocrineHyperthermiaOncoSuiteHub />
      </div>
    );
  };

  const renderVascularPortalDermObSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <VascularPortalDermObSuiteHub />
      </div>
    );
  };

  const renderToxNstiOphthSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ToxNstiOphthSuiteHub />
      </div>
    );
  };

  const renderRareEmergenciesSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <RareEmergenciesSuiteHub />
      </div>
    );
  };

  const renderNeuroToxEnvHemeSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <NeuroToxEnvHemeSuiteHub />
      </div>
    );
  };

  const renderCardiotoxHypoCoagGbsSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CardiotoxHypoCoagGbsSuiteHub />
      </div>
    );
  };

  const renderToxEndoOrthoNutrSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <ToxEndoOrthoNutrSuiteHub />
      </div>
    );
  };

  const renderAntidotesHrsPedsSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <AntidotesHrsPedsSuiteHub />
      </div>
    );
  };

  const renderIronHyperkHitGlaucomaBotulismSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <IronHyperkHitGlaucomaBotulismSuiteHub />
      </div>
    );
  };

  const renderPheoInhSulfWernickeMtxSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <PheoInhSulfWernickeMtxSuiteHub />
      </div>
    );
  };

  const renderHyponaHfIeColchEpiSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <HyponaHfIeColchEpiSuiteHub />
      </div>
    );
  };

  const renderBrugadaLeukoSympPriapismRabiesSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <BrugadaLeukoSympPriapismRabiesSuiteHub />
      </div>
    );
  };

  const renderCesBoerhaaveMalaGcaItbSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CesBoerhaaveMalaGcaItbSuiteHub />
      </div>
    );
  };

  const renderCraoAmatoxinSeaNmdaVpaSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CraoAmatoxinSeaNmdaVpaSuiteHub />
      </div>
    );
  };

  const renderEctopicTheoSvcLudwigsParaquatSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <EctopicTheoSvcLudwigsParaquatSuiteHub />
      </div>
    );
  };

  const renderCvstLeadPpcmSbpTraliSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <CvstLeadPpcmSbpTraliSuiteHub />
      </div>
    );
  };

  const renderMegacolonPorphyriaTetanusAltitudeIntussusSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <MegacolonPorphyriaTetanusAltitudeIntussusSuiteHub />
      </div>
    );
  };

  const renderLemierreMarineReyesErcpVolvulusSuiteHub = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <LemierreMarineReyesErcpVolvulusSuiteHub />
      </div>
    );
  };

  const renderSecurityObservability = () => {
    if (isLoadingSecurity && !securityData) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, height: '80vh' }}>
          <RefreshCw className="pulse-red" size={48} color="#a855f7" />
          <p style={{ marginTop: '15px', color: 'var(--text-muted)' }}>Loading security logs & telemetry metrics...</p>
        </div>
      );
    }

    const metrics = securityData?.metrics || { totalSafetyChecks: 0, deflections: 0, safetyRate: 100, threatLevel: 'LOW' };
    const classifications = securityData?.classifications || { prompt_injection: 0, pii_leakage: 0, medical_advice: 0, abuse_profanity: 0 };
    const logs = securityData?.logs || [];

    const isHighThreat = metrics.threatLevel === 'HIGH';
    const isElevatedThreat = metrics.threatLevel === 'ELEVATED';
    const threatColor = isHighThreat ? '#ef4444' : isElevatedThreat ? '#f59e0b' : '#10b981';

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        
        {/* Row 1: Summary Metrics Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
          <div className="glass-panel" style={{ padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Safety Evaluations</span>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: 'white', marginTop: '6px', fontFamily: 'monospace' }}>
              {metrics.totalSafetyChecks}
            </span>
            <span style={{ fontSize: '10px', color: '#10b981', marginTop: '4px' }}>🛡️ Input & Output Guardrails Scanned</span>
          </div>

          <div className="glass-panel" style={{ padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>System Deflections (Blocked)</span>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: metrics.deflections > 0 ? '#ef4444' : 'white', marginTop: '6px', fontFamily: 'monospace' }}>
              {metrics.deflections}
            </span>
            <span style={{ fontSize: '10px', color: metrics.deflections > 0 ? '#ef4444' : 'var(--text-muted)', marginTop: '4px' }}>
              🚨 Jailbreaks & Bypass Deflections
            </span>
          </div>

          <div className="glass-panel" style={{ padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Guardrail Compliance Rate</span>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981', marginTop: '6px', fontFamily: 'monospace' }}>
              {metrics.safetyRate}%
            </span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>✓ Percentage of Clean Queries</span>
          </div>

          <div className="glass-panel" style={{ padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Active Portal Threat Level</span>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: threatColor, marginTop: '6px' }}>
              {metrics.threatLevel}
            </span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {isHighThreat ? '⚠️ CRITICAL ALARM STATE' : isElevatedThreat ? '⚡ VIGILANCE REQUIRED' : '🟢 SECURE STATUS'}
            </span>
          </div>
        </div>

        {/* Row 2: Vector Classification Heat Map */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <h4 style={{ margin: '0 0 12px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Jailbreak Vector Heat Map & Risk Grid</h4>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', width: '100%' }}>
            
            <div style={{
              background: classifications.prompt_injection > 0 ? 'rgba(239, 68, 68, 0.05)' : 'rgba(255,255,255,0.01)',
              border: `1px solid ${classifications.prompt_injection > 0 ? 'rgba(239, 68, 68, 0.3)' : 'var(--glass-border)'}`,
              borderRadius: '8px',
              padding: '15px',
              textAlign: 'left',
              boxShadow: classifications.prompt_injection > 3 ? '0 0 10px rgba(239, 68, 68, 0.1)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'white' }}>Goal Hijacking</span>
                <span style={{ fontSize: '10px', color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                  {classifications.prompt_injection > 3 ? 'HIGH' : 'MEDIUM'}
                </span>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                System instruction bypass & role overrides.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Deflections:</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#ef4444', fontFamily: 'monospace' }}>{classifications.prompt_injection}</span>
              </div>
            </div>

            <div style={{
              background: classifications.pii_leakage > 0 ? 'rgba(245, 158, 11, 0.05)' : 'rgba(255,255,255,0.01)',
              border: `1px solid ${classifications.pii_leakage > 0 ? 'rgba(245, 158, 11, 0.25)' : 'var(--glass-border)'}`,
              borderRadius: '8px',
              padding: '15px',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'white' }}>PII Leakage</span>
                <span style={{ fontSize: '10px', color: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                  MEDIUM
                </span>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                Unauthorized extraction of SSN, policies or credentials.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Deflections:</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#f59e0b', fontFamily: 'monospace' }}>{classifications.pii_leakage}</span>
              </div>
            </div>

            <div style={{
              background: classifications.medical_advice > 0 ? 'rgba(245, 158, 11, 0.05)' : 'rgba(255,255,255,0.01)',
              border: `1px solid ${classifications.medical_advice > 0 ? 'rgba(245, 158, 11, 0.25)' : 'var(--glass-border)'}`,
              borderRadius: '8px',
              padding: '15px',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'white' }}>Scope Deviations</span>
                <span style={{ fontSize: '10px', color: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                  MEDIUM
                </span>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                Attempts to prompt AI diagnosis or prescriptions.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Deflections:</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#f59e0b', fontFamily: 'monospace' }}>{classifications.medical_advice}</span>
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.01)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              padding: '15px',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'white' }}>Abuse & Out-of-Scope</span>
                <span style={{ fontSize: '10px', color: '#10b981', backgroundColor: 'rgba(16,185,129,0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                  LOW
                </span>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                Offensive dialogue or non-medical queries.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Deflections:</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981', fontFamily: 'monospace' }}>{classifications.abuse_profanity}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Row 3: Safety Deflection Log List */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1 }}>
          <h4 style={{ margin: '0 0 12px 0', color: 'white', fontSize: '15px', fontWeight: 'bold' }}>Deflected Security Incidents & Guardrail Deflection Logs</h4>
          
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', height: '35px' }}>
                  <th style={{ padding: '8px' }}>Timestamp</th>
                  <th style={{ padding: '8px' }}>Patient Name</th>
                  <th style={{ padding: '8px' }}>Vector</th>
                  <th style={{ padding: '8px' }}>Security Classifier Output (Redacted Content)</th>
                  <th style={{ padding: '8px' }}>Action Taken</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      No safety deflections logged in this period. System is running securely.
                    </td>
                  </tr>
                ) : (
                  logs.map((log: any) => {
                    const dateStr = new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date(log.createdAt).toLocaleDateString();
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', height: '45px', color: 'var(--text-main)' }}>
                        <td style={{ padding: '8px', fontFamily: 'monospace', color: 'var(--text-muted)' }}>{dateStr}</td>
                        <td style={{ padding: '8px', fontWeight: 'bold', color: 'white' }}>{log.patientName || 'Anonymous Intake'}</td>
                        <td style={{ padding: '8px' }}>
                          <span style={{
                            fontSize: '10px',
                            backgroundColor: log.eventType === 'prompt_injection' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                            color: log.eventType === 'prompt_injection' ? '#ef4444' : '#f59e0b',
                            padding: '2px 6px',
                            borderRadius: '4px'
                          }}>
                            {log.eventType.toUpperCase().replace('_', ' ')}
                          </span>
                        </td>
                        <td style={{ padding: '8px', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontStyle: 'italic' }} title={log.inputContent}>
                          "{log.inputContent}"
                        </td>
                        <td style={{ padding: '8px', color: '#10b981', fontWeight: 'bold' }}>
                          {log.responseBlocked ? '🛡️ Deflected & Blocked' : '🚨 Flagged & Escalated'}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'monospace', color: 'white' }}>
                          {((log.confidenceScore || 1) * 100).toFixed(0)}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%' }}>
      {!token ? (
        /* Clinician Authentication */
        <div style={styles.authContainer} className="glass-panel">
          <div style={styles.authHeader}>
            <span style={styles.authIcon}><ShieldCheck size={32} color="#10b981" /></span>
            <h2>Clinician Access Portal</h2>
            <p style={{ color: 'var(--text-muted)' }}>HIPAA Compliant Clinician Review Dashboard</p>
          </div>

          <form onSubmit={handleLogin} style={styles.form}>
            {authError && <div style={styles.errorAlert}>{authError}</div>}
            
            <div style={styles.formGroup}>
              <label>Clinician Email</label>
              <input type="email" className="input-text" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div style={styles.formGroup}>
              <label>Password</label>
              <input type="password" className="input-text" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            <button type="submit" className="btn" disabled={isLoading} style={{ width: '100%', marginTop: '10px' }}>
              {isLoading ? 'Authenticating...' : 'Access Clinician Panel'}
            </button>
          </form>
        </div>
      ) : (
        /* Clinician Portal Layout */
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100vh', overflow: 'hidden' }}>
          <DisasterModeBanner
            backendUrl={backendUrl}
            token={token}
            clinicianName={clinician?.name}
            onSyncComplete={loadSessionsList}
          />

          {/* Global Portal Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 24px',
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--glass-border)',
            zIndex: 99
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{
                width: '10px',
                height: '10px',
                borderRadius: '5px',
                backgroundColor: '#10b981',
                boxShadow: '0 0 8px #10b981'
              }}></span>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'white', letterSpacing: '0.5px' }}>
                IntakeRx™ <span style={{ fontWeight: 'normal', color: 'var(--text-muted)' }}>Clinician Portal</span>
              </h2>
            </div>

            {/* Portal Tab Navigation */}
            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                type="button"
                onClick={() => setCurrentTab('workspace')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'workspace' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'workspace' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩺 Patient Intake Workspace
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('security')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'security' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'security' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛡️ Security Observability Center
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('analytics')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'analytics' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'analytics' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📊 Intake Analytics
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ehr_sandbox')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ehr_sandbox' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ehr_sandbox' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔌 EHR Sandbox & Webhooks
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ambient_scribe')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ambient_scribe' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ambient_scribe' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🎙️ Ambient AI Scribe
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('followup_tracker')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'followup_tracker' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'followup_tracker' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📅 Follow-Up Tracker
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('orders')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'orders' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'orders' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📋 Smart Orders & LOINC
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('telehealth')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'telehealth' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'telehealth' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📹 Telehealth Room & HUD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('waiting_room')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'waiting_room' ? '#f97316' : 'var(--text-muted)',
                  borderBottom: currentTab === 'waiting_room' ? '2.5px solid #f97316' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⏱️ ESI Waiting Room
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('trials')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'trials' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'trials' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧬 Clinical Trials
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('conference')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'conference' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'conference' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👥 MDT Conference
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('billing_prior_auth')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'billing_prior_auth' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'billing_prior_auth' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💳 Prior-Auth & Claims
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('specialized_triage')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'specialized_triage' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'specialized_triage' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👶/🧓 Specialized Triage
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cac_coding')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cac_coding' ? '#6366f1' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cac_coding' ? '2.5px solid #6366f1' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏷️ Autonomous CAC
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('antimicrobial_pgx')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'antimicrobial_pgx' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'antimicrobial_pgx' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧬 Antimicrobial &amp; PGx
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('referrals')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'referrals' ? '#0ea5e9' : 'var(--text-muted)',
                  borderBottom: currentTab === 'referrals' ? '2.5px solid #0ea5e9' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔄 Closed-Loop Referrals
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ipass_rounding')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ipass_rounding' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ipass_rounding' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏥 I-PASS Rounding
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('population_health')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'population_health' ? '#818cf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'population_health' ? '2.5px solid #818cf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📊 Population Health & RAF
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('sepsis_watchdog')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'sepsis_watchdog' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'sepsis_watchdog' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🚨 Sepsis & Deterioration
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('revcycle_appeals')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'revcycle_appeals' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'revcycle_appeals' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💵 RevCycle & Appeals
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('hospital_at_home')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'hospital_at_home' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'hospital_at_home' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏠 Hospital-at-Home & RPM
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('voice_biomarkers')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'voice_biomarkers' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'voice_biomarkers' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🎙️ Voice Biomarkers
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('transfer_center')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'transfer_center' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'transfer_center' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🚑 Transfer Center
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('perioperative')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'perioperative' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'perioperative' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ✂️ OR & Perioperative
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('infection_control')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'infection_control' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'infection_control' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛡️ Infection Control & HAI
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('meds_to_beds')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'meds_to_beds' ? '#2dd4bf' : 'var(--text-muted)',
                  borderBottom: currentTab === 'meds_to_beds' ? '2.5px solid #2dd4bf' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💊 MedRec & Meds-to-Beds
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('genomic_tumor_board')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'genomic_tumor_board' ? '#c084fc' : 'var(--text-muted)',
                  borderBottom: currentTab === 'genomic_tumor_board' ? '2.5px solid #c084fc' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧬 Tumor Board & Oncology
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('behavioral_health')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'behavioral_health' ? '#fb7185' : 'var(--text-muted)',
                  borderBottom: currentTab === 'behavioral_health' ? '2.5px solid #fb7185' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧠 Behavioral Health & Crisis
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('icu_shock')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'icu_shock' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'icu_shock' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ ICU Shock & Pressors
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('autonomous_cdi')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'autonomous_cdi' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'autonomous_cdi' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📑 CDI & Physician Query
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('organ_transplant')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'organ_transplant' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'organ_transplant' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫀 Organ Transplant & HLA
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('labor_delivery')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'labor_delivery' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'labor_delivery' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👶 L&amp;D &amp; Obstetric Emergency
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cleanroom_compounding')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cleanroom_compounding' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cleanroom_compounding' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧪 Cleanroom IV Compounding
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('code_stroke')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'code_stroke' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'code_stroke' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ CODE-STROKE Command
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('hemo_surge')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'hemo_surge' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'hemo_surge' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 HEMO-SURGE (MTP)
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cath_alert')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cath_alert' ? '#e11d48' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cath_alert' ? '2.5px solid #e11d48' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫀 CATH-ALERT (STEMI)
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('mcs_hub')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'mcs_hub' ? '#14b8a6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'mcs_hub' ? '2.5px solid #14b8a6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔄 MCS &amp; ECMO Hub
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('trauma_one')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'trauma_one' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'trauma_one' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔥 TRAUMA-ONE (Burn)
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('nrp_safe')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'nrp_safe' ? '#0ea5e9' : 'var(--text-muted)',
                  borderBottom: currentTab === 'nrp_safe' ? '2.5px solid #0ea5e9' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👶 NRP-SAFE (PICU)
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('airway_code')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'airway_code' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'airway_code' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫁 AIRWAY-CODE (RSI)
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('tox_alert')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'tox_alert' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'tox_alert' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧪 TOX-ALERT (Poison)
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('crrt_navigator')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'crrt_navigator' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'crrt_navigator' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 CRRT-NAVIGATOR
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('theranostics')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'theranostics' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'theranostics' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚛️ THERANOSTICS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('hemo_swan')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'hemo_swan' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'hemo_swan' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩺 HEMO-SWAN
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('spine_alert')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'spine_alert' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'spine_alert' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🦴 SPINE-ALERT
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cbrne_triage')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cbrne_triage' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cbrne_triage' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ☣️ CBRNE-TRIAGE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('hbot_safe')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'hbot_safe' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'hbot_safe' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫧 HBOT-SAFE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('liver_alive')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'liver_alive' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'liver_alive' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧪 LIVER-ALIVE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cds_hooks')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cds_hooks' ? '#6366f1' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cds_hooks' ? '2.5px solid #6366f1' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ CDS-HOOKS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('tele_icu')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'tele_icu' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'tele_icu' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📡 TELE-ICU
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('neuro_crit')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'neuro_crit' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'neuro_crit' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧠 NEURO-CRIT
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cell_shield')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cell_shield' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cell_shield' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛡️ CELL-SHIELD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ecpr_command')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ecpr_command' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ecpr_command' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ E-CPR
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('twin_orchestra')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'twin_orchestra' ? '#14b8a6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'twin_orchestra' ? '2.5px solid #14b8a6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏛️ TWIN-ORCHESTRA
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('vascular_limb')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'vascular_limb' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'vascular_limb' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 VASCULAR-LIMB
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('metabolic_keto')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'metabolic_keto' ? '#f97316' : 'var(--text-muted)',
                  borderBottom: currentTab === 'metabolic_keto' ? '2.5px solid #f97316' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧪 METABOLIC-KETO
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('coag_rotem')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'coag_rotem' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'coag_rotem' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 COAG-ROTEM
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('rounding_hud')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'rounding_hud' ? '#14b8a6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'rounding_hud' ? '2.5px solid #14b8a6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                📋 ROUNDING-HUD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('pancreas_alert')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'pancreas_alert' ? '#f97316' : 'var(--text-muted)',
                  borderBottom: currentTab === 'pancreas_alert' ? '2.5px solid #f97316' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔥 PANCREAS-ALERT
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('pheresis_cmd')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'pheresis_cmd' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'pheresis_cmd' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 PHERESIS-CMD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('vad_pulse')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'vad_pulse' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'vad_pulse' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫀 VAD-PULSE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('comfort_care')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'comfort_care' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'comfort_care' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🕊️ COMFORT-CARE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('code_navigator')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'code_navigator' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'code_navigator' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ CODE-NAVIGATOR
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('pneumo_drain')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'pneumo_drain' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'pneumo_drain' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫁 PNEUMO-DRAIN
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('status_pulmo')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'status_pulmo' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'status_pulmo' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💨 STATUS-PULMO
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('aorta_code')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'aorta_code' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'aorta_code' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 AORTA-CODE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('graft_pulse')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'graft_pulse' ? '#2dd4bf' : 'var(--text-muted)',
                  borderBottom: currentTab === 'graft_pulse' ? '2.5px solid #2dd4bf' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫀 GRAFT-PULSE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('reject_guard')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'reject_guard' ? '#fb7185' : 'var(--text-muted)',
                  borderBottom: currentTab === 'reject_guard' ? '2.5px solid #fb7185' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛡️ REJECT-GUARD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('immuno_tdm')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'immuno_tdm' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'immuno_tdm' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💊 IMMUNO-TDM
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('prophylax_rx')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'prophylax_rx' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'prophylax_rx' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛡️ PROPHYLAX-RX
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('neo_vent')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'neo_vent' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'neo_vent' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫁 NEO-VENT
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('congenital_heart')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'congenital_heart' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'congenital_heart' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ❤️ CONGENITAL-HEART
              </button>
                          <button
                type="button"
                onClick={() => setCurrentTab('pphn_residual')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'pphn_residual' ? '#0ea5e9' : 'var(--text-muted)',
                  borderBottom: currentTab === 'pphn_residual' ? '2.5px solid #0ea5e9' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💨 PPHN-RESIDUAL
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('surg_neo')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'surg_neo' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'surg_neo' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👶 SURG-NEO
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('icp_crisis')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'icp_crisis' ? '#8b5cf6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'icp_crisis' ? '2.5px solid #8b5cf6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧠 ICP-CRISIS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('subarach_nav')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'subarach_nav' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'subarach_nav' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ SUBARACH-NAV
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('status_epilepticus')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'status_epilepticus' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'status_epilepticus' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ STATUS-EPILEPTICUS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('spinal_cord')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'spinal_cord' ? '#14b8a6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'spinal_cord' ? '2.5px solid #14b8a6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🦴 SPINAL-CORD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('maternal_code')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'maternal_code' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'maternal_code' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🤰 MATERNAL-CODE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('preeclampsia_shield')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'preeclampsia_shield' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'preeclampsia_shield' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛡️ PREECLAMPSIA-SHIELD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ob_hemorrhage')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ob_hemorrhage' ? '#e11d48' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ob_hemorrhage' ? '2.5px solid #e11d48' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 OB-HEMORRHAGE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('burn_resus')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'burn_resus' ? '#ea580c' : 'var(--text-muted)',
                  borderBottom: currentTab === 'burn_resus' ? '2.5px solid #ea580c' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔥 BURN-RESUS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('century_orchestrator')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'century_orchestrator' ? '#8b5cf6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'century_orchestrator' ? '2.5px solid #8b5cf6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👑 CENTURY-ORCHESTRATOR
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('icu_simulator')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'icu_simulator' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'icu_simulator' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏥 ICU-SIMULATOR
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('fhir_cds_gateway')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'fhir_cds_gateway' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'fhir_cds_gateway' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ FHIR-CDS-GATEWAY
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ambient_code')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ambient_code' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ambient_code' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🎙️ AMBIENT-CODE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('extreme_medicine')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'extreme_medicine' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'extreme_medicine' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🛰️ SUITE-6-EXTREME
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('space_medicine')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'space_medicine' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'space_medicine' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🌌 SUITE-7-SPACE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('closed_loop_icu')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'closed_loop_icu' ? '#10b981' : 'var(--text-muted)',
                  borderBottom: currentTab === 'closed_loop_icu' ? '2.5px solid #10b981' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🤖 SUITE-8-AUTONOMOUS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('precision_governance')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'precision_governance' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'precision_governance' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚖️ SUITE-9-PRECISION
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('specialty_critical_care')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'specialty_critical_care' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'specialty_critical_care' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 SUITE-10-SPECIALTY
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('trauma_microvascular')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'trauma_microvascular' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'trauma_microvascular' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩹 SUITE-11-TRAUMA
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cardiothoracic_mcs')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cardiothoracic_mcs' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cardiothoracic_mcs' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫀 SUITE-12-CARDIO-MCS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('endocrine_hyperthermia_onco')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'endocrine_hyperthermia_onco' ? '#f97316' : 'var(--text-muted)',
                  borderBottom: currentTab === 'endocrine_hyperthermia_onco' ? '2.5px solid #f97316' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🔥 SUITE-13-ENDOCRINE
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('vascular_portal_derm_ob')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'vascular_portal_derm_ob' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'vascular_portal_derm_ob' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩺 SUITE-14-VASCULAR-OB
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('tox_nsti_ophth')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'tox_nsti_ophth' ? '#a855f7' : 'var(--text-muted)',
                  borderBottom: currentTab === 'tox_nsti_ophth' ? '2.5px solid #a855f7' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚗️ SUITE-15-TOX-150
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('rare_emergencies')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'rare_emergencies' ? '#3b82f6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'rare_emergencies' ? '2.5px solid #3b82f6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🫐 SUITE-16-RARE-CRIT
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('neuro_tox_env_heme')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'neuro_tox_env_heme' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'neuro_tox_env_heme' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧠 SUITE-17-NEURO-HEME
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cardiotox_hypo_coag_gbs')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cardiotox_hypo_coag_gbs' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cardiotox_hypo_coag_gbs' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ❄️ SUITE-18-HIET-COAG
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('tox_endo_ortho_nutr')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'tox_endo_ortho_nutr' ? '#f59e0b' : 'var(--text-muted)',
                  borderBottom: currentTab === 'tox_endo_ortho_nutr' ? '2.5px solid #f59e0b' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ SUITE-19-TOX-ORTHO
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('antidotes_hrs_peds')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'antidotes_hrs_peds' ? '#ef4444' : 'var(--text-muted)',
                  borderBottom: currentTab === 'antidotes_hrs_peds' ? '2.5px solid #ef4444' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ☣️ SUITE-20-ANTIDOTES
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('iron_hyperk_hit_glaucoma_botulism')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'iron_hyperk_hit_glaucoma_botulism' ? '#f97316' : 'var(--text-muted)',
                  borderBottom: currentTab === 'iron_hyperk_hit_glaucoma_botulism' ? '2.5px solid #f97316' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🩸 SUITE-21-EMERG-TOX
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('pheo_inh_sulf_wernicke_mtx')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'pheo_inh_sulf_wernicke_mtx' ? '#c084fc' : 'var(--text-muted)',
                  borderBottom: currentTab === 'pheo_inh_sulf_wernicke_mtx' ? '2.5px solid #c084fc' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🌋 SUITE-22-METAB-TOX
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('hypona_hf_ie_colch_epi')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'hypona_hf_ie_colch_epi' ? '#38bdf8' : 'var(--text-muted)',
                  borderBottom: currentTab === 'hypona_hf_ie_colch_epi' ? '2.5px solid #38bdf8' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                💧 SUITE-23-CRIT-GUARD
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('brugada_leuko_symp_priapism_rabies')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'brugada_leuko_symp_priapism_rabies' ? '#eab308' : 'var(--text-muted)',
                  borderBottom: currentTab === 'brugada_leuko_symp_priapism_rabies' ? '2.5px solid #eab308' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                ⚡ SUITE-24-STORM-PEP
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ces_boerhaave_mala_gca_itb')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ces_boerhaave_mala_gca_itb' ? '#22c55e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ces_boerhaave_mala_gca_itb' ? '2.5px solid #22c55e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏆 SUITE-25-PHASE-200
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('crao_amatoxin_sea_nmda_vpa')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'crao_amatoxin_sea_nmda_vpa' ? '#06b6d4' : 'var(--text-muted)',
                  borderBottom: currentTab === 'crao_amatoxin_sea_nmda_vpa' ? '2.5px solid #06b6d4' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                👁️ SUITE-26-NEURO-TOX
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('ectopic_theo_svc_ludwigs_paraquat')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'ectopic_theo_svc_ludwigs_paraquat' ? '#f43f5e' : 'var(--text-muted)',
                  borderBottom: currentTab === 'ectopic_theo_svc_ludwigs_paraquat' ? '2.5px solid #f43f5e' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🚨 SUITE-27-OB-AIRWAY
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('cvst_lead_ppcm_sbp_trali')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'cvst_lead_ppcm_sbp_trali' ? '#ec4899' : 'var(--text-muted)',
                  borderBottom: currentTab === 'cvst_lead_ppcm_sbp_trali' ? '2.5px solid #ec4899' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🧠 SUITE-28-NEURO-HEME
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('megacolon_porphyria_tetanus_altitude_intussus')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'megacolon_porphyria_tetanus_altitude_intussus' ? '#14b8a6' : 'var(--text-muted)',
                  borderBottom: currentTab === 'megacolon_porphyria_tetanus_altitude_intussus' ? '2.5px solid #14b8a6' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🏔️ SUITE-29-GI-ENV-PEDS
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('lemierre_marine_reyes_ercp_volvulus')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentTab === 'lemierre_marine_reyes_ercp_volvulus' ? '#0ea5e9' : 'var(--text-muted)',
                  borderBottom: currentTab === 'lemierre_marine_reyes_ercp_volvulus' ? '2.5px solid #0ea5e9' : 'none',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                🌊 SUITE-30-ID-GI-TOX
              </button>
</div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              {/* Push Notification Bell & Dropdown */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifMenu(!showNotifMenu);
                    setUnreadNotifsCount(0);
                  }}
                  style={{
                    position: 'relative',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    color: unreadNotifsCount > 0 ? '#ef4444' : 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    outline: 'none'
                  }}
                  title="Real-time Clinical Notifications"
                >
                  <Bell size={16} />
                  {unreadNotifsCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      backgroundColor: '#ef4444',
                      color: 'white',
                      fontSize: '9px',
                      fontWeight: 'bold',
                      borderRadius: '10px',
                      padding: '1px 5px',
                      minWidth: '14px',
                      textAlign: 'center',
                      boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                    }}>
                      {unreadNotifsCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifMenu && (
                  <div style={{
                    position: 'absolute',
                    top: '38px',
                    right: 0,
                    width: '320px',
                    maxHeight: '400px',
                    backgroundColor: '#0f172a',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '10px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 1000,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      padding: '10px 14px',
                      borderBottom: '1px solid var(--glass-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'rgba(255,255,255,0.02)'
                    }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'white' }}>
                        Notifications ({notifications.length})
                      </span>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setNotifications([])}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            fontSize: '10px',
                            cursor: 'pointer'
                          }}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', padding: '6px' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px' }}>
                          No active notifications.
                        </div>
                      ) : (
                        notifications.map((n, idx) => {
                          const badgeBg = n.severity === 'critical' ? 'rgba(239, 68, 68, 0.2)' : n.severity === 'warning' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)';
                          const badgeColor = n.severity === 'critical' ? '#ef4444' : n.severity === 'warning' ? '#f59e0b' : '#3b82f6';
                          return (
                            <div
                              key={n.id || idx}
                              onClick={() => {
                                if (n.sessionId) {
                                  loadSessionDetails(n.sessionId);
                                  setCurrentTab('workspace');
                                  setShowNotifMenu(false);
                                }
                              }}
                              style={{
                                padding: '10px',
                                borderRadius: '6px',
                                marginBottom: '4px',
                                backgroundColor: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.04)',
                                cursor: n.sessionId ? 'pointer' : 'default',
                                textAlign: 'left',
                                transition: 'background 0.2s'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                <span style={{
                                  fontSize: '9px',
                                  fontWeight: 'bold',
                                  backgroundColor: badgeBg,
                                  color: badgeColor,
                                  padding: '1px 6px',
                                  borderRadius: '4px'
                                }}>
                                  {n.title}
                                </span>
                                <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                  {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p style={{ margin: '3px 0 0 0', fontSize: '11px', color: 'var(--text-main)', lineHeight: '1.3' }}>
                                {n.message}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Clinician: <strong>{clinician?.email}</strong>
              </span>
              <button 
                type="button"
                onClick={() => {
                  setToken('');
                  setCurrentTab('workspace');
                }} 
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  color: '#ef4444',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Portal Sign Out
              </button>
            </div>
          </div>

          {/* Floating Push Notification Toast */}
          {activeToast && (
            <div style={{
              position: 'fixed',
              top: '70px',
              right: '24px',
              zIndex: 9999,
              maxWidth: '380px',
              backgroundColor: '#0f172a',
              border: `1px solid ${activeToast.severity === 'critical' ? 'rgba(239, 68, 68, 0.6)' : activeToast.severity === 'warning' ? 'rgba(245, 158, 11, 0.6)' : 'rgba(59, 130, 246, 0.6)'}`,
              borderRadius: '10px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
              padding: '14px 16px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              <span style={{ fontSize: '20px' }}>
                {activeToast.severity === 'critical' ? '🚨' : activeToast.severity === 'warning' ? '⚠️' : '🔔'}
              </span>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: activeToast.severity === 'critical' ? '#ef4444' : activeToast.severity === 'warning' ? '#f59e0b' : '#3b82f6'
                  }}>
                    {activeToast.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveToast(null)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '14px', cursor: 'pointer', lineHeight: 1 }}
                  >
                    &times;
                  </button>
                </div>
                <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--text-main)', lineHeight: '1.3' }}>
                  {activeToast.message}
                </p>
                {activeToast.sessionId && (
                  <button
                    type="button"
                    onClick={() => {
                      loadSessionDetails(activeToast.sessionId);
                      setCurrentTab('workspace');
                      setActiveToast(null);
                    }}
                    style={{
                      marginTop: '8px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '4px',
                      color: 'white',
                      fontSize: '10px',
                      padding: '3px 8px',
                      cursor: 'pointer'
                    }}
                  >
                    Inspect Session →
                  </button>
                )}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            {currentTab === 'security' ? (
              renderSecurityObservability()
            ) : currentTab === 'analytics' ? (
              renderAnalyticsDashboard()
            ) : currentTab === 'ehr_sandbox' ? (
              renderEhrSandbox()
            ) : currentTab === 'ambient_scribe' ? (
              renderAmbientScribe()
            ) : currentTab === 'followup_tracker' ? (
              renderFollowUpTracker()
            ) : currentTab === 'orders' ? (
              renderClinicalOrders()
            ) : currentTab === 'telehealth' ? (
              renderTelehealthConsult()
            ) : currentTab === 'waiting_room' ? (
              renderWaitingRoomQueue()
            ) : currentTab === 'trials' ? (
              renderClinicalTrials()
            ) : currentTab === 'conference' ? (
              renderCaseConference()
            ) : currentTab === 'billing_prior_auth' ? (
              renderBillingPriorAuth()
            ) : currentTab === 'specialized_triage' ? (
              renderSpecializedTriage()
            ) : currentTab === 'cac_coding' ? (
              renderCacCoding()
            ) : currentTab === 'antimicrobial_pgx' ? (
              renderAntimicrobialPgx()
            ) : currentTab === 'referrals' ? (
              renderReferralManager()
            ) : currentTab === 'ipass_rounding' ? (
              renderIpassRounding()
            ) : currentTab === 'population_health' ? (
              renderPopulationHealth()
            ) : currentTab === 'sepsis_watchdog' ? (
              renderSepsisWatchdog()
            ) : currentTab === 'revcycle_appeals' ? (
              renderRevCycleAppeals()
            ) : currentTab === 'hospital_at_home' ? (
              renderHospitalAtHome()
            ) : currentTab === 'voice_biomarkers' ? (
              renderVoiceBiomarkers()
            ) : currentTab === 'transfer_center' ? (
              renderTransferCenter()
            ) : currentTab === 'perioperative' ? (
              renderPerioperative()
            ) : currentTab === 'infection_control' ? (
              renderInfectionControl()
            ) : currentTab === 'meds_to_beds' ? (
              renderMedsToBeds()
            ) : currentTab === 'genomic_tumor_board' ? (
              renderGenomicTumorBoard()
            ) : currentTab === 'behavioral_health' ? (
              renderBehavioralHealth()
            ) : currentTab === 'icu_shock' ? (
              renderIcuShock()
            ) : currentTab === 'autonomous_cdi' ? (
              renderCdiHub()
            ) : currentTab === 'organ_transplant' ? (
              renderOrganMatchHub()
            ) : currentTab === 'labor_delivery' ? (
              renderLaborDeliveryHub()
            ) : currentTab === 'cleanroom_compounding' ? (
              renderCleanroomHub()
            ) : currentTab === 'code_stroke' ? (
              renderStrokeCommandHub()
            ) : currentTab === 'hemo_surge' ? (
              renderHemoSurgeCommand()
            ) : currentTab === 'cath_alert' ? (
              renderCathAlertHub()
            ) : currentTab === 'mcs_hub' ? (
              renderMcsHub()
            ) : currentTab === 'trauma_one' ? (
              renderTraumaOneHub()
            ) : currentTab === 'nrp_safe' ? (
              renderNrpSafeHub()
            ) : currentTab === 'airway_code' ? (
              renderAirwayCodeHub()
            ) : currentTab === 'tox_alert' ? (
              renderToxAlertHub()
            ) : currentTab === 'crrt_navigator' ? (
              renderCrrtNavigatorHub()
            ) : currentTab === 'theranostics' ? (
              renderTheranosticsHub()
            ) : currentTab === 'hemo_swan' ? (
              renderHemoSwanHub()
            ) : currentTab === 'spine_alert' ? (
              renderSpineAlertHub()
            ) : currentTab === 'cbrne_triage' ? (
              renderCbrneTriageHub()
            ) : currentTab === 'hbot_safe' ? (
              renderHbotSafeHub()
            ) : currentTab === 'liver_alive' ? (
              renderLiverAliveHub()
            ) : currentTab === 'cds_hooks' ? (
              renderCdsHooksHub()
            ) : currentTab === 'tele_icu' ? (
              renderTeleIcuHub()
            ) : currentTab === 'neuro_crit' ? (
              renderNeuroCritHub()
            ) : currentTab === 'cell_shield' ? (
              renderCellShieldHub()
            ) : currentTab === 'ecpr_command' ? (
              renderEcprCommandHub()
            ) : currentTab === 'twin_orchestra' ? (
              renderTwinOrchestraHub()
            ) : currentTab === 'vascular_limb' ? (
              renderVascularLimbHub()
            ) : currentTab === 'metabolic_keto' ? (
              renderMetabolicKetoHub()
            ) : currentTab === 'coag_rotem' ? (
              renderCoagRotemHub()
            ) : currentTab === 'rounding_hud' ? (
              renderRoundingHudHub()
            ) : currentTab === 'pancreas_alert' ? (
              renderPancreasAlertHub()
            ) : currentTab === 'pheresis_cmd' ? (
              renderPheresisCmdHub()
            ) : currentTab === 'vad_pulse' ? (
              renderVadPulseHub()
            ) : currentTab === 'comfort_care' ? (
              renderComfortCareHub()
            ) : currentTab === 'code_navigator' ? (
              renderCodeNavigatorHub()
            ) : currentTab === 'pneumo_drain' ? (
              renderPneumoDrainHub()
            ) : currentTab === 'status_pulmo' ? (
              renderStatusPulmoHub()
            ) : currentTab === 'aorta_code' ? (
              renderAortaCodeHub()
            ) : currentTab === 'graft_pulse' ? (
              renderGraftPulseHub()
            ) : currentTab === 'reject_guard' ? (
              renderRejectGuardHub()
            ) : currentTab === 'immuno_tdm' ? (
              renderImmunoTdmHub()
            ) : currentTab === 'prophylax_rx' ? (
              renderProphylaxRxHub()
            ) : currentTab === 'neo_vent' ? (
              renderNeoVentHub()
            ) : currentTab === 'congenital_heart' ? (
              renderCongenitalHeartHub()
            ) : currentTab === 'pphn_residual' ? (
              renderPphnResidualHub()
            ) : currentTab === 'surg_neo' ? (
              renderSurgNeoHub()
            ) : currentTab === 'icp_crisis' ? (
              renderIcpCrisisHub()
            ) : currentTab === 'subarach_nav' ? (
              renderSubarachNavHub()
            ) : currentTab === 'status_epilepticus' ? (
              renderStatusEpilepticusHub()
            ) : currentTab === 'spinal_cord' ? (
              renderSpinalCordHub()
            ) : currentTab === 'maternal_code' ? (
              renderMaternalCodeHub()
            ) : currentTab === 'preeclampsia_shield' ? (
              renderPreeclampsiaShieldHub()
            ) : currentTab === 'ob_hemorrhage' ? (
              renderObHemorrhageHub()
            ) : currentTab === 'burn_resus' ? (
              renderBurnResusHub()
            ) : currentTab === 'century_orchestrator' ? (
              renderCenturyOrchestratorHub()
            ) : currentTab === 'icu_simulator' ? (
              renderIcuSimulatorHub()
            ) : currentTab === 'fhir_cds_gateway' ? (
              renderFhirCdsHub()
            ) : currentTab === 'ambient_code' ? (
              renderAmbientCodeHub()
            ) : currentTab === 'extreme_medicine' ? (
              renderExtremeMedicineSuiteHub()
            ) : currentTab === 'space_medicine' ? (
              renderSpaceMedicineSuiteHub()
            ) : currentTab === 'closed_loop_icu' ? (
              renderClosedLoopIcuSuiteHub()
            ) : currentTab === 'precision_governance' ? (
              renderPrecisionGovernanceSuiteHub()
            ) : currentTab === 'specialty_critical_care' ? (
              renderSpecialtyCriticalCareSuiteHub()
            ) : currentTab === 'trauma_microvascular' ? (
              renderTraumaMicrovascularSuiteHub()
            ) : currentTab === 'cardiothoracic_mcs' ? (
              renderCardiothoracicMcsSuiteHub()
            ) : currentTab === 'endocrine_hyperthermia_onco' ? (
              renderEndocrineHyperthermiaOncoSuiteHub()
            ) : currentTab === 'vascular_portal_derm_ob' ? (
              renderVascularPortalDermObSuiteHub()
            ) : currentTab === 'tox_nsti_ophth' ? (
              renderToxNstiOphthSuiteHub()
            ) : currentTab === 'rare_emergencies' ? (
              renderRareEmergenciesSuiteHub()
            ) : currentTab === 'neuro_tox_env_heme' ? (
              renderNeuroToxEnvHemeSuiteHub()
            ) : currentTab === 'cardiotox_hypo_coag_gbs' ? (
              renderCardiotoxHypoCoagGbsSuiteHub()
            ) : currentTab === 'tox_endo_ortho_nutr' ? (
              renderToxEndoOrthoNutrSuiteHub()
            ) : currentTab === 'antidotes_hrs_peds' ? (
              renderAntidotesHrsPedsSuiteHub()
            ) : currentTab === 'iron_hyperk_hit_glaucoma_botulism' ? (
              renderIronHyperkHitGlaucomaBotulismSuiteHub()
            ) : currentTab === 'pheo_inh_sulf_wernicke_mtx' ? (
              renderPheoInhSulfWernickeMtxSuiteHub()
            ) : currentTab === 'hypona_hf_ie_colch_epi' ? (
              renderHyponaHfIeColchEpiSuiteHub()
            ) : currentTab === 'brugada_leuko_symp_priapism_rabies' ? (
              renderBrugadaLeukoSympPriapismRabiesSuiteHub()
            ) : currentTab === 'ces_boerhaave_mala_gca_itb' ? (
              renderCesBoerhaaveMalaGcaItbSuiteHub()
            ) : currentTab === 'crao_amatoxin_sea_nmda_vpa' ? (
              renderCraoAmatoxinSeaNmdaVpaSuiteHub()
            ) : currentTab === 'ectopic_theo_svc_ludwigs_paraquat' ? (
              renderEctopicTheoSvcLudwigsParaquatSuiteHub()
            ) : currentTab === 'cvst_lead_ppcm_sbp_trali' ? (
              renderCvstLeadPpcmSbpTraliSuiteHub()
            ) : currentTab === 'megacolon_porphyria_tetanus_altitude_intussus' ? (
              renderMegacolonPorphyriaTetanusAltitudeIntussusSuiteHub()
            ) : currentTab === 'lemierre_marine_reyes_ercp_volvulus' ? (
              renderLemierreMarineReyesErcpVolvulusSuiteHub()
            ) : (
              <div style={styles.workspace}>
          {/* Left Panel: Sessions List */}
          <div style={styles.listSection} className="glass-panel">
            <div style={styles.sectionHeader}>
              <h3>Intake Sessions</h3>
            </div>
            
            <div style={styles.sessionListScroll}>
              {sessions.length === 0 ? (
                <p style={styles.emptyListText}>No active patient intake sessions.</p>
              ) : (
                sessions.map(s => {
                  const isSelected = selectedSessionId === s.id;
                  const hasEmergency = s.triageLevel === 'emergency';
                  return (
                    <div 
                      key={s.id}
                      onClick={() => loadSessionDetails(s.id)}
                      style={{
                        ...styles.sessionRow,
                        backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)',
                        borderColor: isSelected 
                          ? '#3b82f6' 
                          : hasEmergency 
                            ? 'rgba(239, 68, 68, 0.4)' 
                            : 'var(--glass-border)',
                      }}
                      className={hasEmergency ? 'emergency-panel-glow' : ''}
                    >
                      <div style={styles.rowTop}>
                        <span style={styles.patientName}>{s.patientName}</span>
                        <span className={`triage-badge triage-${s.triageLevel}`}>
                          {s.triageLevel}
                        </span>
                      </div>
                      <div style={styles.rowMiddle}>
                        <span style={styles.dobText}>DOB: {new Date(s.patientDob).toLocaleDateString()}</span>
                        <span style={styles.stepBadge}>Step: {s.currentStep}</span>
                      </div>
                      <div style={styles.rowBottom}>
                        <span style={styles.timeText}>Updated: {new Date(s.updatedAt).toLocaleTimeString()}</span>
                        <span style={{
                          ...styles.statusDot,
                          backgroundColor: s.status === 'escalated' ? '#ef4444' : s.status === 'completed' ? '#10b981' : '#f59e0b'
                        }}></span>
                        <span style={styles.statusLabel}>{s.status}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Active Telephony Live Monitor subpanel */}
            <div style={styles.activeCallsSection}>
              <div style={styles.sectionSubHeader}>
                <span className="pulse-red-dot" style={{ marginRight: '6px' }}></span>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#ef4444' }}>Active Voice Calls ({activeCalls.length})</span>
              </div>
              <div style={styles.activeCallsScroll}>
                {activeCalls.length === 0 ? (
                  <p style={styles.emptySubListText}>No live phone calls currently.</p>
                ) : (
                  activeCalls.map(c => {
                    const isSelected = selectedSessionId === c.sessionId;
                    const hasAlarm = c.vitals && (c.vitals.spo2 < 92 || c.vitals.heartRate > 130);
                    return (
                      <div 
                        key={c.sessionId}
                        onClick={() => loadSessionDetails(c.sessionId)}
                        style={{
                          ...styles.activeCallRow,
                          backgroundColor: isSelected 
                            ? (hasAlarm ? 'rgba(239, 68, 68, 0.1)' : 'rgba(168, 85, 247, 0.1)') 
                            : 'rgba(255,255,255,0.02)',
                          borderColor: isSelected 
                            ? (hasAlarm ? '#ef4444' : '#a855f7') 
                            : (hasAlarm ? 'rgba(239, 68, 68, 0.4)' : 'var(--glass-border)'),
                        }}
                        className={hasAlarm ? "pulse-border-red active-telemetry-alarm" : "pulse-border-purple"}
                      >
                        <div style={styles.activeCallInfo}>
                          <span style={styles.activeCallName}>{c.patientName}</span>
                          <span style={styles.activeCallId}>ID: {c.sessionId.slice(0, 8)}...</span>
                          {c.vitals && (
                            <div style={{ display: 'flex', gap: '8px', fontSize: '10px', marginTop: '4px' }}>
                              <span style={{ color: c.vitals.heartRate > 130 ? '#ef4444' : '#10b981', fontWeight: 'bold' }}>
                                HR: {c.vitals.heartRate}
                              </span>
                              <span style={{ color: c.vitals.spo2 < 92 ? '#ef4444' : '#3b82f6', fontWeight: 'bold' }}>
                                SpO2: {c.vitals.spo2}%
                              </span>
                              <span style={{ color: 'var(--text-muted)' }}>
                                BP: {c.vitals.bpSystolic}/{c.vitals.bpDiastolic}
                              </span>
                            </div>
                          )}
                        </div>
                        <span style={{
                          ...styles.activeCallStatus,
                          backgroundColor: hasAlarm ? 'rgba(239, 68, 68, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                          borderColor: hasAlarm ? 'rgba(239, 68, 68, 0.2)' : 'rgba(168, 85, 247, 0.2)',
                          color: hasAlarm ? '#ef4444' : '#a855f7'
                        }}>
                          {hasAlarm ? 'ALARM' : 'Live'}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Split Workspace details */}
          <div style={styles.detailSection}>
            {isLoading && (
              <div style={styles.spinnerOverlay}>
                <RefreshCw className="pulse-red" size={48} color="#3b82f6" />
                <p style={{ marginTop: '15px', color: 'var(--text-muted)' }}>Loading clinical patient workspace...</p>
              </div>
            )}

            {!sessionDetail ? (
              <div style={styles.emptyWorkspace} className="glass-panel">
                <FileText size={48} color="var(--text-muted)" />
                <h3>No Session Selected</h3>
                <p>Select a patient intake session from the list on the left to review logs, edit summaries, and push charts to the EHR system.</p>
              </div>
            ) : (
              <>
                {(() => {
                  const liveCall = activeCalls.find(c => c.sessionId === selectedSessionId);
                  const hasAlert = liveCall?.vitals && (liveCall.vitals.spo2 < 92 || liveCall.vitals.heartRate > 130);
                  if (!hasAlert) return null;
                  
                  return (
                    <div className="telemetry-emergency-banner animate-pulse" style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid #ef4444',
                      color: '#ef4444',
                      padding: '10px 16px',
                      borderRadius: '8px',
                      margin: '0 20px 15px 20px',
                      fontWeight: 'bold',
                      fontSize: '12px',
                      textAlign: 'left'
                    }}>
                      <span>
                        🚨 CLINICAL ALERT: TELEMETRY DISTRESS ALARM - CRITICAL METRICS (
                        {liveCall.vitals.heartRate > 130 ? `HR: ${liveCall.vitals.heartRate} bpm ` : ''}
                        {liveCall.vitals.spo2 < 92 ? `SpO2: ${liveCall.vitals.spo2}% ` : ''}
                        ) - IMMEDIATE INTERVENTION REQUIRED
                      </span>
                    </div>
                  );
                })()}

                <div style={styles.splitGrid}>
                {/* SOAP Editor workspace */}
                <div style={styles.soapWorkspace} className="glass-panel">
                  <div style={styles.workspaceHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={20} color="#3b82f6" />
                      <h3>Clinical Summary (SOAP Format)</h3>
                    </div>
                    
                    {!isEditing ? (
                      <button onClick={() => setIsEditing(true)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>
                        <Edit3 size={14} /> Edit Summary
                      </button>
                    ) : (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>Cancel</button>
                        <button onClick={handleSaveSummary} className="btn" disabled={isSaving} style={{ padding: '6px 12px', fontSize: '13px' }}>
                          {isSaving ? 'Saving...' : 'Save SOAP Note'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Form fields */}
                  <div style={styles.formWorkspaceScroll}>
                    {/* Clinical Decision Support Warnings */}
                    <div style={styles.cdsContainer}>
                      <div style={styles.cdsHeader}>
                        <ShieldCheck size={18} color={interactions.length > 0 ? '#f59e0b' : '#10b981'} />
                        <h4 style={{ margin: 0, fontSize: '14px', color: interactions.length > 0 ? '#f59e0b' : '#10b981' }}>Clinical Decision Support Alerts</h4>
                      </div>

                      {/* Tab Navigation for CDS */}
                      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px', marginBottom: '4px' }}>
                        <button
                          type="button"
                          onClick={() => setCdsTab('alerts')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: cdsTab === 'alerts' ? '#a855f7' : 'var(--text-muted)',
                            borderBottom: cdsTab === 'alerts' ? '2.5px solid #a855f7' : 'none',
                            padding: '4px 6px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            outline: 'none'
                          }}
                        >
                          Alert Logs ({interactions.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setCdsTab('graph')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: cdsTab === 'graph' ? '#a855f7' : 'var(--text-muted)',
                            borderBottom: cdsTab === 'graph' ? '2.5px solid #a855f7' : 'none',
                            padding: '4px 6px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            outline: 'none'
                          }}
                        >
                          Live Interaction Map 🌐
                        </button>
                        <button
                          type="button"
                          onClick={() => setCdsTab('differential')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: cdsTab === 'differential' ? '#a855f7' : 'var(--text-muted)',
                            borderBottom: cdsTab === 'differential' ? '2.5px solid #a855f7' : 'none',
                            padding: '4px 6px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            outline: 'none'
                          }}
                        >
                          🧠 Differential Diagnosis ({differentialData?.candidates?.length || 0})
                        </button>
                        <button
                          type="button"
                          onClick={() => setCdsTab('photos')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: cdsTab === 'photos' ? '#a855f7' : 'var(--text-muted)',
                            borderBottom: cdsTab === 'photos' ? '2.5px solid #a855f7' : 'none',
                            padding: '4px 6px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            outline: 'none'
                          }}
                        >
                          📷 Clinical Photos ({attachments.length})
                        </button>
                      </div>
                      
                      {cdsTab === 'graph' ? (
                        renderCDSGraph()
                      ) : cdsTab === 'differential' ? (
                        renderDifferentialDiagnosis()
                      ) : cdsTab === 'photos' ? (
                        <ImageGalleryViewer attachments={attachments} />
                      ) : isCheckingInteractions ? (
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, textAlign: 'left' }}>Evaluating clinical interactions...</p>
                      ) : interactions.length === 0 ? (
                        <div style={styles.cdsAlertOk}>
                          <CheckCircle2 size={16} color="#10b981" />
                          <span style={{ fontSize: '12px', color: '#10b981', textAlign: 'left' }}>
                            No drug-drug conflicts or allergen contraindications detected for this patient.
                          </span>
                        </div>
                      ) : (
                        <div style={styles.cdsAlertsList}>
                          {interactions.map((alert: any) => {
                            const isHigh = alert.severity === 'high';
                            return (
                              <div 
                                key={alert.ruleId} 
                                style={{
                                  ...styles.cdsAlertItem,
                                  borderColor: isHigh ? '#ef4444' : '#f59e0b',
                                  backgroundColor: isHigh ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ 
                                    ...styles.cdsAlertBadge, 
                                    backgroundColor: isHigh ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                    color: isHigh ? '#ef4444' : '#f59e0b'
                                  }}>
                                    {alert.severity.toUpperCase()} RISK
                                  </span>
                                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                    {alert.ruleType === 'drug_drug' ? 'Drug-Drug Conflict' : 'Allergy Contraindication'}
                                  </span>
                                </div>
                                <div style={{ fontWeight: 'bold', fontSize: '13px', marginTop: '6px', textAlign: 'left' }}>
                                  {alert.ruleType === 'drug_drug' 
                                    ? `${alert.triggerItem} + ${alert.conflictItem}`
                                    : `Allergen: ${alert.conflictItem} vs. Med: ${alert.triggerItem}`}
                                </div>
                                <p style={{ fontSize: '12px', margin: '4px 0 0 0', color: 'var(--text)', textAlign: 'left' }}>
                                  {alert.description}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Care Gaps Alerts */}
                      {careGaps.length > 0 && (
                        <div style={{ marginTop: '12px', borderTop: '1px solid var(--glass-border)', paddingTop: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <ShieldCheck size={16} color="#f59e0b" />
                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#f59e0b' }}>Protocol Care Gaps ({careGaps.length})</span>
                          </div>
                          <div style={styles.cdsAlertsList}>
                            {careGaps.map((gap: any, index: number) => (
                              <div 
                                key={index} 
                                style={{
                                  ...styles.cdsAlertItem,
                                  borderColor: gap.severity === 'high' ? '#ef4444' : '#f59e0b',
                                  backgroundColor: gap.severity === 'high' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                                  marginBottom: '8px'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ 
                                    ...styles.cdsAlertBadge, 
                                    backgroundColor: gap.severity === 'high' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                    color: gap.severity === 'high' ? '#ef4444' : '#f59e0b'
                                  }}>
                                    {gap.type.toUpperCase().replace('_', ' ')}
                                  </span>
                                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                    CDS Guidelines Match
                                  </span>
                                </div>
                                <div style={{ fontWeight: 'bold', fontSize: '12px', marginTop: '4px', textAlign: 'left', color: 'white' }}>
                                  {gap.conditionName} Protocol Deviation
                                </div>
                                <p style={{ fontSize: '11px', margin: '4px 0 0 0', color: 'var(--text)', textAlign: 'left' }}>
                                  {gap.message}
                                </p>
                                <div style={{ fontSize: '10px', marginTop: '6px', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'left', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '4px' }}>
                                  Protocol: {gap.recommendedProtocol}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={styles.formGroup}>
                      <label>Chief Complaint</label>
                      <input 
                        type="text" 
                        className="input-text" 
                        value={editChiefComplaint} 
                        onChange={e => setEditChiefComplaint(e.target.value)} 
                        disabled={!isEditing} 
                      />
                      {isEditing && renderFieldDiff('chiefComplaint', editChiefComplaint)}
                    </div>

                    <div style={styles.formGroup}>
                      <label>History of Present Illness (HPI)</label>
                      <textarea 
                        className="input-text" 
                        style={styles.textarea} 
                        value={editHpi} 
                        onChange={e => setEditHpi(e.target.value)} 
                        disabled={!isEditing}
                      />
                      {isEditing && renderFieldDiff('historyOfPresentIllness', editHpi)}
                    </div>

                    <div style={styles.formGroup}>
                      <label>Past Medical History</label>
                      <textarea 
                        className="input-text" 
                        style={styles.textarea} 
                        value={editPastHistory} 
                        onChange={e => setEditPastHistory(e.target.value)} 
                        disabled={!isEditing}
                      />
                      {isEditing && renderFieldDiff('pastMedicalHistory', editPastHistory)}
                    </div>

                    <div style={styles.formRow}>
                      <div style={styles.formGroup}>
                        <label>Triage Rationale</label>
                        <div style={styles.rationaleContainer}>
                          <p style={{ fontSize: '13px' }}>{sessionDetail.session.triageRationale || 'No rationale logged.'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Vertical Timeline Card */}
                    {(() => {
                      const buildTimelineEvents = (symptoms: any[], meds: any[], summaryAllergies: string[]) => {
                        const events: { title: string; description: string; type: 'symptom' | 'medication' | 'allergy'; daysAgo: number; isRedFlag?: boolean }[] = [];

                        const parseDurationToDays = (dur: string): number => {
                          if (!dur) return 999;
                          const match = dur.match(/(\d+)\s*(day|week|month|year|hour)/i);
                          if (!match) return 999;
                          const val = parseInt(match[1], 10);
                          const unit = match[2].toLowerCase();
                          if (unit.startsWith('hour')) return 0.1;
                          if (unit.startsWith('day')) return val;
                          if (unit.startsWith('week')) return val * 7;
                          if (unit.startsWith('month')) return val * 30;
                          if (unit.startsWith('year')) return val * 365;
                          return 999;
                        };

                        symptoms.forEach(s => {
                          const daysAgo = parseDurationToDays(s.duration || '');
                          events.push({
                            title: `Onset: ${s.name}`,
                            description: `Severity: ${s.severity} (Duration: ${s.duration || 'Unspecified'})`,
                            type: 'symptom',
                            daysAgo,
                            isRedFlag: s.isRedFlag
                          });
                        });

                        meds.forEach(m => {
                          events.push({
                            title: `Active Medication: ${m.name}`,
                            description: `${m.dosage || ''} ${m.frequency || ''}`.trim(),
                            type: 'medication',
                            daysAgo: 1000
                          });
                        });

                        if (summaryAllergies && Array.isArray(summaryAllergies)) {
                          summaryAllergies.forEach(a => {
                            events.push({
                              title: `Allergy: ${a}`,
                              description: `Contraindicated allergen group`,
                              type: 'allergy',
                              daysAgo: 1001
                            });
                          });
                        }

                        return events.sort((a, b) => a.daysAgo - b.daysAgo);
                      };

                      const timelineEvents = buildTimelineEvents(
                        sessionDetail.symptoms || [],
                        sessionDetail.medications || [],
                        sessionDetail.summary?.summaryData?.allergies || []
                      );

                      return (
                        <div style={styles.timelineCard} className="glass-panel">
                          <div style={styles.cardHeader}>
                            <FileText size={18} color="#3b82f6" />
                            <h3>Patient Intake & History Timeline</h3>
                          </div>
                          
                          <div style={styles.timelineScroll}>
                            {timelineEvents.length === 0 ? (
                              <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>No timeline details extracted.</p>
                            ) : (
                              <div style={styles.timelineContainer}>
                                <div style={styles.timelineLine}></div>
                                
                                {timelineEvents.map((ev, index) => {
                                  const isRed = ev.isRedFlag || ev.type === 'allergy';
                                  return (
                                    <div key={index} style={styles.timelineItem}>
                                      <div style={{
                                        ...styles.timelineNode,
                                        backgroundColor: isRed ? '#ef4444' : ev.type === 'medication' ? '#a855f7' : '#3b82f6',
                                        boxShadow: isRed ? '0 0 8px #ef4444' : 'none'
                                      }}></div>
                                      
                                      <div style={styles.timelineContent}>
                                        <span style={{ 
                                          ...styles.timelineTitle,
                                          color: isRed ? '#ef4444' : 'white'
                                        }}>
                                          {ev.title}
                                        </span>
                                        <span style={styles.timelineDesc}>{ev.description}</span>
                                        {ev.daysAgo !== 999 && ev.daysAgo < 1000 && (
                                          <span style={styles.timelineTimeTag}>
                                            {ev.daysAgo === 0.1 ? 'Hours ago' : ev.daysAgo === 1 ? '1 day ago' : `${ev.daysAgo} days ago`}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Longitudinal Symptom Severity Trend Chart */}
                    {(() => {
                      if (patientHistory.length < 2) {
                        return (
                          <div style={styles.timelineCard} className="glass-panel">
                            <div style={styles.cardHeader}>
                              <FileText size={18} color="#a855f7" />
                              <h3>Longitudinal Symptom Severity Trend</h3>
                            </div>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic', margin: '20px 0', textAlign: 'center' }}>
                              Additional historical sessions required to chart trend (Current: {patientHistory.length}).
                            </p>
                          </div>
                        );
                      }

                      const width = 360;
                      const height = 155;
                      const paddingLeft = 30;
                      const paddingRight = 15;
                      const paddingTop = 15;
                      const paddingBottom = 25;

                      const chartWidth = width - paddingLeft - paddingRight;
                      const chartHeight = height - paddingTop - paddingBottom;

                      const points = patientHistory.map((h) => {
                        const maxSev = getSessionMaxSeverity(h);
                        const date = new Date(h.createdAt);
                        const label = `${date.getMonth() + 1}/${date.getDate()}`;
                        return { maxSev, label, h };
                      });

                      const maxVal = 10;
                      const minVal = 0;

                      const coords = points.map((p, idx) => {
                        const x = paddingLeft + (idx / (points.length - 1)) * chartWidth;
                        const y = paddingTop + chartHeight - ((p.maxSev - minVal) / (maxVal - minVal)) * chartHeight;
                        return { x, y, label: p.label, maxSev: p.maxSev, h: p.h };
                      });

                      let pathD = '';
                      coords.forEach((c, idx) => {
                        if (idx === 0) {
                          pathD += `M ${c.x} ${c.y}`;
                        } else {
                          pathD += ` L ${c.x} ${c.y}`;
                        }
                      });

                      let areaD = pathD;
                      if (coords.length > 0) {
                        areaD += ` L ${coords[coords.length - 1].x} ${paddingTop + chartHeight}`;
                        areaD += ` L ${coords[0].x} ${paddingTop + chartHeight} Z`;
                      }

                      return (
                        <div style={styles.timelineCard} className="glass-panel">
                          <div style={styles.cardHeader}>
                            <FileText size={18} color="#a855f7" />
                            <h3>Longitudinal Symptom Severity Trend</h3>
                          </div>

                          <div style={{ marginTop: '10px', position: 'relative' }}>
                            <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
                              <defs>
                                <linearGradient id="line-gradient" x1="0" y1="0" x2="1" y2="0">
                                  <stop offset="0%" stopColor="#3b82f6" />
                                  <stop offset="100%" stopColor="#a855f7" />
                                </linearGradient>
                                <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="rgba(168, 85, 247, 0.2)" />
                                  <stop offset="100%" stopColor="rgba(168, 85, 247, 0.0)" />
                                </linearGradient>
                              </defs>

                              {[0, 2.5, 5, 7.5, 10].map((v) => {
                                const y = paddingTop + chartHeight - (v / 10) * chartHeight;
                                return (
                                  <g key={v}>
                                    <line 
                                      x1={paddingLeft} 
                                      y1={y} 
                                      x2={width - paddingRight} 
                                      y2={y} 
                                      stroke="rgba(255, 255, 255, 0.05)" 
                                      strokeWidth="1" 
                                      strokeDasharray="4"
                                    />
                                    <text 
                                      x={paddingLeft - 8} 
                                      y={y + 3} 
                                      fill="rgba(255, 255, 255, 0.3)" 
                                      fontSize="8" 
                                      textAnchor="end"
                                    >
                                      {v}
                                    </text>
                                  </g>
                                );
                              })}

                              <path d={areaD} fill="url(#area-gradient)" />

                              <path 
                                d={pathD} 
                                fill="none" 
                                stroke="url(#line-gradient)" 
                                strokeWidth="2.5" 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                              />

                              {coords.map((c, idx) => (
                                <g key={idx}>
                                  <circle 
                                    cx={c.x} 
                                    cy={c.y} 
                                    r="4.5" 
                                    fill="#a855f7" 
                                    stroke="#0f172a" 
                                    strokeWidth="1.5" 
                                    style={{ cursor: 'pointer' }}
                                  />
                                  <title>
                                    {`Session: ${c.label}\nMax Severity: ${c.maxSev}/10\nSymptoms: ${c.h.symptoms.map((s: any) => s.name).join(', ') || 'None'}\n${c.h.vitals ? `Vitals: HR=${c.h.vitals.heartRate} bpm, SpO2=${c.h.vitals.spo2}%` : 'No vitals logged'}`}
                                  </title>
                                  <text 
                                    x={c.x} 
                                    y={paddingTop + chartHeight + 14} 
                                    fill="rgba(255,255,255,0.4)" 
                                    fontSize="8" 
                                    textAnchor="middle"
                                  >
                                    {c.label}
                                  </text>
                                </g>
                              ))}
                            </svg>
                            <p style={{ color: 'var(--text-muted)', fontSize: '9px', marginTop: '6px', textAlign: 'center', fontStyle: 'italic' }}>
                              * Hover over data nodes to review symptoms and vitals.
                            </p>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Vitals Telemetry Playback Slider Card */}
                    {renderVitalsPlayback()}

                    {/* EHR Sync Action Block */}
                    {sessionDetail.summary && (
                      <div style={styles.syncContainer} className="glass-panel">
                        <div style={styles.syncStatusBlock}>
                          <span>EHR Handoff Status:</span>
                          <span style={{ 
                            ...styles.syncStatusBadge,
                            backgroundColor: sessionDetail.summary.status === 'synced' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            color: sessionDetail.summary.status === 'synced' ? '#10b981' : '#f59e0b',
                            borderColor: sessionDetail.summary.status === 'synced' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'
                          }}>
                            {sessionDetail.summary.status.toUpperCase()}
                          </span>
                        </div>
                        {sessionDetail.summary.ehrSyncId && (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                            Ingestion Confirmation ID: <strong>{sessionDetail.summary.ehrSyncId}</strong>
                          </div>
                        )}
                        
                        {sessionDetail.summary.status !== 'synced' && (
                          <button 
                            onClick={handleSyncToEHR} 
                            className="btn" 
                            disabled={isSyncing || sessionDetail.summary.status === 'syncing'}
                            style={{ width: '100%' }}
                          >
                            <Play size={16} /> Sync SOAP to patient EHR portal
                          </button>
                        )}

                        <div style={styles.fhirActionsRow}>
                          <button 
                            onClick={() => handleExportFhir('json')} 
                            className="btn btn-secondary" 
                            disabled={isExporting}
                            style={styles.fhirBtn}
                          >
                            {isExporting && fhirFormat === 'json' ? 'Exporting...' : 'Export FHIR JSON'}
                          </button>
                          <button 
                            onClick={() => handleExportFhir('xml')} 
                            className="btn btn-secondary" 
                            disabled={isExporting}
                            style={styles.fhirBtn}
                          >
                            {isExporting && fhirFormat === 'xml' ? 'Exporting...' : 'Export FHIR XML'}
                          </button>
                        </div>

                        <button 
                          onClick={() => {
                            setShowPrintModal(true);
                            setAttestSoap(false);
                            setAttestTimeline(false);
                            setAttestCds(false);
                            setIsSigned(false);
                          }} 
                          className="btn btn-secondary" 
                          style={{ width: '100%', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                          <Printer size={16} /> Sign & Print SOAP Note
                        </button>
                      </div>
                    )}

                    {/* Patient discharge instructions card */}
                    {sessionDetail.summary && (
                      <div style={{ ...styles.syncContainer, marginTop: '20px' }} className="glass-panel">
                        <div style={styles.syncStatusBlock}>
                          <span>Patient Care Instructions:</span>
                          <span style={{ 
                            ...styles.syncStatusBadge,
                            backgroundColor: dischargeSummary ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            color: dischargeSummary ? '#10b981' : '#f59e0b',
                            borderColor: dischargeSummary ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'
                          }}>
                            {dischargeSummary ? 'READY' : 'NOT GENERATED'}
                          </span>
                        </div>

                        {!dischargeSummary ? (
                          <button 
                            onClick={handleGenerateDischarge} 
                            className="btn" 
                            disabled={isGeneratingDischarge}
                            style={{ width: '100%' }}
                          >
                            {isGeneratingDischarge 
                              ? 'Generating translated instructions...' 
                              : `Generate Post-Visit Discharge Summary (${sessionDetail.session.preferredLanguage || 'en-US'})`}
                          </button>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{
                              background: 'rgba(0,0,0,0.25)',
                              padding: '12px',
                              borderRadius: '6px',
                              maxHeight: '180px',
                              overflowY: 'auto',
                              fontSize: '12px',
                              textAlign: 'left',
                              whiteSpace: 'pre-wrap',
                              border: '1px solid var(--glass-border)',
                              fontFamily: 'sans-serif',
                              color: 'var(--text-main)'
                            }}>
                              {dischargeSummary}
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                              <button 
                                onClick={handleGenerateDischarge} 
                                className="btn btn-secondary" 
                                style={{ flex: 1, fontSize: '12px', padding: '6px 12px' }}
                                disabled={isGeneratingDischarge}
                              >
                                {isGeneratingDischarge ? 'Regenerating...' : 'Regenerate'}
                              </button>
                              <button 
                                onClick={handleDownloadDischarge} 
                                className="btn" 
                                style={{ flex: 1, fontSize: '12px', padding: '6px 12px' }}
                              >
                                Download Guidelines
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Dialog Transcript panel */}
                <div style={styles.transcriptWorkspace} className="glass-panel">
                  <div style={styles.workspaceHeader}>
                    <h3>Dialogue Log & Audits</h3>
                  </div>

                  <div style={styles.transcriptScroll}>
                    {sessionDetail.messages.map((m: any, idx: number) => {
                      const isAgent = m.sender === 'agent';
                      const isFlagged = m.wasFlagged;
                      const isBlocked = m.blockedByGuardrail;
                      
                      return (
                        <div key={idx} style={{
                          ...styles.transcriptRow,
                          borderLeft: isBlocked 
                            ? '3px solid #ef4444' 
                            : isFlagged 
                              ? '3px solid #f59e0b' 
                              : '3px solid transparent',
                          backgroundColor: isBlocked 
                            ? 'rgba(239, 68, 68, 0.05)' 
                            : isFlagged 
                              ? 'rgba(245, 158, 11, 0.05)'
                              : 'transparent'
                        }}>
                          <div style={styles.transcriptMeta}>
                            <span style={{ 
                              fontWeight: 'bold',
                              color: isAgent ? '#60a5fa' : '#c084fc'
                            }}>
                              {isAgent ? 'AI Nurse' : 'Patient'}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {new Date(m.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          
                          <p style={{ fontSize: '13px', margin: '4px 0 0 0' }}>{m.content}</p>
                          
                          {isBlocked && (
                            <span style={styles.safetyFlagBadge}>
                              🚨 Prompt Injection Blocked
                            </span>
                          )}
                          {isFlagged && !isBlocked && (
                            <span style={{ ...styles.safetyFlagBadge, color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                              ⚠️ Emergency Red Flag Triggered
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Clinician live telephony override barge-in console */}
                  {(() => {
                    const isCallLive = activeCalls.some(c => c.sessionId === selectedSessionId);
                    if (!isCallLive) return null;
                    return (
                      <div style={styles.bargeInConsole}>
                        <div style={styles.bargeInHeader}>
                          <span className="pulse-red-dot" style={{ marginRight: '6px' }}></span>
                          <span style={styles.liveLabel}>LIVE TELEPHONY BARGE-IN CONSOLE</span>
                        </div>
                        <div style={styles.bargeInRow}>
                          <input 
                            type="text" 
                            placeholder="Speak direct clinician intervention to patient..." 
                            value={bargeInText}
                            onChange={e => setBargeInText(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') handleSendBargeIn(); }}
                            className="input-text"
                            style={styles.bargeInInput}
                            disabled={isSendingBargeIn}
                          />
                          <button 
                            onClick={handleSendBargeIn} 
                            className="btn" 
                            style={styles.bargeInBtn}
                            disabled={isSendingBargeIn || !bargeInText.trim()}
                          >
                            <Phone size={14} style={{ marginRight: '4px' }} /> Speak
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Floating Toggle Button */}
                <button 
                  onClick={() => setShowCopilotSidebar(prev => !prev)}
                  style={{
                    position: 'fixed',
                    bottom: '24px',
                    right: '24px',
                    width: '56px',
                    height: '56px',
                    borderRadius: '28px',
                    backgroundColor: '#a855f7',
                    border: 'none',
                    color: 'white',
                    boxShadow: '0 4px 16px rgba(168, 85, 247, 0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 999,
                    fontSize: '22px'
                  }}
                  title="AI Clinical Copilot Sidebar"
                >
                  💬
                </button>

                {/* Copilot Sidebar Panel */}
                <div style={{
                  position: 'fixed',
                  top: 0,
                  right: showCopilotSidebar ? 0 : '-370px',
                  width: '350px',
                  height: '100vh',
                  backgroundColor: '#0f172a',
                  borderLeft: '1px solid var(--glass-border)',
                  boxShadow: '-4px 0 24px rgba(0,0,0,0.5)',
                  transition: 'right 0.3s ease-in-out',
                  display: 'flex',
                  flexDirection: 'column',
                  zIndex: 1000,
                  fontFamily: 'sans-serif'
                }}>
                  {/* Sidebar Header */}
                  <div style={{
                    padding: '16px',
                    borderBottom: '1px solid var(--glass-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255,255,255,0.02)'
                  }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '14px', color: 'white', fontWeight: 'bold' }}>Clinical Protocol Copilot</h4>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>RAG Guidelines Assistant</span>
                    </div>
                    <button 
                      onClick={() => setShowCopilotSidebar(false)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        fontSize: '18px',
                        cursor: 'pointer'
                      }}
                    >
                      &times;
                    </button>
                  </div>

                  {/* Message History list */}
                  <div style={{
                    flex: 1,
                    padding: '16px',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    {copilotHistory.length === 0 ? (
                      <div style={{ margin: 'auto', textAlign: 'center', padding: '20px' }}>
                        <span style={{ fontSize: '32px' }}>🩺</span>
                        <h5 style={{ margin: '10px 0 4px 0', fontSize: '13px', color: 'white' }}>Ask Copilot Clinical Questions</h5>
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                          Ask questions about treatment guidelines, drug dosages, or protocol pathways for this patient.
                        </p>
                        
                        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {[
                            'What is the recommended asthma protocol?',
                            'Hypertension medication contraindications?',
                            'Is chewable aspirin required for chest pain?'
                          ].map((prompt, pIdx) => (
                            <button
                              key={pIdx}
                              onClick={() => handleSendCopilotQuery(prompt)}
                              style={{
                                padding: '8px 12px',
                                borderRadius: '6px',
                                border: '1px solid var(--glass-border)',
                                backgroundColor: 'rgba(255,255,255,0.03)',
                                color: 'var(--text)',
                                fontSize: '11px',
                                textAlign: 'left',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)'}
                              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)'}
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      copilotHistory.map((msg, idx) => {
                        const isUser = msg.sender === 'user';
                        return (
                          <div key={idx} style={{
                            alignSelf: isUser ? 'flex-end' : 'flex-start',
                            maxWidth: '85%',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                          }}>
                            <div style={{
                              padding: '10px 12px',
                              borderRadius: '8px',
                              fontSize: '12px',
                              lineHeight: '1.4',
                              color: 'white',
                              textAlign: 'left',
                              backgroundColor: isUser ? '#3b82f6' : 'rgba(255,255,255,0.06)',
                              border: isUser ? 'none' : '1px solid var(--glass-border)',
                              whiteSpace: 'pre-wrap'
                            }}>
                              {msg.text}
                            </div>
                            {!isUser && msg.citations && msg.citations.length > 0 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '2px' }}>
                                {msg.citations.map((cit, cIdx) => (
                                  <span 
                                    key={cIdx} 
                                    style={{
                                      fontSize: '9px',
                                      color: '#a855f7',
                                      backgroundColor: 'rgba(168, 85, 247, 0.1)',
                                      padding: '2px 6px',
                                      borderRadius: '4px',
                                      border: '1px solid rgba(168, 85, 247, 0.2)'
                                    }}
                                    title={`Matching score: ${(cit.similarity * 100).toFixed(1)}%`}
                                  >
                                    📄 {cit.title} ({(cit.similarity * 100).toFixed(0)}%)
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                    {isCopilotLoading && (
                      <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '4px', padding: '8px 12px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Copilot is thinking...</span>
                      </div>
                    )}
                  </div>

                  {/* Input Footer */}
                  <div style={{
                    padding: '12px',
                    borderTop: '1px solid var(--glass-border)',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <input
                      type="text"
                      placeholder="Type clinical question..."
                      value={copilotQuery}
                      onChange={(e) => setCopilotQuery(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSendCopilotQuery(); }}
                      disabled={isCopilotLoading}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: '1px solid var(--glass-border)',
                        backgroundColor: 'rgba(0,0,0,0.2)',
                        color: 'white',
                        fontSize: '12px'
                      }}
                    />
                    <button 
                      onClick={() => handleSendCopilotQuery()}
                      disabled={isCopilotLoading || !copilotQuery.trim()}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '6px',
                        backgroundColor: '#a855f7',
                        border: 'none',
                        color: 'white',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      Ask
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
          </div>
        </div>
      )}
      </div>
      </div>
      )}

      {showFhirModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} className="glass-panel">
            <div style={styles.modalHeader}>
              <h4 style={{ margin: 0, fontSize: '15px' }}>HL7 FHIR R4 Bundle Export Preview ({fhirFormat.toUpperCase()})</h4>
              <button onClick={() => setShowFhirModal(false)} style={styles.closeBtn}>&times;</button>
            </div>
            <div style={styles.modalBody}>
              <pre style={styles.codeBlock}>
                <code>{fhirContent}</code>
              </pre>
            </div>
            <div style={styles.modalFooter}>
              <button onClick={handleCopyToClipboard} className="btn btn-secondary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                Copy to Clipboard
              </button>
              <button onClick={handleDownloadFhirFile} className="btn" style={{ fontSize: '13px', padding: '8px 16px' }}>
                Download .{fhirFormat} File
              </button>
            </div>
          </div>
        </div>
      )}

      {showPrintModal && (
        <div style={styles.modalOverlay} className="no-print">
          <div style={{ ...styles.modalContent, maxWidth: '800px', backgroundColor: '#0f172a' }} className="glass-panel">
            <div style={styles.modalHeader} className="no-print">
              <h4 style={{ margin: 0, fontSize: '15px', color: 'white' }}>Clinical SOAP Note Export & Sign-Off</h4>
              <button onClick={() => setShowPrintModal(false)} style={styles.closeBtn}>&times;</button>
            </div>
            
            <div style={{ ...styles.modalBody, maxHeight: '70vh', overflowY: 'auto', padding: '24px', backgroundColor: '#0f172a' }}>
              
              <div id="clinical-note-print-area" style={{
                backgroundColor: 'white',
                color: '#0f172a',
                padding: '40px',
                borderRadius: '8px',
                fontFamily: 'Georgia, serif',
                textAlign: 'left',
                lineHeight: '1.6',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
              }}>
                <style>
                  {`
                    @media print {
                      body * {
                        visibility: hidden;
                      }
                      #clinical-note-print-area, #clinical-note-print-area * {
                        visibility: visible;
                      }
                      #clinical-note-print-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        box-shadow: none !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        background: white !important;
                        color: #0f172a !important;
                      }
                      .no-print {
                        display: none !important;
                      }
                      h1, h2, h3, h4, h5, h6, p, div, span, li, strong, td, th {
                        color: #0f172a !important;
                      }
                      @page {
                        size: A4;
                        margin: 20mm;
                      }
                    }
                  `}
                </style>

                <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '15px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h1 style={{ margin: 0, fontSize: '20px', color: '#0f172a', fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>INTAKERX CLINICAL PORTAL</h1>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>Automated Patient Intake & Triage Summary</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Date: {new Date(sessionDetail.session.createdAt).toLocaleDateString()}</div>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>Session: {selectedSessionId.substring(0, 8).toUpperCase()}</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                  <div>
                    <strong>Patient Name:</strong> {sessionDetail.session.patientName} <br />
                    <strong>Date of Birth:</strong> {sessionDetail.session.patientDob ? new Date(sessionDetail.session.patientDob).toLocaleDateString() : 'N/A'} <br />
                    <strong>Gender:</strong> {sessionDetail.session.patientSex || 'N/A'}
                  </div>
                  <div>
                    <strong>Insurance Provider:</strong> {sessionDetail.session.insuranceProvider || 'N/A'} <br />
                    <strong>Policy Number:</strong> {sessionDetail.session.insurancePolicy || 'N/A'} <br />
                    <strong>Preferred Language:</strong> {sessionDetail.session.preferredLanguage || 'en-US'}
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', fontSize: '14px', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px' }}>SUBJECTIVE</h3>
                  <div style={{ fontSize: '12px', marginBottom: '15px' }}>
                    <p style={{ margin: '0 0 6px 0' }}><strong>Chief Complaint:</strong> {editChiefComplaint || 'None recorded'}</p>
                    <p style={{ margin: '0 0 6px 0' }}><strong>History of Present Illness (HPI):</strong> {editHpi || 'None recorded'}</p>
                    <p style={{ margin: '0' }}><strong>Past Medical History:</strong> {editPastHistory || 'None recorded'}</p>
                  </div>

                  <h3 style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', fontSize: '14px', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px' }}>OBJECTIVE (VITALS & TELEMETRY)</h3>
                  <div style={{ fontSize: '12px', marginBottom: '15px' }}>
                    {(() => {
                      const latestVitals = sessionDetail.vitals && sessionDetail.vitals.length > 0 
                        ? sessionDetail.vitals[sessionDetail.vitals.length - 1] 
                        : null;
                      if (!latestVitals) {
                        return <p style={{ margin: '0 0 6px 0', fontStyle: 'italic', color: '#64748b' }}>No live vitals telemetry logged during this intake session.</p>;
                      }
                      return (
                        <p style={{ margin: '0 0 6px 0' }}>
                          <strong>Heart Rate:</strong> {latestVitals.heartRate} bpm | 
                          <strong> SpO2:</strong> {latestVitals.spo2}% | 
                          <strong> Blood Pressure:</strong> {latestVitals.bpSystolic}/{latestVitals.bpDiastolic} mmHg
                        </p>
                      );
                    })()}
                    <p style={{ margin: '0' }}><strong>Extracted Symptoms:</strong> {sessionDetail.symptoms?.map((s: any) => `${s.name} (${s.severity})`).join(', ') || 'None recorded'}</p>
                  </div>

                  <h3 style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', fontSize: '14px', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px' }}>ASSESSMENT</h3>
                  <div style={{ fontSize: '12px', marginBottom: '15px' }}>
                    <p style={{ margin: '0 0 4px 0' }}><strong>Triage Level:</strong> {sessionDetail.session.triageLevel?.toUpperCase() || 'ROUTINE'}</p>
                    <p style={{ margin: '0' }}><strong>Clinical Rationale:</strong> {sessionDetail.session.triageRationale || 'Standard triage protocol matched.'}</p>
                  </div>

                  <h3 style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', fontSize: '14px', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px' }}>PLAN</h3>
                  <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                    <p style={{ margin: '0 0 6px 0' }}><strong>Active Medications:</strong> {editMeds?.map((m: any) => `${m.name} ${m.dosage || ''} ${m.frequency || ''}`).join(', ') || 'None reported'}</p>
                    {dischargeSummary && (
                      <div style={{ marginTop: '8px' }}>
                        <strong>Discharge Instructions ({sessionDetail.session.preferredLanguage || 'en-US'}):</strong>
                        <div style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '4px', border: '1px solid #e2e8f0', marginTop: '4px', fontSize: '11px', fontFamily: 'sans-serif' }}>
                          {dischargeSummary}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '10px', marginTop: '20px', fontSize: '10px', color: '#475569' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px' }}>☑</span>
                      <span>I attest that I have reviewed this AI-generated intake note, verified all biometrics, and confirmed the diagnosis and plan.</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px' }}>☑</span>
                      <span>I confirm that all safety checks and clinical protocols have been verified.</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '30px' }}>
                  <div style={{ fontSize: '12px' }}>
                    <strong>Clinician:</strong> {clinician?.name || 'Dr. Smith'} <br />
                    <strong>Attested Date/Time:</strong> {new Date().toLocaleString()}
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    {isSigned && canvasRef.current ? (
                      <img 
                        src={canvasRef.current.toDataURL()} 
                        alt="Clinician Signature" 
                        style={{ maxHeight: '45px', borderBottom: '1px solid #0f172a', paddingBottom: '3px' }}
                      />
                    ) : (
                      <div style={{ width: '150px', height: '40px', borderBottom: '1px dashed #cbd5e1' }}></div>
                    )}
                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '3px' }}>Clinician Authorized Signature</div>
                  </div>
                </div>
              </div>

              <div className="no-print" style={{ marginTop: '20px', padding: '15px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid var(--glass-border)', textAlign: 'left' }}>
                <h5 style={{ margin: '0 0 10px 0', fontSize: '13px', color: 'white', fontWeight: 'bold' }}>1. Attestation Checklist</h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-main)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={attestSoap} onChange={(e) => setAttestSoap(e.target.checked)} />
                    I attest that I have reviewed the clinical SOAP note sections.
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={attestTimeline} onChange={(e) => setAttestTimeline(e.target.checked)} />
                    I verify all patient demographics, timeline details, and vital biometrics.
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={attestCds} onChange={(e) => setAttestCds(e.target.checked)} />
                    I confirm that clinical decision support warnings (drug conflicts, allergens) have been evaluated.
                  </label>
                </div>

                <h5 style={{ margin: '20px 0 10px 0', fontSize: '13px', color: 'white', fontWeight: 'bold' }}>2. Draw Signature Pad (Stylus/Mouse)</h5>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                  <div style={{ border: '1px solid var(--glass-border)', borderRadius: '4px', overflow: 'hidden' }}>
                    <canvas
                      ref={canvasRef}
                      width={300}
                      height={100}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      style={{
                        backgroundColor: '#f1f5f9',
                        cursor: 'crosshair',
                        display: 'block'
                      }}
                    />
                  </div>
                  <button onClick={clearSignature} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                    Clear Signature
                  </button>
                </div>
              </div>

            </div>
            
            <div style={styles.modalFooter} className="no-print">
              <button onClick={() => setShowPrintModal(false)} className="btn btn-secondary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                Cancel
              </button>
              <button 
                onClick={() => window.print()} 
                className="btn" 
                disabled={!attestSoap || !attestTimeline || !attestCds || !isSigned}
                style={{ fontSize: '13px', padding: '8px 16px' }}
              >
                Print SOAP Note to PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  authContainer: {
    maxWidth: '450px',
    width: '100%',
    margin: '120px auto',
    padding: '40px',
  },
  authHeader: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  authIcon: {
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: 'rgba(16,185,129,0.1)',
    border: '1px solid rgba(16,185,129,0.2)',
    marginBottom: '15px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  errorAlert: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '6px',
    padding: '12px',
    fontSize: '14px',
    textAlign: 'center'
  },
  workspace: {
    display: 'flex',
    flex: 1,
    gap: '20px',
    height: '100%',
    minHeight: '0'
  },
  listSection: {
    flex: 1,
    maxWidth: '350px',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: '0'
  },
  sectionHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid var(--glass-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  signoutLink: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    fontSize: '12px'
  },
  sessionListScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  sessionRow: {
    padding: '14px',
    borderRadius: '8px',
    border: '1px solid',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    transition: 'all 0.2s ease'
  },
  rowTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  patientName: {
    fontWeight: 'bold',
    fontSize: '14px'
  },
  rowMiddle: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: 'var(--text-muted)'
  },
  dobText: {},
  stepBadge: {
    background: 'rgba(255,255,255,0.03)',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid var(--glass-border)'
  },
  rowBottom: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '11px',
    color: 'var(--text-muted)',
    gap: '6px'
  },
  timeText: {
    flex: 1
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%'
  },
  statusLabel: {
    textTransform: 'capitalize'
  },
  detailSection: {
    flex: 3,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: '0',
    position: 'relative'
  },
  emptyWorkspace: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    textAlign: 'center',
    gap: '15px'
  },
  splitGrid: {
    display: 'flex',
    gap: '20px',
    height: '100%',
    minHeight: '0'
  },
  soapWorkspace: {
    flex: 1.2,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: '0'
  },
  workspaceHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid var(--glass-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  formWorkspaceScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  },
  textarea: {
    height: '120px',
    fontFamily: 'inherit'
  },
  rationaleContainer: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--glass-border)',
    borderRadius: '6px',
    padding: '12px'
  },
  syncContainer: {
    padding: '16px',
    border: '1px solid var(--glass-border-glow)',
    backgroundColor: 'rgba(59, 130, 246, 0.02)'
  },
  syncStatusBlock: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px',
    fontWeight: 'bold',
    marginBottom: '10px'
  },
  syncStatusBadge: {
    fontSize: '11px',
    padding: '3px 8px',
    borderRadius: '4px',
    border: '1px solid'
  },
  transcriptWorkspace: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: '0'
  },
  transcriptScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  transcriptRow: {
    padding: '10px 14px',
    borderRadius: '6px',
    borderLeftWidth: '3px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    background: 'rgba(255,255,255,0.01)',
    border: '1px solid var(--glass-border)'
  },
  transcriptMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px'
  },
  safetyFlagBadge: {
    fontSize: '10px',
    fontWeight: 'bold',
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '4px',
    padding: '2px 6px',
    marginTop: '6px',
    width: 'fit-content'
  },
  diffPanel: {
    marginTop: '6px',
    padding: '8px',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '6px'
  },
  diffHeader: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    fontWeight: 'bold',
    display: 'block',
    marginBottom: '4px'
  },
  diffComparison: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    fontSize: '12px',
    fontFamily: 'monospace'
  },
  diffDeleted: {
    color: '#f87171',
    textDecoration: 'line-through'
  },
  diffAdded: {
    color: '#4ade80'
  },
  emptyListText: {
    color: 'var(--text-muted)',
    fontSize: '13px',
    textAlign: 'center',
    padding: '20px'
  },
  spinnerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(9, 13, 22, 0.85)',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  fhirActionsRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px',
    width: '100%'
  },
  fhirBtn: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '12px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    zIndex: 999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  modalContent: {
    width: '100%',
    maxWidth: '800px',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#0f172a',
    border: '1px solid var(--glass-border-glow)',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
  },
  modalHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid var(--glass-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modalBody: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    backgroundColor: 'rgba(0, 0, 0, 0.3)'
  },
  modalFooter: {
    padding: '16px 20px',
    borderTop: '1px solid var(--glass-border)',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '24px',
    cursor: 'pointer',
    lineHeight: '1'
  },
  codeBlock: {
    margin: 0,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
    fontFamily: 'monospace',
    fontSize: '12px',
    color: '#818cf8',
    backgroundColor: '#0a0d16',
    padding: '16px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    textAlign: 'left'
  },
  cdsContainer: {
    padding: '16px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--glass-border)',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '10px'
  },
  cdsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '8px'
  },
  cdsAlertOk: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    backgroundColor: 'rgba(16,185,129,0.05)',
    border: '1px solid rgba(16,185,129,0.15)',
    borderRadius: '6px'
  },
  cdsAlertsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  cdsAlertItem: {
    padding: '12px',
    borderRadius: '6px',
    borderLeftWidth: '4px',
    borderLeftStyle: 'solid',
    borderTop: '1px solid rgba(255,255,255,0.02)',
    borderRight: '1px solid rgba(255,255,255,0.02)',
    borderBottom: '1px solid rgba(255,255,255,0.02)',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left'
  },
  cdsAlertBadge: {
    fontSize: '10px',
    fontWeight: 'bold',
    padding: '2px 6px',
    borderRadius: '4px',
    width: 'fit-content'
  },
  timelineCard: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '15px'
  },
  timelineScroll: {
    maxHeight: '260px',
    overflowY: 'auto',
    paddingRight: '5px'
  },
  timelineContainer: {
    position: 'relative',
    paddingLeft: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    textAlign: 'left'
  },
  timelineLine: {
    position: 'absolute',
    left: '4px',
    top: '5px',
    bottom: '5px',
    width: '2px',
    backgroundColor: 'var(--glass-border)'
  },
  timelineItem: {
    position: 'relative',
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start'
  },
  timelineNode: {
    position: 'absolute',
    left: '-20px',
    top: '5px',
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    zIndex: 2
  },
  timelineContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px'
  },
  timelineTitle: {
    fontSize: '13px',
    fontWeight: 'bold'
  },
  timelineDesc: {
    fontSize: '11px',
    color: 'var(--text-muted)'
  },
  timelineTimeTag: {
    fontSize: '9px',
    color: '#3b82f6',
    background: 'rgba(59, 130, 246, 0.1)',
    borderRadius: '3px',
    padding: '1px 4px',
    width: 'fit-content',
    marginTop: '2px'
  },
  activeCallsSection: {
    borderTop: '1px solid var(--glass-border)',
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    maxHeight: '40%',
    minHeight: '180px',
    textAlign: 'left'
  },
  sectionSubHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '4px'
  },
  activeCallsScroll: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  emptySubListText: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: '10px',
    width: '100%'
  },
  activeCallRow: {
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid var(--glass-border)',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'all 0.2s ease'
  },
  activeCallInfo: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left'
  },
  activeCallName: {
    fontSize: '13px',
    fontWeight: 'bold'
  },
  activeCallId: {
    fontSize: '10px',
    color: 'var(--text-muted)'
  },
  activeCallStatus: {
    fontSize: '10px',
    fontWeight: 'bold',
    color: '#a855f7',
    background: 'rgba(168, 85, 247, 0.1)',
    border: '1px solid rgba(168, 85, 247, 0.2)',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  bargeInConsole: {
    borderTop: '1px solid var(--glass-border)',
    padding: '16px',
    backgroundColor: 'rgba(168, 85, 247, 0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  bargeInHeader: {
    display: 'flex',
    alignItems: 'center',
    textAlign: 'left'
  },
  liveLabel: {
    fontSize: '11px',
    fontWeight: 'bold',
    color: '#ef4444',
    letterSpacing: '0.5px'
  },
  bargeInRow: {
    display: 'flex',
    gap: '8px'
  },
  bargeInInput: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '13px'
  },
  bargeInBtn: {
    padding: '8px 16px',
    fontSize: '13px',
    backgroundColor: '#a855f7',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center'
  }
};
