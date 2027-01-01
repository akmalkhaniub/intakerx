import { Pool } from 'pg';
import { config } from './config';

// Create a connection pool pointing to the target database
export const pool = new Pool({
  connectionString: config.databaseUrl,
});

// A helper to query the database
export const query = (text: string, params?: any[]) => pool.query(text, params);

export async function bootstrap() {
  console.log('Initializing database bootstrap...');
  
  // 1. Connect to default 'postgres' database to check if 'intakerx' exists
  const pgUrl = config.databaseUrl.replace(/\/intakerx(\?.*)?$/, '/postgres$1');
  const bootstrapPool = new Pool({ connectionString: pgUrl });
  
  try {
    const dbCheck = await bootstrapPool.query(
      "SELECT 1 FROM pg_database WHERE datname = 'intakerx'"
    );
    
    if (dbCheck.rowCount === 0) {
      console.log("Database 'intakerx' not found. Creating...");
      // CREATE DATABASE cannot run inside a transaction block or with active transactions
      await bootstrapPool.query('CREATE DATABASE intakerx');
      console.log("Database 'intakerx' created successfully.");
    } else {
      console.log("Database 'intakerx' already exists.");
    }
  } catch (error) {
    console.error('Error checking/creating database:', error);
    throw error;
  } finally {
    await bootstrapPool.end();
  }

  // 2. Connect to the 'intakerx' database and run migrations
  const migrationPool = new Pool({ connectionString: config.databaseUrl });
  
  try {
    console.log('Enabling vector extension...');
    await migrationPool.query('CREATE EXTENSION IF NOT EXISTS vector;');
    
    console.log('Creating database tables...');
    
    // Create patients table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS patients (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        dob DATE NOT NULL,
        sex VARCHAR(50) NOT NULL,
        insurance_provider VARCHAR(255),
        insurance_policy VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create intake_sessions table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS intake_sessions (
        id UUID PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        status VARCHAR(50) DEFAULT 'active',
        current_step VARCHAR(50) DEFAULT 'complaint',
        triage_level VARCHAR(50),
        triage_rationale TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Column updates
    await migrationPool.query(`
      ALTER TABLE intake_sessions 
      ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(50) DEFAULT 'en-US',
      ADD COLUMN IF NOT EXISTS is_disaster_intake BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS start_triage_tag VARCHAR(16),
      ADD COLUMN IF NOT EXISTS offline_sync_id VARCHAR(64),
      ADD COLUMN IF NOT EXISTS field_responder VARCHAR(128);
    `);

    // Create messages table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        sender VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        raw_content TEXT,
        was_flagged BOOLEAN DEFAULT FALSE,
        blocked_by_guardrail BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create symptoms table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS symptoms (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        severity VARCHAR(50) NOT NULL,
        duration VARCHAR(100),
        is_red_flag BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create medications table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS medications (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        dosage VARCHAR(100),
        frequency VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create protocol_embeddings table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS protocol_embeddings (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        chunk_index INTEGER NOT NULL,
        embedding vector(768) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create intake_summaries table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS intake_summaries (
        id SERIAL PRIMARY KEY,
        session_id UUID UNIQUE REFERENCES intake_sessions(id) ON DELETE CASCADE,
        clinician_id INTEGER,
        summary_data JSONB NOT NULL,
        confirmed_at TIMESTAMP,
        status VARCHAR(50) DEFAULT 'pending',
        ehr_sync_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create safety_events table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS safety_events (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        event_type VARCHAR(50) NOT NULL,
        input_content TEXT NOT NULL,
        response_blocked BOOLEAN DEFAULT TRUE,
        confidence_score DOUBLE PRECISION,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create audit_logs table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        session_id UUID,
        user_id INTEGER,
        action VARCHAR(255) NOT NULL,
        ip_address VARCHAR(100),
        user_agent TEXT,
        details JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create phi_redaction_logs table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS phi_redaction_logs (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        phi_type VARCHAR(50) NOT NULL,
        original_content TEXT NOT NULL,
        redacted_content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create session_vitals table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS session_vitals (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        heart_rate INTEGER,
        spo2 INTEGER,
        bp_systolic INTEGER,
        bp_diastolic INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create discharge_summaries table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS discharge_summaries (
        id SERIAL PRIMARY KEY,
        session_id UUID UNIQUE REFERENCES intake_sessions(id) ON DELETE CASCADE,
        discharge_summary TEXT NOT NULL,
        preferred_language VARCHAR(50) DEFAULT 'en-US',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create clinical_guidelines table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS clinical_guidelines (
        id SERIAL PRIMARY KEY,
        condition_name VARCHAR(255) NOT NULL,
        recommended_protocol TEXT NOT NULL,
        required_meds VARCHAR(255)[] DEFAULT '{}',
        contraindicated_meds VARCHAR(255)[] DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed clinical_guidelines if empty
    const guidelinesCheck = await migrationPool.query('SELECT COUNT(*) FROM clinical_guidelines');
    if (parseInt(guidelinesCheck.rows[0].count, 10) === 0) {
      console.log('Seeding clinical guidelines...');
      await migrationPool.query(`
        INSERT INTO clinical_guidelines (condition_name, recommended_protocol, required_meds, contraindicated_meds)
        VALUES
          ('Hypertension', 'Initiate ACE inhibitor (Lisinopril) or ARB (Losartan). Contraindicated with NSAIDs due to decreased efficacy and increased renal risk.', ARRAY['Lisinopril', 'Losartan', 'Amlodipine'], ARRAY['Ibuprofen', 'Naproxen']),
          ('Diabetes', 'Initiate Metformin first-line unless contraindicated. Monitor HbA1c every 3-6 months. Discontinue Contrast Dye 48h before/after imaging.', ARRAY['Metformin', 'Glipizide', 'Insulin'], ARRAY['Contrast Dye']),
          ('Heart Failure', 'Initiate Beta-Blocker (Metoprolol) or ACE inhibitor (Lisinopril). Avoid NSAIDs (Ibuprofen, Naproxen) due to fluid retention hazard.', ARRAY['Metoprolol', 'Carvedilol', 'Lisinopril'], ARRAY['Ibuprofen', 'Naproxen'])
      `);
      console.log('Clinical guidelines seeded.');
    }

    // Create interaction_rules table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS interaction_rules (
        id SERIAL PRIMARY KEY,
        rule_type VARCHAR(50) NOT NULL,
        trigger_item VARCHAR(255) NOT NULL,
        conflict_item VARCHAR(255) NOT NULL,
        severity VARCHAR(50) NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed interaction_rules if empty
    const rulesCheck = await migrationPool.query('SELECT COUNT(*) FROM interaction_rules');
    if (parseInt(rulesCheck.rows[0].count, 10) === 0) {
      console.log('Seeding clinical interaction rules...');
      await migrationPool.query(`
        INSERT INTO interaction_rules (rule_type, trigger_item, conflict_item, severity, description)
        VALUES
          ('drug_drug', 'Lisinopril', 'Spironolactone', 'high', 'Risk of severe hyperkalemia (high potassium levels). Monitor potassium closely.'),
          ('drug_drug', 'Aspirin', 'Warfarin', 'high', 'Increased risk of major gastrointestinal and systemic bleeding.'),
          ('drug_drug', 'Sildenafil', 'Nitroglycerin', 'high', 'Concomitant use causes severe, potentially fatal hypotension. Do not combine.'),
          ('drug_drug', 'Ibuprofen', 'Aspirin', 'moderate', 'NSAID duplication; increased risk of GI irritation and bleeding.'),
          ('drug_drug', 'Metformin', 'Contrast Dye', 'high', 'Risk of lactic acidosis. Temporarily suspend Metformin before/after imaging procedures.'),
          ('drug_allergy', 'Amoxicillin', 'Penicillin', 'high', 'Patient has Penicillin allergy; Amoxicillin is a penicillin derivative (cross-allergy).'),
          ('drug_allergy', 'Penicillin', 'Penicillin', 'high', 'Patient has Penicillin allergy; drug is contra-indicated.'),
          ('drug_allergy', 'Cephalexin', 'Penicillin', 'moderate', 'Potential cross-sensitivity (~3-5% risk of cross-reaction with cephalosporins).'),
          ('drug_allergy', 'Sulfamethoxazole', 'Sulfa', 'high', 'Patient has Sulfa allergy; Sulfamethoxazole is a sulfonamide (severe allergic reaction risk).'),
          ('drug_allergy', 'Ibuprofen', 'NSAID', 'high', 'Patient has NSAID allergy; Ibuprofen is contra-indicated.'),
          ('drug_allergy', 'Naproxen', 'NSAID', 'high', 'Patient has NSAID allergy; Naproxen is contra-indicated.'),
          ('drug_allergy', 'Ibuprofen', 'Aspirin', 'high', 'Patient has Aspirin allergy; cross-reaction risk with NSAIDs like Ibuprofen.'),
          ('drug_allergy', 'Naproxen', 'Aspirin', 'high', 'Patient has Aspirin allergy; cross-reaction risk with NSAIDs like Naproxen.')
      `);
      console.log('Clinical interaction rules seeded.');
    }

    // Create consent_records table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS consent_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        consent_type VARCHAR(100) NOT NULL,
        version VARCHAR(20) NOT NULL DEFAULT 'v1.0',
        agreed BOOLEAN DEFAULT TRUE,
        ip_address VARCHAR(100),
        signed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create index on embeddings for fast retrieval
    await migrationPool.query(`
      CREATE INDEX IF NOT EXISTS protocol_embeddings_vector_idx 
      ON protocol_embeddings USING hnsw (embedding vector_cosine_ops);
    `);

    // Create followup_schedules table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS followup_schedules (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        scheduled_at TIMESTAMP NOT NULL,
        interval_days INTEGER NOT NULL DEFAULT 1,
        survey_type VARCHAR(100) NOT NULL DEFAULT 'symptom_resolution',
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        patient_response JSONB,
        clinician_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create medical_attachments table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS medical_attachments (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        file_name VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_size INTEGER NOT NULL,
        data_url TEXT NOT NULL,
        caption TEXT,
        visual_tags TEXT[] DEFAULT '{}',
        is_red_flag BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create clinical_orders table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS clinical_orders (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        order_type VARCHAR(50) NOT NULL,
        code_system VARCHAR(50) NOT NULL,
        code VARCHAR(50) NOT NULL,
        display_name VARCHAR(255) NOT NULL,
        clinical_indication TEXT NOT NULL,
        urgency VARCHAR(50) DEFAULT 'routine',
        patient_prep_instructions TEXT,
        status VARCHAR(50) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create telehealth_sessions table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS telehealth_sessions (
        id SERIAL PRIMARY KEY,
        room_id VARCHAR(100) UNIQUE NOT NULL,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        host_clinician_id INTEGER,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP,
        duration_seconds INTEGER DEFAULT 0,
        live_notes TEXT,
        recording_url TEXT,
        call_quality JSONB DEFAULT '{"latencyMs": 28, "packetLoss": 0, "resolution": "1080p", "fps": 30}'::jsonb,
        transcript JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create patient_wearables_telemetry table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS patient_wearables_telemetry (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        source_device VARCHAR(100) NOT NULL,
        recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        hrv_ms DOUBLE PRECISION,
        resting_hr INTEGER,
        step_count INTEGER,
        sleep_hours DOUBLE PRECISION,
        sleep_score INTEGER,
        nightly_spo2 DOUBLE PRECISION,
        ecg_classification VARCHAR(100) DEFAULT 'sinus_rhythm',
        raw_payload JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create clinical_trials table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS clinical_trials (
        id SERIAL PRIMARY KEY,
        nct_id VARCHAR(50) UNIQUE NOT NULL,
        title TEXT NOT NULL,
        phase VARCHAR(50) NOT NULL,
        sponsor VARCHAR(255) NOT NULL,
        condition TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'RECRUITING',
        min_age INTEGER DEFAULT 18,
        max_age INTEGER DEFAULT 85,
        gender VARCHAR(20) DEFAULT 'ALL',
        inclusion_criteria TEXT[] DEFAULT '{}',
        exclusion_criteria TEXT[] DEFAULT '{}',
        biomarker_requirements JSONB DEFAULT '{}',
        study_locations TEXT[] DEFAULT '{}',
        contact_email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create patient_trial_matches table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS patient_trial_matches (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        trial_id INTEGER REFERENCES clinical_trials(id) ON DELETE CASCADE,
        match_score DOUBLE PRECISION NOT NULL,
        matched_inclusions TEXT[] DEFAULT '{}',
        matched_exclusions TEXT[] DEFAULT '{}',
        status VARCHAR(50) DEFAULT 'identified',
        clinician_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create case_conferences table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS case_conferences (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        specialty_focus VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'open',
        consensus_summary TEXT,
        consensus_diagnosis VARCHAR(255),
        finalized_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create case_conference_notes table
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS case_conference_notes (
        id SERIAL PRIMARY KEY,
        conference_id INTEGER REFERENCES case_conferences(id) ON DELETE CASCADE,
        clinician_name VARCHAR(100) NOT NULL,
        specialty VARCHAR(100) NOT NULL,
        recommendation TEXT NOT NULL,
        vote_diagnosis VARCHAR(255),
        urgency VARCHAR(50) DEFAULT 'routine',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create prior_authorizations table (Phase 28)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS prior_authorizations (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        payer_name VARCHAR(128) NOT NULL,
        procedure_cpt VARCHAR(32) NOT NULL,
        procedure_name VARCHAR(255) NOT NULL,
        diagnosis_icd10 VARCHAR(32) NOT NULL,
        diagnosis_name VARCHAR(255) NOT NULL,
        clinical_justification TEXT NOT NULL,
        denial_risk_score INTEGER NOT NULL DEFAULT 15,
        denial_risk_rationale TEXT,
        packet_data JSONB DEFAULT '{}'::jsonb,
        status VARCHAR(32) NOT NULL DEFAULT 'draft',
        auth_number VARCHAR(64),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create insurance_claims table (CMS-1500 EDI-837P compatible) (Phase 28)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS insurance_claims (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        pa_id INTEGER REFERENCES prior_authorizations(id) ON DELETE SET NULL,
        patient_name VARCHAR(128) NOT NULL,
        insured_id VARCHAR(64) NOT NULL,
        payer_id VARCHAR(64) NOT NULL,
        payer_name VARCHAR(128) NOT NULL,
        billing_provider VARCHAR(128) NOT NULL,
        rendering_npi VARCHAR(32) NOT NULL,
        place_of_service VARCHAR(16) NOT NULL DEFAULT '11',
        icd10_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
        service_lines JSONB NOT NULL DEFAULT '[]'::jsonb,
        total_billed NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
        cms1500_rendered_text TEXT,
        status VARCHAR(32) NOT NULL DEFAULT 'scrubbed_clean',
        clearinghouse_batch_id VARCHAR(64),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create disaster_mode_events table (Phase 29)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS disaster_mode_events (
        id SERIAL PRIMARY KEY,
        is_active BOOLEAN NOT NULL DEFAULT FALSE,
        activated_by VARCHAR(128) NOT NULL,
        incident_name VARCHAR(255) NOT NULL,
        casualty_count INTEGER DEFAULT 0,
        guidelines TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create caregiver_proxies table (Phase 30)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS caregiver_proxies (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        proxy_name VARCHAR(128) NOT NULL,
        relationship VARCHAR(64) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        email VARCHAR(128),
        access_level VARCHAR(32) NOT NULL DEFAULT 'full',
        consent_verified BOOLEAN DEFAULT TRUE,
        hipaa_disclosure_acknowledged BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create specialized_triage_assessments table (Phase 30)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS specialized_triage_assessments (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_type VARCHAR(32) NOT NULL,
        pews_score INTEGER,
        pews_data JSONB DEFAULT '{}'::jsonb,
        morse_fall_score INTEGER,
        morse_data JSONB DEFAULT '{}'::jsonb,
        frailty_score INTEGER,
        delirium_detected BOOLEAN DEFAULT FALSE,
        atypical_presentation_flags JSONB DEFAULT '[]'::jsonb,
        proxy_id INTEGER REFERENCES caregiver_proxies(id) ON DELETE SET NULL,
        clinician_recommendations TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create cac_coding_sessions table (Phase 31)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cac_coding_sessions (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        status VARCHAR(32) DEFAULT 'draft',
        suggested_codes JSONB DEFAULT '[]'::jsonb,
        accepted_codes JSONB DEFAULT '[]'::jsonb,
        downcoding_risk_score INTEGER DEFAULT 0,
        revenue_impact_estimate NUMERIC(10,2) DEFAULT 0.00,
        specificity_recommendations JSONB DEFAULT '[]'::jsonb,
        clinician_feedback TEXT,
        reviewed_by INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create patient_pgx_profiles table (Phase 32)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS patient_pgx_profiles (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gene VARCHAR(32) NOT NULL,
        diplotype VARCHAR(64) NOT NULL,
        phenotype VARCHAR(64) NOT NULL,
        test_date DATE DEFAULT CURRENT_DATE,
        lab_source VARCHAR(128) DEFAULT 'Standard PGx NGS Panel',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create antimicrobial_stewardship_audits table (Phase 32)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS antimicrobial_stewardship_audits (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        infection_site VARCHAR(64) NOT NULL,
        creatinine_clearance NUMERIC(6,2),
        prescribed_regimen VARCHAR(128),
        stewardship_recommendation JSONB DEFAULT '{}'::jsonb,
        pgx_alerts JSONB DEFAULT '[]'::jsonb,
        approval_status VARCHAR(32) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create specialist_referrals table (Phase 33)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS specialist_referrals (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        specialty VARCHAR(64) NOT NULL,
        priority VARCHAR(32) DEFAULT 'routine',
        reason_for_referral TEXT NOT NULL,
        provisional_diagnosis_code VARCHAR(32),
        target_facility VARCHAR(128),
        target_specialist VARCHAR(128),
        status VARCHAR(32) DEFAULT 'submitted',
        appointment_date TIMESTAMP,
        consult_summary_notes TEXT,
        referring_clinician_id INTEGER,
        specialist_signature VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create e_consult_requests table (Phase 33)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS e_consult_requests (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        specialty VARCHAR(64) NOT NULL,
        clinical_question TEXT NOT NULL,
        urgency VARCHAR(32) DEFAULT 'standard_48h',
        specialist_response TEXT,
        status VARCHAR(32) DEFAULT 'pending',
        cpt_billing_code VARCHAR(16) DEFAULT '99451',
        answering_specialist_id INTEGER,
        answered_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create ipass_handoffs table (Phase 34)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ipass_handoffs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        illness_severity VARCHAR(32) NOT NULL DEFAULT 'stable',
        patient_summary TEXT NOT NULL,
        action_items JSONB DEFAULT '[]'::jsonb,
        contingency_plans JSONB DEFAULT '[]'::jsonb,
        lines_tubes_drains JSONB DEFAULT '[]'::jsonb,
        discharge_barriers JSONB DEFAULT '[]'::jsonb,
        outgoing_clinician_id INTEGER,
        incoming_clinician_id INTEGER,
        synthesis_notes TEXT,
        signed_off_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create population_patient_raf table (Phase 35)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS population_patient_raf (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        raf_score NUMERIC(5,3) NOT NULL DEFAULT 1.000,
        hcc_categories JSONB DEFAULT '[]'::jsonb,
        disease_interactions JSONB DEFAULT '[]'::jsonb,
        annual_capitation_benchmark NUMERIC(10,2) DEFAULT 0.00,
        calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create hedis_care_gaps table (Phase 35)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hedis_care_gaps (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        measure_code VARCHAR(32) NOT NULL,
        measure_name VARCHAR(128) NOT NULL,
        status VARCHAR(32) DEFAULT 'open',
        due_date DATE,
        last_completed_date DATE,
        recommended_action TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create sepsis_surveillance_events table (Phase 36)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS sepsis_surveillance_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        sirs_score INTEGER NOT NULL DEFAULT 0,
        qsofa_score INTEGER NOT NULL DEFAULT 0,
        news2_score INTEGER NOT NULL DEFAULT 0,
        deterioration_tier VARCHAR(32) NOT NULL DEFAULT 'low',
        vitals_snapshot JSONB DEFAULT '{}'::jsonb,
        labs_snapshot JSONB DEFAULT '{}'::jsonb,
        source_infection VARCHAR(128),
        status VARCHAR(32) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create sep1_bundle_actions table (Phase 36)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS sep1_bundle_actions (
        id SERIAL PRIMARY KEY,
        surveillance_id INTEGER REFERENCES sepsis_surveillance_events(id) ON DELETE CASCADE,
        bundle_window VARCHAR(16) NOT NULL DEFAULT '3_hour',
        lactate_measured BOOLEAN DEFAULT FALSE,
        lactate_value NUMERIC(4,1),
        blood_cultures_drawn BOOLEAN DEFAULT FALSE,
        broad_spectrum_abx_ordered BOOLEAN DEFAULT FALSE,
        abx_regimen VARCHAR(128),
        fluid_resuscitation_administered BOOLEAN DEFAULT FALSE,
        fluid_volume_ml INTEGER DEFAULT 0,
        vasopressors_initiated BOOLEAN DEFAULT FALSE,
        repeat_lactate_measured BOOLEAN DEFAULT FALSE,
        bundle_completed_at TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create claims_revcycle_records table (Phase 37)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS claims_revcycle_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        claim_type VARCHAR(16) NOT NULL DEFAULT 'CMS-1500',
        payer_name VARCHAR(128) NOT NULL,
        total_billed_cents INTEGER NOT NULL DEFAULT 0,
        status VARCHAR(32) NOT NULL DEFAULT 'scrubbed_clean',
        cpt_codes JSONB DEFAULT '[]'::jsonb,
        icd10_codes JSONB DEFAULT '[]'::jsonb,
        cci_edits_detected JSONB DEFAULT '[]'::jsonb,
        ncd_lcd_compliance BOOLEAN DEFAULT TRUE,
        denial_reason_code VARCHAR(32),
        denial_reason_description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create claim_appeal_letters table (Phase 37)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS claim_appeal_letters (
        id SERIAL PRIMARY KEY,
        claim_id INTEGER REFERENCES claims_revcycle_records(id) ON DELETE CASCADE,
        appeal_level VARCHAR(32) DEFAULT 'first_level_reconsideration',
        letter_content TEXT NOT NULL,
        clinical_evidence JSONB DEFAULT '[]'::jsonb,
        generated_by VARCHAR(64) DEFAULT 'ai_clinical_appeals_engine',
        submitted_at TIMESTAMP,
        status VARCHAR(32) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create hah_enrollments table (Phase 38)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hah_enrollments (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        admission_diagnosis VARCHAR(128) NOT NULL,
        acuity_tier VARCHAR(32) DEFAULT 'moderate',
        primary_virtual_nurse_id INTEGER,
        status VARCHAR(32) DEFAULT 'active',
        daily_checkin_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        discharged_at TIMESTAMP
      );
    `);

    // Create rpm_device_fleet table (Phase 38)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS rpm_device_fleet (
        id SERIAL PRIMARY KEY,
        enrollment_id INTEGER REFERENCES hah_enrollments(id) ON DELETE CASCADE,
        device_type VARCHAR(64) NOT NULL,
        serial_number VARCHAR(64) NOT NULL UNIQUE,
        battery_percent INTEGER DEFAULT 100,
        cellular_signal_strength VARCHAR(16) DEFAULT 'strong',
        sync_frequency_minutes INTEGER DEFAULT 15,
        last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(32) DEFAULT 'online'
      );
    `);

    // Create rpm_telemetry_readings table (Phase 38)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS rpm_telemetry_readings (
        id SERIAL PRIMARY KEY,
        device_id INTEGER REFERENCES rpm_device_fleet(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        reading_type VARCHAR(64) NOT NULL,
        reading_data JSONB NOT NULL,
        is_out_of_bounds BOOLEAN DEFAULT FALSE,
        alert_severity VARCHAR(32) DEFAULT 'normal',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create rpm_billing_logs table (Phase 38)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS rpm_billing_logs (
        id SERIAL PRIMARY KEY,
        enrollment_id INTEGER REFERENCES hah_enrollments(id) ON DELETE CASCADE,
        cpt_code VARCHAR(16) NOT NULL,
        qualified_days_count INTEGER DEFAULT 1,
        minutes_logged INTEGER DEFAULT 20,
        status VARCHAR(32) DEFAULT 'billable',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create voice_biomarker_sessions table (Phase 39)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS voice_biomarker_sessions (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        audio_duration_seconds REAL NOT NULL,
        fundamental_frequency_f0 REAL NOT NULL,
        f0_std_dev REAL NOT NULL,
        jitter_percent REAL NOT NULL,
        shimmer_percent REAL NOT NULL,
        hnr_db REAL NOT NULL,
        speech_rate_wpm INTEGER NOT NULL,
        pause_ratio REAL NOT NULL,
        respiratory_pause_count INTEGER DEFAULT 0,
        affective_tone VARCHAR(64) NOT NULL,
        clinical_screen_flags JSONB DEFAULT '[]'::jsonb,
        ai_vocal_summary TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_voice_bio_patient ON voice_biomarker_sessions(patient_id);
      CREATE INDEX IF NOT EXISTS idx_voice_bio_session ON voice_biomarker_sessions(session_id);
    `);

    // Create hospital_bed_inventory table (Phase 40)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hospital_bed_inventory (
        id SERIAL PRIMARY KEY,
        facility_name VARCHAR(128) NOT NULL,
        unit_name VARCHAR(64) NOT NULL,
        bed_number VARCHAR(32) NOT NULL,
        bed_type VARCHAR(32) NOT NULL,
        status VARCHAR(32) DEFAULT 'available',
        acuity_capabilities JSONB DEFAULT '[]'::jsonb,
        assigned_patient_name VARCHAR(128),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_bed_status ON hospital_bed_inventory(status);
      CREATE INDEX IF NOT EXISTS idx_bed_unit ON hospital_bed_inventory(unit_name);
    `);

    // Create facility_transfer_requests table (Phase 40)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS facility_transfer_requests (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        sending_facility VARCHAR(128) NOT NULL,
        receiving_facility VARCHAR(128) NOT NULL,
        service_needed VARCHAR(64) NOT NULL,
        urgency_level VARCHAR(32) NOT NULL,
        sending_physician_name VARCHAR(128) NOT NULL,
        receiving_physician_name VARCHAR(128),
        receiving_physician_accepted BOOLEAN DEFAULT FALSE,
        bed_assigned_id INTEGER REFERENCES hospital_bed_inventory(id) ON DELETE SET NULL,
        transport_mode VARCHAR(32) DEFAULT 'ground_als',
        transport_eta_minutes INTEGER,
        emtala_compliance_status VARCHAR(32) DEFAULT 'pending_acceptance',
        clinical_rationale TEXT NOT NULL,
        status VARCHAR(32) DEFAULT 'requested',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_transfer_patient ON facility_transfer_requests(patient_id);
      CREATE INDEX IF NOT EXISTS idx_transfer_status ON facility_transfer_requests(status);
    `);

    // Create surgical_cases table (Phase 41)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS surgical_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        procedure_name VARCHAR(255) NOT NULL,
        operating_room VARCHAR(64) NOT NULL,
        primary_surgeon VARCHAR(128) NOT NULL,
        anesthesiologist VARCHAR(128) NOT NULL,
        asa_class VARCHAR(16) NOT NULL DEFAULT 'ASA_II',
        rcri_score INTEGER DEFAULT 0,
        mallampati_class VARCHAR(16) DEFAULT 'Class_I',
        npo_status_verified BOOLEAN DEFAULT TRUE,
        status VARCHAR(32) DEFAULT 'scheduled',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_surg_patient ON surgical_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_surg_status ON surgical_cases(status);
      CREATE INDEX IF NOT EXISTS idx_surg_or ON surgical_cases(operating_room);
    `);

    // Create anesthesia_records table (Phase 41)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS anesthesia_records (
        id SERIAL PRIMARY KEY,
        case_id INTEGER REFERENCES surgical_cases(id) ON DELETE CASCADE,
        anesthesia_type VARCHAR(64) NOT NULL,
        airway_grade VARCHAR(32) DEFAULT 'Grade_1',
        tof_twitch_count INTEGER DEFAULT 4,
        reversal_agent VARCHAR(64),
        ebl_ml INTEGER DEFAULT 50,
        fluids_administered_ml INTEGER DEFAULT 1000,
        aldrete_score INTEGER DEFAULT 10,
        ponv_apfel_score INTEGER DEFAULT 1,
        eras_protocol_adherence JSONB DEFAULT '[]'::jsonb,
        anesthesia_summary TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_anesthesia_case ON anesthesia_records(case_id);
    `);

    // Create device_line_days table (Phase 42)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS device_line_days (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        device_type VARCHAR(64) NOT NULL,
        insertion_date DATE NOT NULL,
        removal_date DATE,
        line_days_count INTEGER DEFAULT 1,
        anatomical_site VARCHAR(64) NOT NULL,
        necessity_justification VARCHAR(255) NOT NULL,
        bundle_checklist JSONB DEFAULT '[]'::jsonb,
        status VARCHAR(32) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_device_patient ON device_line_days(patient_id);
      CREATE INDEX IF NOT EXISTS idx_device_status ON device_line_days(status);
    `);

    // Create hai_surveillance_events table (Phase 42)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hai_surveillance_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        device_line_id INTEGER REFERENCES device_line_days(id) ON DELETE SET NULL,
        infection_type VARCHAR(32) NOT NULL,
        nhsn_criteria_met BOOLEAN DEFAULT TRUE,
        identified_organism VARCHAR(128) NOT NULL,
        colony_count VARCHAR(64),
        isolation_precautions VARCHAR(64) NOT NULL,
        hacrp_domain VARCHAR(32) DEFAULT 'Domain_2_NHSN',
        hacrp_penalty_risk VARCHAR(32) DEFAULT 'elevated',
        infection_prevention_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hai_patient ON hai_surveillance_events(patient_id);
      CREATE INDEX IF NOT EXISTS idx_hai_type ON hai_surveillance_events(infection_type);
    `);

    // Create med_reconciliations table (Phase 43)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS med_reconciliations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        reconciliation_type VARCHAR(64) DEFAULT 'inpatient_to_discharge',
        home_medications JSONB DEFAULT '[]'::jsonb,
        inpatient_medications JSONB DEFAULT '[]'::jsonb,
        discharge_medications JSONB DEFAULT '[]'::jsonb,
        discrepancies JSONB DEFAULT '[]'::jsonb,
        formulary_alternatives JSONB DEFAULT '[]'::jsonb,
        status VARCHAR(32) DEFAULT 'pending_review',
        reviewed_by VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_medrec_patient ON med_reconciliations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_medrec_status ON med_reconciliations(status);
    `);

    // Create bedside_delivery_orders table (Phase 43)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS bedside_delivery_orders (
        id SERIAL PRIMARY KEY,
        reconciliation_id INTEGER REFERENCES med_reconciliations(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        room_bed VARCHAR(64) NOT NULL,
        target_discharge_time TIMESTAMP,
        delivery_status VARCHAR(32) DEFAULT 'order_placed',
        courier_name VARCHAR(128) DEFAULT 'Pharmacy Courier Team',
        copay_amount NUMERIC(8, 2) DEFAULT 0.00,
        copay_collected BOOLEAN DEFAULT FALSE,
        teach_back_completed BOOLEAN DEFAULT FALSE,
        medication_list JSONB DEFAULT '[]'::jsonb,
        pharmacist_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_bedside_patient ON bedside_delivery_orders(patient_id);
      CREATE INDEX IF NOT EXISTS idx_bedside_status ON bedside_delivery_orders(delivery_status);
    `);

    // Create tumor_genomic_variants table (Phase 44)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS tumor_genomic_variants (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        gene_symbol VARCHAR(32) NOT NULL,
        variant_nomenclature VARCHAR(64) NOT NULL,
        variant_allele_frequency NUMERIC(5, 2) DEFAULT 0.00,
        amp_tier VARCHAR(16) DEFAULT 'Tier_I',
        actionable_drug_target VARCHAR(128) NOT NULL,
        evidence_level VARCHAR(32) DEFAULT 'FDA_approved',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_variant_patient ON tumor_genomic_variants(patient_id);
      CREATE INDEX IF NOT EXISTS idx_variant_gene ON tumor_genomic_variants(gene_symbol);
    `);

    // Create oncology_pathway_records table (Phase 44)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS oncology_pathway_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        cancer_type VARCHAR(64) NOT NULL,
        histology VARCHAR(64) NOT NULL,
        clinical_stage VARCHAR(32) NOT NULL,
        biomarker_profile JSONB DEFAULT '{}'::jsonb,
        proposed_regimen VARCHAR(128) NOT NULL,
        nccn_concordance VARCHAR(32) DEFAULT 'concordant',
        bsa_m2 NUMERIC(4, 2),
        calvert_auc_dose_mg NUMERIC(7, 2),
        mtb_recommendation TEXT,
        clinical_trial_matches JSONB DEFAULT '[]'::jsonb,
        status VARCHAR(32) DEFAULT 'tumor_board_approved',
        oncologist_signature VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_oncology_patient ON oncology_pathway_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_oncology_cancer ON oncology_pathway_records(cancer_type);
    `);

    // Create psych_crisis_evaluations table (Phase 45)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS psych_crisis_evaluations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        bvc_score INTEGER NOT NULL DEFAULT 0,
        bvc_items JSONB DEFAULT '[]'::jsonb,
        violence_risk_level VARCHAR(32) NOT NULL DEFAULT 'low',
        suicide_risk_level VARCHAR(32) DEFAULT 'low',
        observation_level VARCHAR(32) DEFAULT 'standard_safety_rounds',
        de_escalation_protocol VARCHAR(64) DEFAULT 'verbal_trauma_informed',
        sensory_room_utilized BOOLEAN DEFAULT FALSE,
        chemical_restraint_administered BOOLEAN DEFAULT FALSE,
        evaluating_clinician VARCHAR(128),
        clinical_narrative TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_psych_patient ON psych_crisis_evaluations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_psych_violence ON psych_crisis_evaluations(violence_risk_level);
    `);

    // Create involuntary_hold_records table (Phase 45)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS involuntary_hold_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        crisis_evaluation_id INTEGER REFERENCES psych_crisis_evaluations(id) ON DELETE CASCADE,
        statutory_hold_type VARCHAR(64) NOT NULL,
        hold_criteria JSONB DEFAULT '[]'::jsonb,
        rights_advisement_delivered BOOLEAN DEFAULT TRUE,
        initiated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL,
        hold_status VARCHAR(32) DEFAULT 'active_hold',
        initiating_clinician VARCHAR(128),
        destination_facility VARCHAR(128),
        bed_placement_status VARCHAR(32) DEFAULT 'searching',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hold_patient ON involuntary_hold_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_hold_status ON involuntary_hold_records(hold_status);
    `);

    // Create icu_shock_records table (Phase 46)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS icu_shock_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        session_id UUID REFERENCES intake_sessions(id) ON DELETE SET NULL,
        icu_bed VARCHAR(64) NOT NULL,
        shock_phenotype VARCHAR(32) NOT NULL,
        mean_arterial_pressure NUMERIC(5, 1) NOT NULL,
        cardiac_index NUMERIC(4, 2),
        systemic_vascular_resistance INTEGER,
        fluid_responsiveness_index VARCHAR(64),
        ultrasound_pattern VARCHAR(32) DEFAULT 'A_lines_dry',
        serum_lactate_mmol_l NUMERIC(4, 1) NOT NULL,
        lactate_clearance_percent NUMERIC(5, 1) DEFAULT 0.0,
        primary_vasopressor VARCHAR(64) DEFAULT 'Norepinephrine',
        current_dose_mcg_kg_min NUMERIC(5, 2) DEFAULT 0.00,
        resuscitation_status VARCHAR(32) DEFAULT 'active_resuscitation',
        attending_intensivist VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_shock_patient ON icu_shock_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_shock_phenotype ON icu_shock_records(shock_phenotype);
    `);

    // Create vasopressor_titrations table (Phase 46)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS vasopressor_titrations (
        id SERIAL PRIMARY KEY,
        shock_record_id INTEGER REFERENCES icu_shock_records(id) ON DELETE CASCADE,
        agent_name VARCHAR(64) NOT NULL,
        dose_rate NUMERIC(6, 3) NOT NULL,
        dose_units VARCHAR(32) NOT NULL DEFAULT 'mcg/kg/min',
        target_map INTEGER DEFAULT 65,
        resulting_map INTEGER NOT NULL,
        titration_reason VARCHAR(128),
        titrated_by VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_titration_shock ON vasopressor_titrations(shock_record_id);
      CREATE INDEX IF NOT EXISTS idx_titration_agent ON vasopressor_titrations(agent_name);
    `);

    // Create cdi_chart_reviews table (Phase 47)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cdi_chart_reviews (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        session_id VARCHAR(100),
        admission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        principal_diagnosis VARCHAR(255) NOT NULL,
        secondary_diagnoses TEXT[] DEFAULT ARRAY[]::TEXT[],
        clinical_indicators JSONB NOT NULL DEFAULT '{}'::jsonb,
        identified_discrepancies JSONB NOT NULL DEFAULT '[]'::jsonb,
        base_ms_drg VARCHAR(50),
        base_drg_weight NUMERIC(6, 4) DEFAULT 1.0000,
        projected_ms_drg VARCHAR(50),
        projected_drg_weight NUMERIC(6, 4) DEFAULT 1.0000,
        estimated_reimbursement_delta NUMERIC(10, 2) DEFAULT 0.00,
        review_status VARCHAR(50) DEFAULT 'discrepancy_detected',
        reviewer_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cdi_patient ON cdi_chart_reviews(patient_id);
      CREATE INDEX IF NOT EXISTS idx_cdi_status ON cdi_chart_reviews(review_status);
    `);

    // Create physician_queries table (Phase 47)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS physician_queries (
        id SERIAL PRIMARY KEY,
        cdi_review_id INTEGER NOT NULL REFERENCES cdi_chart_reviews(id) ON DELETE CASCADE,
        patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        query_type VARCHAR(100) NOT NULL,
        clinical_rationale TEXT NOT NULL,
        objective_evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
        query_options JSONB NOT NULL DEFAULT '[]'::jsonb,
        compliance_audit_passed BOOLEAN DEFAULT TRUE,
        status VARCHAR(50) DEFAULT 'drafted',
        physician_response TEXT,
        selected_diagnosis VARCHAR(255),
        physician_response_notes TEXT,
        impact_summary TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        responded_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_query_cdi ON physician_queries(cdi_review_id);
      CREATE INDEX IF NOT EXISTS idx_query_status ON physician_queries(status);
      CREATE INDEX IF NOT EXISTS idx_query_type ON physician_queries(query_type);
    `);

    // Create transplant_cases table (Phase 48)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS transplant_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        organ_type VARCHAR(32) NOT NULL,
        listing_status VARCHAR(50) DEFAULT 'active_listed',
        recipient_blood_group VARCHAR(10) NOT NULL,
        meld_na_score INTEGER,
        kdpi_score INTEGER,
        cpra_percentage NUMERIC(5, 2) DEFAULT 0.00,
        recipient_hla JSONB NOT NULL DEFAULT '{}'::jsonb,
        unacceptable_antigens TEXT[] DEFAULT ARRAY[]::TEXT[],
        donor_unos_id VARCHAR(64),
        donor_blood_group VARCHAR(10),
        donor_hla JSONB DEFAULT '{}'::jsonb,
        preservation_method VARCHAR(64) DEFAULT 'static_cold_storage',
        cross_clamp_timestamp TIMESTAMP,
        max_acceptable_cit_hours NUMERIC(4, 1) DEFAULT 24.0,
        transit_courier_eta TIMESTAMP,
        assigned_surgeon VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_transplant_patient ON transplant_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_transplant_organ ON transplant_cases(organ_type);
      CREATE INDEX IF NOT EXISTS idx_transplant_status ON transplant_cases(listing_status);
    `);

    // Create hla_crossmatches table (Phase 48)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hla_crossmatches (
        id SERIAL PRIMARY KEY,
        transplant_case_id INTEGER NOT NULL REFERENCES transplant_cases(id) ON DELETE CASCADE,
        crossmatch_type VARCHAR(50) DEFAULT 'virtual_flow_cytometry',
        detected_dsas JSONB NOT NULL DEFAULT '[]'::jsonb,
        peak_mfi INTEGER DEFAULT 0,
        crossmatch_prediction VARCHAR(64) NOT NULL,
        rejection_risk_level VARCHAR(32) NOT NULL,
        recommended_induction_protocol TEXT NOT NULL,
        desensitization_required BOOLEAN DEFAULT FALSE,
        reviewed_by_director VARCHAR(128),
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_crossmatch_case ON hla_crossmatches(transplant_case_id);
      CREATE INDEX IF NOT EXISTS idx_crossmatch_pred ON hla_crossmatches(crossmatch_prediction);
    `);

    // Create fetal_monitoring_logs table (Phase 49)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS fetal_monitoring_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        gestational_age_weeks NUMERIC(3, 1) NOT NULL,
        fhr_baseline_bpm INTEGER NOT NULL,
        variability VARCHAR(32) NOT NULL,
        accelerations_present BOOLEAN DEFAULT TRUE,
        decelerations_type VARCHAR(64) DEFAULT 'none',
        uterine_contractions_per_10min INTEGER DEFAULT 3,
        tachysystole BOOLEAN DEFAULT FALSE,
        nichd_tier VARCHAR(10) NOT NULL,
        interventions_performed TEXT[] DEFAULT ARRAY[]::TEXT[],
        logged_by VARCHAR(128),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_fhr_patient ON fetal_monitoring_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_fhr_tier ON fetal_monitoring_logs(nichd_tier);
    `);

    // Create obstetric_emergencies table (Phase 49)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS obstetric_emergencies (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        emergency_type VARCHAR(64) NOT NULL,
        severity_stage VARCHAR(32) NOT NULL,
        quantitative_blood_loss_ml INTEGER DEFAULT 0,
        mewc_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
        current_vitals JSONB NOT NULL DEFAULT '{}'::jsonb,
        active_medications_administered JSONB NOT NULL DEFAULT '[]'::jsonb,
        magnesium_infusion_active BOOLEAN DEFAULT FALSE,
        magnesium_rate_g_hr NUMERIC(3, 1) DEFAULT 0.0,
        protocol_checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
        emergency_status VARCHAR(32) DEFAULT 'active_emergency',
        lead_obstetrician VARCHAR(128),
        declared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ob_patient ON obstetric_emergencies(patient_id);
      CREATE INDEX IF NOT EXISTS idx_ob_type ON obstetric_emergencies(emergency_type);
      CREATE INDEX IF NOT EXISTS idx_ob_status ON obstetric_emergencies(emergency_status);
    `);

    // Create iv_compounding_batches table (Phase 50)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS iv_compounding_batches (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE SET NULL,
        prescription_order_id VARCHAR(64),
        medication_name VARCHAR(128) NOT NULL,
        base_solution VARCHAR(64) NOT NULL,
        drug_dose_mg NUMERIC(8, 2) NOT NULL,
        drug_volume_ml NUMERIC(6, 2) NOT NULL,
        drug_specific_gravity NUMERIC(5, 3) DEFAULT 1.000,
        empty_bag_tare_grams NUMERIC(7, 2) NOT NULL,
        expected_final_weight_grams NUMERIC(7, 2) NOT NULL,
        actual_scale_weight_grams NUMERIC(7, 2),
        weight_variance_percent NUMERIC(5, 2),
        gravimetric_passed BOOLEAN,
        usp_category VARCHAR(32) NOT NULL DEFAULT 'Category_2',
        storage_condition VARCHAR(32) NOT NULL DEFAULT 'refrigerated',
        beyond_use_date TIMESTAMP NOT NULL,
        is_hazardous_usp800 BOOLEAN DEFAULT FALSE,
        cstd_verified BOOLEAN DEFAULT FALSE,
        compounding_hood_id VARCHAR(64) NOT NULL,
        compounded_by_pharmacist VARCHAR(128) NOT NULL,
        batch_status VARCHAR(32) DEFAULT 'compounded',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_iv_med ON iv_compounding_batches(medication_name);
      CREATE INDEX IF NOT EXISTS idx_iv_status ON iv_compounding_batches(batch_status);
      CREATE INDEX IF NOT EXISTS idx_iv_hazardous ON iv_compounding_batches(is_hazardous_usp800);
    `);

    // Create cleanroom_telemetry table (Phase 50)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cleanroom_telemetry (
        id SERIAL PRIMARY KEY,
        cleanroom_zone VARCHAR(64) NOT NULL,
        differential_pressure_in_wg NUMERIC(5, 4) NOT NULL,
        pressure_status VARCHAR(32) NOT NULL,
        hepa_particle_count_0_5um INTEGER NOT NULL,
        iso_class VARCHAR(16) NOT NULL,
        air_changes_per_hour INTEGER NOT NULL,
        temperature_celsius NUMERIC(4, 1) NOT NULL,
        relative_humidity_percent NUMERIC(4, 1) NOT NULL,
        sensor_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cleanroom_zone ON cleanroom_telemetry(cleanroom_zone);
      CREATE INDEX IF NOT EXISTS idx_cleanroom_status ON cleanroom_telemetry(pressure_status);
    `);

    // Create stroke_code_cases table (Phase 51)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS stroke_code_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        last_known_well TIMESTAMP NOT NULL,
        ed_arrival_time TIMESTAMP NOT NULL,
        ct_completion_time TIMESTAMP,
        nihss_total_score INTEGER NOT NULL,
        nihss_details JSONB NOT NULL,
        stroke_subtype VARCHAR(64) NOT NULL,
        aspects_score INTEGER,
        lvo_detected BOOLEAN DEFAULT FALSE,
        lvo_location VARCHAR(64),
        thrombolytic_candidate BOOLEAN DEFAULT FALSE,
        thrombolytic_administered BOOLEAN DEFAULT FALSE,
        thrombolytic_agent VARCHAR(64),
        door_to_needle_minutes INTEGER,
        dtn_target_met BOOLEAN,
        thrombectomy_candidate BOOLEAN DEFAULT FALSE,
        thrombectomy_status VARCHAR(64) DEFAULT 'not_indicated',
        case_status VARCHAR(32) DEFAULT 'active_code',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_stroke_patient ON stroke_code_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_stroke_status ON stroke_code_cases(case_status);
      CREATE INDEX IF NOT EXISTS idx_stroke_lvo ON stroke_code_cases(lvo_detected);
    `);

    // Create thrombolytic_evaluations table (Phase 51)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS thrombolytic_evaluations (
        id SERIAL PRIMARY KEY,
        stroke_case_id INTEGER REFERENCES stroke_code_cases(id) ON DELETE CASCADE,
        systolic_bp INTEGER NOT NULL,
        diastolic_bp INTEGER NOT NULL,
        blood_glucose_mg_dl INTEGER NOT NULL,
        platelet_count INTEGER NOT NULL,
        inr NUMERIC(4, 2) NOT NULL,
        on_oral_anticoagulants BOOLEAN DEFAULT FALSE,
        recent_major_surgery_head_trauma BOOLEAN DEFAULT FALSE,
        active_internal_bleeding BOOLEAN DEFAULT FALSE,
        contraindications JSONB DEFAULT '[]'::jsonb,
        safety_cleared BOOLEAN NOT NULL,
        agent_recommended VARCHAR(64),
        recommended_dose_mg NUMERIC(6, 2),
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_thromb_case ON thrombolytic_evaluations(stroke_case_id);
    `);

    // Create mtp_activations table (Phase 52)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS mtp_activations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        activation_trigger VARCHAR(64) NOT NULL,
        abc_score INTEGER NOT NULL,
        shock_index NUMERIC(4, 2) NOT NULL,
        temperature_celsius NUMERIC(4, 1) NOT NULL,
        txa_administered BOOLEAN DEFAULT FALSE,
        calcium_repleted_grams NUMERIC(4, 1) DEFAULT 0.0,
        prbc_units_transfused INTEGER DEFAULT 0,
        ffp_units_transfused INTEGER DEFAULT 0,
        platelet_units_transfused INTEGER DEFAULT 0,
        cryo_units_transfused INTEGER DEFAULT 0,
        current_ratio VARCHAR(32) DEFAULT '0:0:0',
        mtp_status VARCHAR(32) DEFAULT 'active_transfusion',
        activated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deactivated_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mtp_patient ON mtp_activations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_mtp_status ON mtp_activations(mtp_status);
    `);

    // Create blood_component_transfusions table (Phase 52)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS blood_component_transfusions (
        id SERIAL PRIMARY KEY,
        mtp_activation_id INTEGER REFERENCES mtp_activations(id) ON DELETE CASCADE,
        blood_unit_barcode VARCHAR(64) NOT NULL,
        component_type VARCHAR(32) NOT NULL,
        blood_group_rh VARCHAR(16) NOT NULL,
        is_uncrossmatched BOOLEAN DEFAULT FALSE,
        rapid_infuser_used BOOLEAN DEFAULT TRUE,
        blood_warmer_verified BOOLEAN DEFAULT TRUE,
        transfusion_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_transfusion_mtp ON blood_component_transfusions(mtp_activation_id);
      CREATE INDEX IF NOT EXISTS idx_transfusion_type ON blood_component_transfusions(component_type);
    `);

    // Create viscoelastic_teg_records table (Phase 52)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS viscoelastic_teg_records (
        id SERIAL PRIMARY KEY,
        mtp_activation_id INTEGER REFERENCES mtp_activations(id) ON DELETE CASCADE,
        r_time_min NUMERIC(4, 1) NOT NULL,
        k_time_min NUMERIC(4, 1) NOT NULL,
        alpha_angle_deg NUMERIC(4, 1) NOT NULL,
        maximum_amplitude_mm NUMERIC(4, 1) NOT NULL,
        ly30_percent NUMERIC(4, 1) NOT NULL,
        ionized_calcium_mmol_l NUMERIC(4, 2) NOT NULL,
        targeted_therapy_recommendation TEXT NOT NULL,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_teg_mtp ON viscoelastic_teg_records(mtp_activation_id);
    `);

    // Create stemi_activations table (Phase 53)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS stemi_activations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ekg_pattern_type VARCHAR(64) NOT NULL,
        culprit_vessel_presumed VARCHAR(32) NOT NULL,
        ed_arrival_time TIMESTAMP NOT NULL,
        cath_lab_activation_time TIMESTAMP NOT NULL,
        sheath_insertion_time TIMESTAMP,
        balloon_inflation_time TIMESTAMP,
        door_to_balloon_minutes INTEGER,
        d2b_target_met BOOLEAN,
        contrast_volume_ml NUMERIC(6, 1),
        mehran_cin_risk_score INTEGER,
        hydration_target_ml_per_hr NUMERIC(5, 1),
        vascular_access_site VARCHAR(32) NOT NULL DEFAULT 'Right_Radial',
        closure_device_used VARCHAR(64) DEFAULT 'None_Manual',
        closure_time TIMESTAMP,
        bed_rest_duration_hours NUMERIC(3, 1) DEFAULT 2.0,
        activation_status VARCHAR(32) DEFAULT 'active_code',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_stemi_patient ON stemi_activations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_stemi_status ON stemi_activations(activation_status);
    `);

    // Create pci_procedure_logs table (Phase 53)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pci_procedure_logs (
        id SERIAL PRIMARY KEY,
        stemi_activation_id INTEGER REFERENCES stemi_activations(id) ON DELETE CASCADE,
        lesion_location VARCHAR(64) NOT NULL,
        pre_pci_timi_flow INTEGER NOT NULL,
        post_pci_timi_flow INTEGER NOT NULL,
        stent_type VARCHAR(64) NOT NULL,
        stent_diameter_mm NUMERIC(4, 2) NOT NULL,
        stent_length_mm NUMERIC(4, 1) NOT NULL,
        anticoagulant_agent VARCHAR(64) NOT NULL,
        peak_act_seconds INTEGER NOT NULL,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pci_stemi ON pci_procedure_logs(stemi_activation_id);
    `);

    // Create ecmo_runs table (Phase 54)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ecmo_runs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ecmo_type VARCHAR(32) NOT NULL,
        cannulation_config VARCHAR(64) NOT NULL,
        cannula_size_drainage_fr INTEGER NOT NULL,
        cannula_size_return_fr INTEGER NOT NULL,
        distal_perfusion_cannula_placed BOOLEAN DEFAULT TRUE,
        indication_diagnosis VARCHAR(128) NOT NULL,
        baseline_pf_ratio NUMERIC(5, 1),
        resp_score INTEGER,
        save_score INTEGER,
        survival_risk_class VARCHAR(16),
        pump_rpm INTEGER NOT NULL,
        blood_flow_lpm NUMERIC(4, 2) NOT NULL,
        sweep_gas_lpm NUMERIC(4, 1) NOT NULL,
        sweep_fio2_percent INTEGER NOT NULL,
        circuit_status VARCHAR(32) DEFAULT 'active_run',
        cannulated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        decannulated_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ecmo_patient ON ecmo_runs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_ecmo_status ON ecmo_runs(circuit_status);
    `);

    // Create ecmo_circuit_telemetry table (Phase 54)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ecmo_circuit_telemetry (
        id SERIAL PRIMARY KEY,
        ecmo_run_id INTEGER REFERENCES ecmo_runs(id) ON DELETE CASCADE,
        pre_membrane_pressure_mmhg INTEGER NOT NULL,
        post_membrane_pressure_mmhg INTEGER NOT NULL,
        transmembrane_delta_p_mmhg INTEGER NOT NULL,
        venous_drainage_pressure_mmhg INTEGER NOT NULL,
        plasma_free_hemoglobin_mg_dl NUMERIC(5, 1) NOT NULL,
        anti_xa_iu_ml NUMERIC(4, 2) NOT NULL,
        aptt_seconds INTEGER NOT NULL,
        chatter_detected BOOLEAN DEFAULT FALSE,
        membrane_clot_alert BOOLEAN DEFAULT FALSE,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_telemetry_ecmo ON ecmo_circuit_telemetry(ecmo_run_id);
    `);

    // Create burn_trauma_cases table (Phase 55)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS burn_trauma_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        injury_timestamp TIMESTAMP NOT NULL,
        ed_arrival_timestamp TIMESTAMP NOT NULL,
        patient_weight_kg NUMERIC(6, 2) NOT NULL,
        is_pediatric BOOLEAN DEFAULT FALSE,
        tbsa_percentage NUMERIC(5, 2) NOT NULL,
        partial_thickness_tbsa NUMERIC(5, 2) DEFAULT 0.0,
        full_thickness_tbsa NUMERIC(5, 2) DEFAULT 0.0,
        burn_mechanism VARCHAR(64) NOT NULL,
        inhalation_injury_present BOOLEAN DEFAULT FALSE,
        formula_type VARCHAR(32) DEFAULT 'Parkland',
        calculated_24h_volume_ml NUMERIC(10, 2) NOT NULL,
        first_8h_rate_ml_hr NUMERIC(8, 2) NOT NULL,
        next_16h_rate_ml_hr NUMERIC(8, 2) NOT NULL,
        current_infusion_rate_ml_hr NUMERIC(8, 2) NOT NULL,
        cumulative_fluid_infused_ml NUMERIC(10, 2) DEFAULT 0.0,
        fluid_creep_warning BOOLEAN DEFAULT FALSE,
        co_hemoglobin_percent NUMERIC(5, 2),
        cyanide_suspected BOOLEAN DEFAULT FALSE,
        case_status VARCHAR(32) DEFAULT 'active_resuscitation',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_burn_patient ON burn_trauma_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_burn_status ON burn_trauma_cases(case_status);
    `);

    // Create burn_hourly_titrations table (Phase 55)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS burn_hourly_titrations (
        id SERIAL PRIMARY KEY,
        burn_case_id INTEGER REFERENCES burn_trauma_cases(id) ON DELETE CASCADE,
        post_burn_hour INTEGER NOT NULL,
        urine_output_ml NUMERIC(6, 1) NOT NULL,
        uop_ml_kg_hr NUMERIC(5, 2) NOT NULL,
        mean_arterial_pressure_mmhg NUMERIC(5, 1),
        bladder_pressure_mmhg NUMERIC(5, 1),
        infusion_rate_prescribed_ml_hr NUMERIC(8, 2) NOT NULL,
        volume_infused_this_hour_ml NUMERIC(8, 2) NOT NULL,
        rate_adjustment_recommendation VARCHAR(64) NOT NULL,
        clinical_notes TEXT,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_titration_burn ON burn_hourly_titrations(burn_case_id);
    `);

    // Create neonatal_resuscitation_events table (Phase 56)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS neonatal_resuscitation_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        birth_timestamp TIMESTAMP NOT NULL,
        gestational_age_weeks NUMERIC(3, 1) NOT NULL,
        birth_weight_grams NUMERIC(6, 1) NOT NULL,
        apgar_1min INTEGER NOT NULL,
        apgar_5min INTEGER NOT NULL,
        apgar_10min INTEGER,
        apgar_details JSONB NOT NULL,
        ppv_required BOOLEAN DEFAULT FALSE,
        intubation_required BOOLEAN DEFAULT FALSE,
        chest_compressions_required BOOLEAN DEFAULT FALSE,
        epinephrine_administered BOOLEAN DEFAULT FALSE,
        uvc_placed BOOLEAN DEFAULT FALSE,
        target_preductal_spo2_met BOOLEAN DEFAULT TRUE,
        serum_bilirubin_mg_dl NUMERIC(4, 1),
        postnatal_age_hours INTEGER,
        phototherapy_indicated BOOLEAN DEFAULT FALSE,
        exchange_transfusion_indicated BOOLEAN DEFAULT FALSE,
        resuscitation_status VARCHAR(32) DEFAULT 'active_code',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_nrp_patient ON neonatal_resuscitation_events(patient_id);
      CREATE INDEX IF NOT EXISTS idx_nrp_status ON neonatal_resuscitation_events(resuscitation_status);
    `);

    // Create pediatric_code_cases table (Phase 56)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pediatric_code_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        patient_age_months INTEGER NOT NULL,
        patient_weight_kg NUMERIC(5, 2) NOT NULL,
        broselow_color VARCHAR(32) NOT NULL,
        ett_size_uncuffed_mm NUMERIC(3, 1) NOT NULL,
        ett_size_cuffed_mm NUMERIC(3, 1) NOT NULL,
        ett_insertion_depth_cm NUMERIC(3, 1) NOT NULL,
        defibrillation_joules INTEGER NOT NULL,
        cardioversion_joules INTEGER NOT NULL,
        epinephrine_dose_mg NUMERIC(5, 3) NOT NULL,
        amiodarone_dose_mg NUMERIC(6, 2) NOT NULL,
        normal_saline_bolus_ml INTEGER NOT NULL,
        pim3_mortality_percent NUMERIC(5, 2),
        pelod2_score INTEGER,
        clinical_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_peds_patient ON pediatric_code_cases(patient_id);
    `);

    // Create airway_intubation_events table (Phase 57)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS airway_intubation_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        indication VARCHAR(64) NOT NULL,
        patient_weight_kg NUMERIC(5, 2) NOT NULL,
        lemon_score INTEGER NOT NULL,
        lemon_details JSONB NOT NULL,
        macocha_score INTEGER,
        device_used VARCHAR(64) NOT NULL,
        blade_size VARCHAR(16) NOT NULL,
        bougie_used BOOLEAN DEFAULT TRUE,
        ett_size_mm NUMERIC(3, 1) NOT NULL,
        ett_depth_cm NUMERIC(3, 1) NOT NULL,
        cormack_lehane_grade INTEGER NOT NULL,
        attempts_count INTEGER NOT NULL DEFAULT 1,
        lowest_spo2_percent INTEGER NOT NULL,
        etco2_confirmed BOOLEAN DEFAULT TRUE,
        cico_emergency_triggered BOOLEAN DEFAULT FALSE,
        surgical_airway_performed BOOLEAN DEFAULT FALSE,
        intubation_status VARCHAR(32) DEFAULT 'successful',
        operator_name VARCHAR(64),
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_airway_patient ON airway_intubation_events(patient_id);
      CREATE INDEX IF NOT EXISTS idx_airway_status ON airway_intubation_events(intubation_status);
    `);

    // Create rsi_medication_administrations table (Phase 57)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS rsi_medication_administrations (
        id SERIAL PRIMARY KEY,
        airway_event_id INTEGER REFERENCES airway_intubation_events(id) ON DELETE CASCADE,
        induction_agent VARCHAR(64) NOT NULL,
        induction_dose_mg NUMERIC(6, 2) NOT NULL,
        paralytic_agent VARCHAR(64) NOT NULL,
        paralytic_dose_mg NUMERIC(6, 2) NOT NULL,
        sugammadex_administered BOOLEAN DEFAULT FALSE,
        sugammadex_dose_mg NUMERIC(6, 2),
        succinylcholine_contraindication_checked BOOLEAN DEFAULT TRUE,
        administered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_rsi_airway ON rsi_medication_administrations(airway_event_id);
    `);

    // Create toxicology_ingestion_cases table (Phase 58)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS toxicology_ingestion_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        substance_name VARCHAR(128) NOT NULL,
        ingestion_category VARCHAR(64) NOT NULL,
        ingestion_time_hours_ago NUMERIC(5, 2) NOT NULL,
        amount_ingested_mg_or_units NUMERIC(10, 2),
        patient_weight_kg NUMERIC(5, 2) NOT NULL,
        serum_level NUMERIC(8, 2),
        serum_level_unit VARCHAR(32),
        measured_osmolality NUMERIC(6, 2),
        calculated_osmolar_gap NUMERIC(6, 2),
        toxidrome_identified VARCHAR(64),
        hunter_serotonin_positive BOOLEAN DEFAULT FALSE,
        recommended_antidote VARCHAR(128),
        antidote_dosing_plan JSONB,
        hemodialysis_indicated BOOLEAN DEFAULT FALSE,
        poison_control_case_number VARCHAR(64),
        case_status VARCHAR(32) DEFAULT 'active_monitoring',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tox_patient ON toxicology_ingestion_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_tox_category ON toxicology_ingestion_cases(ingestion_category);
      CREATE INDEX IF NOT EXISTS idx_tox_status ON toxicology_ingestion_cases(case_status);
    `);

    // Create antidote_administrations table (Phase 58)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS antidote_administrations (
        id SERIAL PRIMARY KEY,
        case_id INTEGER REFERENCES toxicology_ingestion_cases(id) ON DELETE CASCADE,
        antidote_name VARCHAR(128) NOT NULL,
        dose_administered NUMERIC(8, 2) NOT NULL,
        dose_unit VARCHAR(32) NOT NULL,
        route VARCHAR(32) NOT NULL DEFAULT 'IV',
        administered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        administered_by VARCHAR(64),
        post_admin_vitals JSONB,
        notes TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_antidote_case ON antidote_administrations(case_id);
    `);

    // Create crrt_treatment_sessions table (Phase 59)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS crrt_treatment_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        kdigo_stage INTEGER NOT NULL,
        modality VARCHAR(32) NOT NULL,
        prescribed_effluent_dose_ml_kg_hr NUMERIC(5, 2) NOT NULL,
        patient_weight_kg NUMERIC(5, 2) NOT NULL,
        blood_flow_rate_ml_min INTEGER NOT NULL,
        dialysate_flow_rate_ml_hr INTEGER,
        replacement_fluid_flow_rate_ml_hr INTEGER,
        replacement_predilution_percent INTEGER DEFAULT 50,
        net_ultrafiltration_target_ml_hr INTEGER NOT NULL,
        anticoagulation_type VARCHAR(64) NOT NULL DEFAULT 'Regional_Citrate',
        filter_type VARCHAR(64) DEFAULT 'AN69ST_1.5m2',
        session_status VARCHAR(32) DEFAULT 'running',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_crrt_patient ON crrt_treatment_sessions(patient_id);
      CREATE INDEX IF NOT EXISTS idx_crrt_status ON crrt_treatment_sessions(session_status);
    `);

    // Create crrt_hourly_telemetry table (Phase 59)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS crrt_hourly_telemetry (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES crrt_treatment_sessions(id) ON DELETE CASCADE,
        hour_number INTEGER NOT NULL,
        transmembrane_pressure_mmhg INTEGER NOT NULL,
        filter_pressure_drop_mmhg INTEGER NOT NULL,
        post_filter_ionized_ca_mmol_l NUMERIC(4, 2),
        systemic_ionized_ca_mmol_l NUMERIC(4, 2),
        total_serum_ca_mg_dl NUMERIC(4, 2),
        total_to_ionized_ca_ratio NUMERIC(4, 2),
        citrate_toxicity_alert BOOLEAN DEFAULT FALSE,
        filter_clotting_risk VARCHAR(32) DEFAULT 'low',
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_crrt_telemetry_session ON crrt_hourly_telemetry(session_id);
    `);

    // Create radiation_treatment_plans table (Phase 60)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS radiation_treatment_plans (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        tumor_site VARCHAR(64) NOT NULL,
        prescribed_physical_dose_gy NUMERIC(6, 2) NOT NULL,
        fraction_count INTEGER NOT NULL,
        dose_per_fraction_gy NUMERIC(5, 2) NOT NULL,
        alpha_beta_ratio_tumor NUMERIC(4, 2) NOT NULL,
        bed_tumor_gy NUMERIC(6, 2) NOT NULL,
        eqd2_tumor_gy NUMERIC(6, 2) NOT NULL,
        quantec_constraints_checked JSONB,
        plan_status VARCHAR(32) DEFAULT 'approved',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_rad_patient ON radiation_treatment_plans(patient_id);
      CREATE INDEX IF NOT EXISTS idx_rad_site ON radiation_treatment_plans(tumor_site);
    `);

    // Create theranostic_cycles table (Phase 60)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS theranostic_cycles (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        radiopharmaceutical VARCHAR(64) NOT NULL,
        cycle_number INTEGER NOT NULL,
        administered_activity_gbq NUMERIC(6, 3) NOT NULL,
        administered_activity_mci NUMERIC(6, 2) NOT NULL,
        administration_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        amino_acid_nephroprotection_used BOOLEAN DEFAULT TRUE,
        post_admin_1m_dose_rate_usv_hr NUMERIC(6, 2),
        nrc_release_criteria_met BOOLEAN DEFAULT FALSE,
        isolation_precautions_hours INTEGER NOT NULL,
        status VARCHAR(32) DEFAULT 'infused'
      );
      CREATE INDEX IF NOT EXISTS idx_theranostics_patient ON theranostic_cycles(patient_id);
      CREATE INDEX IF NOT EXISTS idx_theranostics_agent ON theranostic_cycles(radiopharmaceutical);
    `);

    // Create pac_hemodynamic_records table (Phase 61)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pac_hemodynamic_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        heart_rate INTEGER NOT NULL,
        map_mmhg INTEGER NOT NULL,
        cvp_mmhg INTEGER NOT NULL,
        mpap_mmhg INTEGER NOT NULL,
        pcwp_mmhg INTEGER NOT NULL,
        cardiac_output_l_min NUMERIC(4, 2) NOT NULL,
        cardiac_index NUMERIC(4, 2) NOT NULL,
        svr_dynes NUMERIC(6, 1) NOT NULL,
        pvr_dynes NUMERIC(6, 1) NOT NULL,
        svo2_percent INTEGER NOT NULL,
        do2_index NUMERIC(6, 1),
        vo2_index NUMERIC(6, 1),
        o2_extraction_ratio_percent NUMERIC(4, 1),
        forrester_quadrant VARCHAR(32) NOT NULL,
        therapeutic_recommendations JSONB,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pac_patient ON pac_hemodynamic_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_pac_quadrant ON pac_hemodynamic_records(forrester_quadrant);
    `);

    // Create pac_catheter_safety_events table (Phase 61)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pac_catheter_safety_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        event_type VARCHAR(64) NOT NULL,
        severity VARCHAR(32) NOT NULL,
        balloon_inflation_volume_ml NUMERIC(3, 2),
        warning_message TEXT NOT NULL,
        action_taken VARCHAR(128),
        acknowledged_by VARCHAR(64),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pac_safety_patient ON pac_catheter_safety_events(patient_id);
      CREATE INDEX IF NOT EXISTS idx_pac_safety_type ON pac_catheter_safety_events(event_type);
    `);

    // Create spinal_cord_injury_cases table (Phase 62)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS spinal_cord_injury_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        injury_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        neurological_level_of_injury VARCHAR(32) NOT NULL,
        asia_impairment_scale VARCHAR(8) NOT NULL,
        motor_score_total INTEGER NOT NULL,
        sensory_score_light_touch INTEGER NOT NULL,
        sensory_score_pinprick INTEGER NOT NULL,
        sacral_sparing_sensory BOOLEAN DEFAULT FALSE,
        sacral_sparing_motor BOOLEAN DEFAULT FALSE,
        bulbocavernosus_reflex_present BOOLEAN DEFAULT FALSE,
        spinal_shock_active BOOLEAN DEFAULT TRUE,
        neurogenic_shock_active BOOLEAN DEFAULT FALSE,
        target_map_min_mmhg INTEGER DEFAULT 85,
        target_map_max_mmhg INTEGER DEFAULT 90,
        slic_or_tlics_score INTEGER,
        surgical_indication VARCHAR(64) DEFAULT 'undetermined',
        case_status VARCHAR(32) DEFAULT 'acute_resuscitation',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sci_patient ON spinal_cord_injury_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_sci_asia ON spinal_cord_injury_cases(asia_impairment_scale);
      CREATE INDEX IF NOT EXISTS idx_sci_nli ON spinal_cord_injury_cases(neurological_level_of_injury);
      ALTER TABLE spinal_cord_injury_cases ALTER COLUMN surgical_indication TYPE VARCHAR(64);
    `);

    // Create autonomic_dysreflexia_events table (Phase 62)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS autonomic_dysreflexia_events (
        id SERIAL PRIMARY KEY,
        case_id INTEGER REFERENCES spinal_cord_injury_cases(id) ON DELETE CASCADE,
        systolic_bp INTEGER NOT NULL,
        diastolic_bp INTEGER NOT NULL,
        heart_rate INTEGER NOT NULL,
        suspected_trigger VARCHAR(64) NOT NULL,
        symptoms JSONB DEFAULT '[]'::jsonb,
        interventions_applied JSONB DEFAULT '[]'::jsonb,
        post_intervention_sbp INTEGER,
        resolved BOOLEAN DEFAULT FALSE,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ad_case ON autonomic_dysreflexia_events(case_id);
    `);

    // Create mci_triage_encounters table (Phase 63)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS mci_triage_encounters (
        id SERIAL PRIMARY KEY,
        incident_name VARCHAR(128) NOT NULL,
        patient_identifier VARCHAR(64) NOT NULL,
        is_pediatric BOOLEAN DEFAULT FALSE,
        triage_category VARCHAR(16) NOT NULL,
        can_walk BOOLEAN NOT NULL,
        respiratory_rate INTEGER,
        perfusion_intact BOOLEAN NOT NULL,
        mental_status VARCHAR(32) NOT NULL,
        airway_intervention_needed BOOLEAN DEFAULT FALSE,
        decontamination_status VARCHAR(32) DEFAULT 'pending',
        destination_facility_zone VARCHAR(64) DEFAULT 'acute_red_tent',
        triaged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mci_incident ON mci_triage_encounters(incident_name);
      CREATE INDEX IF NOT EXISTS idx_mci_category ON mci_triage_encounters(triage_category);
    `);

    // Create cbrne_agent_exposures table (Phase 63)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cbrne_agent_exposures (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES mci_triage_encounters(id) ON DELETE CASCADE,
        cbrne_class VARCHAR(32) NOT NULL,
        agent_identified VARCHAR(64) NOT NULL,
        antidote_recommended VARCHAR(128) NOT NULL,
        antidote_dose_instructions TEXT NOT NULL,
        chempack_requested BOOLEAN DEFAULT FALSE,
        decon_method_recommended VARCHAR(128) NOT NULL,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cbrne_encounter ON cbrne_agent_exposures(encounter_id);
      CREATE INDEX IF NOT EXISTS idx_cbrne_class ON cbrne_agent_exposures(cbrne_class);
    `);

    // Create hbot_treatment_sessions table (Phase 64)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hbot_treatment_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        indication VARCHAR(64) NOT NULL,
        treatment_table VARCHAR(32) NOT NULL,
        chamber_type VARCHAR(32) DEFAULT 'multiplace',
        max_depth_fsw INTEGER NOT NULL,
        pressure_ata NUMERIC(4, 2) NOT NULL,
        total_duration_minutes INTEGER NOT NULL,
        air_breaks_count INTEGER DEFAULT 2,
        initial_cohb_percent NUMERIC(4, 1),
        final_cohb_percent NUMERIC(4, 1),
        session_status VARCHAR(32) DEFAULT 'completed',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hbot_patient ON hbot_treatment_sessions(patient_id);
      CREATE INDEX IF NOT EXISTS idx_hbot_indication ON hbot_treatment_sessions(indication);
    `);

    // Create hbot_toxicity_logs table (Phase 64)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS hbot_toxicity_logs (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES hbot_treatment_sessions(id) ON DELETE CASCADE,
        cumulative_uptd NUMERIC(6, 1) NOT NULL,
        cns_symptoms_observed JSONB DEFAULT '[]'::jsonb,
        air_break_instituted BOOLEAN DEFAULT TRUE,
        chamber_ascent_initiated BOOLEAN DEFAULT FALSE,
        notes TEXT,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hbot_tox_session ON hbot_toxicity_logs(session_id);
    `);

    // Create mars_liver_sessions table (Phase 65)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS mars_liver_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        dialysis_system VARCHAR(32) NOT NULL DEFAULT 'MARS',
        prescribed_hours NUMERIC(4, 1) NOT NULL DEFAULT 6.0,
        blood_flow_rate_ml_min INTEGER NOT NULL DEFAULT 150,
        albumin_dialysate_flow_ml_min INTEGER NOT NULL DEFAULT 150,
        initial_total_bilirubin_mg_dl NUMERIC(5, 2) NOT NULL,
        final_total_bilirubin_mg_dl NUMERIC(5, 2),
        initial_ammonia_umol_l INTEGER NOT NULL,
        final_ammonia_umol_l INTEGER,
        bilirubin_clearance_percent NUMERIC(5, 2),
        ammonia_clearance_percent NUMERIC(5, 2),
        session_status VARCHAR(32) DEFAULT 'active',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mars_patient ON mars_liver_sessions(patient_id);
    `);

    // Create acute_liver_failure_cases table (Phase 65)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS acute_liver_failure_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        etiology VARCHAR(64) NOT NULL,
        west_haven_he_grade VARCHAR(16) NOT NULL DEFAULT 'Grade_0',
        inr NUMERIC(4, 2) NOT NULL,
        total_bilirubin_mg_dl NUMERIC(5, 2) NOT NULL,
        serum_creatinine_mg_dl NUMERIC(5, 2) NOT NULL,
        arterial_ph NUMERIC(4, 2) NOT NULL,
        arterial_lactate_mmol_l NUMERIC(4, 2) NOT NULL,
        serum_ammonia_umol_l INTEGER NOT NULL,
        kings_college_criteria_met BOOLEAN DEFAULT FALSE,
        urgent_transplant_listed BOOLEAN DEFAULT FALSE,
        icp_elevation_risk VARCHAR(32) DEFAULT 'low',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_alf_patient ON acute_liver_failure_cases(patient_id);
      CREATE INDEX IF NOT EXISTS idx_alf_etiology ON acute_liver_failure_cases(etiology);
    `);

    // Create smart_fhir_clients table (Phase 66)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS smart_fhir_clients (
        id SERIAL PRIMARY KEY,
        client_id VARCHAR(64) UNIQUE NOT NULL,
        client_name VARCHAR(128) NOT NULL,
        client_secret VARCHAR(128),
        redirect_uris JSONB DEFAULT '[]'::jsonb,
        scope VARCHAR(256) DEFAULT 'launch/patient patient/*.read openid fhirUser',
        is_confidential BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create cds_hook_invocations table (Phase 66)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cds_hook_invocations (
        id SERIAL PRIMARY KEY,
        hook_name VARCHAR(64) NOT NULL,
        hook_instance_id VARCHAR(64) NOT NULL,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        context_data JSONB DEFAULT '{}'::jsonb,
        cards_returned JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cds_patient ON cds_hook_invocations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_cds_hook_name ON cds_hook_invocations(hook_name);
    `);

    // Create tele_icu_sessions table (Phase 67)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS tele_icu_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        bed_number VARCHAR(32) NOT NULL,
        virtual_intensivist_name VARCHAR(128) NOT NULL,
        webrtc_channel_id VARCHAR(64) NOT NULL UNIQUE,
        connection_status VARCHAR(32) DEFAULT 'connected',
        high_acuity_alert BOOLEAN DEFAULT FALSE,
        cpot_pain_score INTEGER DEFAULT 0,
        rass_agitation_score INTEGER DEFAULT 0,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tele_icu_patient ON tele_icu_sessions(patient_id);
    `);

    // Create ambient_scribe_transcripts table (Phase 67)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ambient_scribe_transcripts (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES tele_icu_sessions(id) ON DELETE CASCADE,
        raw_ambient_audio_transcript TEXT NOT NULL,
        subjective_summary TEXT,
        objective_vitals_summary TEXT,
        assessment_clinical_reasoning TEXT,
        plan_action_items JSONB DEFAULT '[]'::jsonb,
        critical_care_time_minutes INTEGER DEFAULT 35,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ambient_session ON ambient_scribe_transcripts(session_id);
    `);

    // Create neurocrit_monitoring_sessions table (Phase 68)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS neurocrit_monitoring_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        diagnosis_category VARCHAR(64) NOT NULL,
        mean_icp_mmhg NUMERIC(5, 2) NOT NULL,
        map_mmhg NUMERIC(5, 2) NOT NULL,
        cpp_mmhg NUMERIC(5, 2) NOT NULL,
        prx_autoregulation_index NUMERIC(4, 2) NOT NULL,
        optimal_cpp_target_mmhg NUMERIC(5, 2) NOT NULL,
        pbto2_brain_oxygen_mmhg NUMERIC(5, 2),
        lactate_pyruvate_ratio NUMERIC(5, 2),
        lindegaard_ratio NUMERIC(5, 2),
        eeg_burst_suppression_ratio NUMERIC(4, 1),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_neurocrit_patient ON neurocrit_monitoring_sessions(patient_id);
    `);

    // Create intracranial_hypertension_events table (Phase 68)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS intracranial_hypertension_events (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES neurocrit_monitoring_sessions(id) ON DELETE CASCADE,
        peak_icp_mmhg NUMERIC(5, 2) NOT NULL,
        duration_minutes INTEGER NOT NULL,
        lundberg_wave_type VARCHAR(16) NOT NULL DEFAULT 'A_wave',
        tier_intervention_applied VARCHAR(64) NOT NULL,
        hyperosmolar_agent VARCHAR(64),
        eeg_status_epilepticus_detected BOOLEAN DEFAULT FALSE,
        outcome_status VARCHAR(32) DEFAULT 'controlled',
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_icp_events_session ON intracranial_hypertension_events(session_id);
    `);

    // Create cart_cellular_therapy_cases table (Phase 69)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cart_cellular_therapy_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        product_name VARCHAR(64) NOT NULL,
        infusion_date DATE NOT NULL,
        crs_grade VARCHAR(16) NOT NULL DEFAULT 'Grade_0',
        icans_grade VARCHAR(16) NOT NULL DEFAULT 'Grade_0',
        ice_neuro_score INTEGER DEFAULT 10,
        hscore_hlh_risk NUMERIC(5, 1) DEFAULT 0.0,
        tocilizumab_doses_given INTEGER DEFAULT 0,
        dexamethasone_active BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cart_patient ON cart_cellular_therapy_cases(patient_id);
    `);

    // Create cytokine_release_events table (Phase 69)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cytokine_release_events (
        id SERIAL PRIMARY KEY,
        case_id INTEGER REFERENCES cart_cellular_therapy_cases(id) ON DELETE CASCADE,
        temperature_celsius NUMERIC(4, 1) NOT NULL,
        systolic_bp_mmhg INTEGER NOT NULL,
        vasopressor_required BOOLEAN DEFAULT FALSE,
        fio2_oxygen_requirement NUMERIC(4, 2) NOT NULL DEFAULT 0.21,
        ferritin_ng_ml NUMERIC(8, 1),
        il6_pg_ml NUMERIC(8, 1),
        crp_mg_dl NUMERIC(6, 1),
        intervention_administered VARCHAR(128) NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_crs_case ON cytokine_release_events(case_id);
    `);

    // Create ecpr_resuscitation_cases table (Phase 70)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ecpr_resuscitation_cases (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        arrest_witnessed BOOLEAN NOT NULL DEFAULT TRUE,
        bystander_cpr_duration_minutes INTEGER NOT NULL,
        initial_rhythm VARCHAR(32) NOT NULL DEFAULT 'VF',
        end_tidal_co2_mmhg NUMERIC(4, 1) NOT NULL,
        arterial_ph NUMERIC(4, 2) NOT NULL,
        arterial_lactate_mmol_l NUMERIC(4, 2) NOT NULL,
        cannulation_time_to_flow_minutes INTEGER NOT NULL,
        inclusion_criteria_met BOOLEAN DEFAULT TRUE,
        va_ecmo_flow_l_min NUMERIC(4, 2) DEFAULT 3.5,
        target_temperature_celsius NUMERIC(3, 1) DEFAULT 33.0,
        bsas_shivering_score INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ecpr_patient ON ecpr_resuscitation_cases(patient_id);
    `);

    // Create ttm_temperature_logs table (Phase 70)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ttm_temperature_logs (
        id SERIAL PRIMARY KEY,
        case_id INTEGER REFERENCES ecpr_resuscitation_cases(id) ON DELETE CASCADE,
        core_temperature_celsius NUMERIC(3, 1) NOT NULL,
        cooling_phase VARCHAR(32) NOT NULL DEFAULT 'maintenance',
        shivering_suppression_agent VARCHAR(64),
        rewarming_rate_c_per_hr NUMERIC(3, 2) DEFAULT 0.25,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ttm_case ON ttm_temperature_logs(case_id);
    `);

    // Create digital_twin_hospital_units table (Phase 71)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS digital_twin_hospital_units (
        id SERIAL PRIMARY KEY,
        unit_name VARCHAR(100) NOT NULL UNIQUE,
        unit_type VARCHAR(32) NOT NULL,
        total_beds INTEGER NOT NULL,
        occupied_beds INTEGER NOT NULL DEFAULT 0,
        staffed_nurses INTEGER NOT NULL DEFAULT 1,
        target_nurse_to_patient_ratio NUMERIC(3, 1) DEFAULT 1.0,
        pending_admissions INTEGER DEFAULT 0,
        pending_discharges INTEGER DEFAULT 0,
        diversion_status BOOLEAN DEFAULT FALSE,
        surge_capacity_available INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_digital_twin_units_type ON digital_twin_hospital_units(unit_type);
    `);

    // Create bed_flow_simulation_runs table (Phase 71)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS bed_flow_simulation_runs (
        id SERIAL PRIMARY KEY,
        scenario_name VARCHAR(128) NOT NULL,
        ed_arrival_rate_per_hr NUMERIC(5, 2) NOT NULL,
        icu_stepdown_transfer_rate NUMERIC(5, 2) NOT NULL,
        or_addon_surgeries_count INTEGER NOT NULL DEFAULT 0,
        simulation_duration_hours INTEGER NOT NULL DEFAULT 24,
        projected_divert_hours NUMERIC(4, 1) DEFAULT 0,
        predicted_boarding_time_hours NUMERIC(4, 1) DEFAULT 0,
        bottleneck_unit VARCHAR(100),
        divert_risk_probability NUMERIC(4, 3) NOT NULL,
        recommended_reallocations JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed standard units if empty
    await migrationPool.query(`
      INSERT INTO digital_twin_hospital_units 
        (unit_name, unit_type, total_beds, occupied_beds, staffed_nurses, target_nurse_to_patient_ratio, pending_admissions, pending_discharges, diversion_status, surge_capacity_available)
      VALUES
        ('Emergency Department (ED)', 'ED', 45, 41, 12, 0.33, 8, 3, FALSE, 5),
        ('Medical Intensive Care (MICU)', 'ICU', 24, 22, 11, 0.5, 4, 2, FALSE, 2),
        ('Surgical Intensive Care (SICU)', 'ICU', 20, 18, 9, 0.5, 3, 1, FALSE, 2),
        ('Stepdown Telemetry', 'STEPDOWN', 32, 29, 8, 0.25, 5, 4, FALSE, 4),
        ('Acute General Med-Surg', 'MEDSURG', 80, 74, 15, 0.2, 7, 9, FALSE, 10),
        ('Post-Anesthesia Care Unit (PACU)', 'PACU', 16, 12, 6, 0.5, 2, 3, FALSE, 3)
      ON CONFLICT (unit_name) DO NOTHING;
    `);

    // Create vascular_limb_encounters table (Phase 72)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS vascular_limb_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        limb_affected VARCHAR(64) NOT NULL,
        rutherford_category VARCHAR(16) NOT NULL,
        sensory_loss VARCHAR(64) NOT NULL,
        motor_deficit VARCHAR(64) NOT NULL,
        arterial_doppler_audible BOOLEAN DEFAULT TRUE,
        venous_doppler_audible BOOLEAN DEFAULT TRUE,
        recommended_intervention VARCHAR(128) NOT NULL,
        thrombolysis_contraindications JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vascular_limb_patient ON vascular_limb_encounters(patient_id);
    `);

    // Create compartment_pressure_logs table (Phase 72)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS compartment_pressure_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES vascular_limb_encounters(id) ON DELETE CASCADE,
        compartment_name VARCHAR(64) NOT NULL,
        measured_pressure_mmhg NUMERIC(4, 1) NOT NULL,
        diastolic_bp_mmhg NUMERIC(4, 1) NOT NULL,
        delta_p_mmhg NUMERIC(4, 1) NOT NULL,
        fasciotomy_indicated BOOLEAN DEFAULT FALSE,
        free_flap_monitoring JSONB,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_compartment_encounter ON compartment_pressure_logs(encounter_id);
    `);

    // Create metabolic_keto_encounters table (Phase 73)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS metabolic_keto_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        presentation_type VARCHAR(32) NOT NULL,
        blood_glucose_mg_dl NUMERIC(5, 1) NOT NULL,
        arterial_ph NUMERIC(4, 2) NOT NULL,
        serum_bicarbonate_meq_l NUMERIC(4, 1) NOT NULL,
        beta_hydroxybutyrate_mmol_l NUMERIC(4, 2) NOT NULL,
        serum_sodium_meq_l NUMERIC(4, 1) NOT NULL,
        serum_potassium_meq_l NUMERIC(4, 1) NOT NULL,
        serum_chloride_meq_l NUMERIC(4, 1) NOT NULL,
        bun_mg_dl NUMERIC(4, 1) NOT NULL,
        anion_gap NUMERIC(4, 1) NOT NULL,
        effective_osmolality_mosm_kg NUMERIC(5, 1) NOT NULL,
        corrected_sodium_meq_l NUMERIC(4, 1) NOT NULL,
        sglt2i_inhibitor_exposure BOOLEAN DEFAULT FALSE,
        two_bag_fluid_composition JSONB,
        insulin_rate_units_hr NUMERIC(4, 2) NOT NULL,
        subcutaneous_bridge_ready BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_metabolic_keto_patient ON metabolic_keto_encounters(patient_id);
    `);

    // Create insulin_infusion_logs table (Phase 73)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS insulin_infusion_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES metabolic_keto_encounters(id) ON DELETE CASCADE,
        hourly_glucose_mg_dl NUMERIC(5, 1) NOT NULL,
        glucose_drop_rate_mg_dl_hr NUMERIC(5, 1) NOT NULL,
        insulin_infusion_units_hr NUMERIC(4, 2) NOT NULL,
        current_potassium_meq_l NUMERIC(4, 1) NOT NULL,
        potassium_infusion_meq_hr NUMERIC(4, 1) NOT NULL,
        dextrose_fluid_active BOOLEAN DEFAULT FALSE,
        anion_gap_closed BOOLEAN DEFAULT FALSE,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_insulin_log_encounter ON insulin_infusion_logs(encounter_id);
    `);

    // Create coag_rotem_assays table (Phase 74)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS coag_rotem_assays (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        assay_type VARCHAR(16) NOT NULL,
        clinical_scenario VARCHAR(64) NOT NULL,
        extem_ct_sec NUMERIC(5, 1),
        intem_ct_sec NUMERIC(5, 1),
        fibtem_mcf_mm NUMERIC(4, 1),
        extem_mcf_mm NUMERIC(4, 1),
        maximum_lysis_percent NUMERIC(4, 1),
        heparinase_correction_ratio NUMERIC(4, 2),
        deficiency_pattern VARCHAR(64) NOT NULL,
        blood_products_prescribed JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_coag_rotem_patient ON coag_rotem_assays(patient_id);
    `);

    // Create anticoagulant_reversal_events table (Phase 74)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS anticoagulant_reversal_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        target_agent VARCHAR(64) NOT NULL,
        last_dose_hours_ago NUMERIC(4, 1) NOT NULL,
        anti_xa_level_iu_ml NUMERIC(4, 2),
        inr NUMERIC(4, 2),
        bleeding_severity VARCHAR(32) NOT NULL,
        reversal_agent VARCHAR(64) NOT NULL,
        prescribed_dose VARCHAR(128) NOT NULL,
        administration_guidelines JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_reversal_patient ON anticoagulant_reversal_events(patient_id);
    `);

    // Create icu_rounding_checklists table (Phase 75)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS icu_rounding_checklists (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        bed_number VARCHAR(32) NOT NULL,
        fast_hug_bid_bundle JSONB NOT NULL,
        compliance_score_percent NUMERIC(4, 1) NOT NULL,
        cam_icu_delirium_status VARCHAR(32) NOT NULL,
        cam_icu_subtype VARCHAR(32),
        qtc_interval_ms INTEGER,
        qtc_risk_alert BOOLEAN DEFAULT FALSE,
        antimicrobial_timeout_due BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_icu_rounding_patient ON icu_rounding_checklists(patient_id);
    `);

    // Create invasive_device_trackers table (Phase 75)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS invasive_device_trackers (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        device_type VARCHAR(64) NOT NULL,
        insertion_timestamp TIMESTAMP NOT NULL,
        device_days NUMERIC(4, 1) NOT NULL,
        daily_indication_present BOOLEAN DEFAULT TRUE,
        infection_bundle_compliant BOOLEAN DEFAULT TRUE,
        removal_recommended BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_device_tracker_patient ON invasive_device_trackers(patient_id);
    `);

    // Create acute_pancreatitis_encounters table (Phase 76)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS acute_pancreatitis_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        etiology VARCHAR(64) NOT NULL,
        atlanta_severity VARCHAR(32) NOT NULL,
        bisap_score INTEGER NOT NULL,
        glasgow_imrie_score INTEGER,
        sirs_present BOOLEAN DEFAULT FALSE,
        organ_failure_persistent BOOLEAN DEFAULT FALSE,
        fluid_rate_ml_hr NUMERIC(5, 1) NOT NULL,
        fluid_type VARCHAR(64) DEFAULT 'Lactated Ringers',
        hematocrit_percent NUMERIC(4, 1),
        bun_mg_dl NUMERIC(5, 1),
        urine_output_ml_kg_hr NUMERIC(4, 2),
        gallstone_cholangitis_suspected BOOLEAN DEFAULT FALSE,
        tg18_severity VARCHAR(16),
        ercp_recommended_within_24h BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pancreatitis_patient ON acute_pancreatitis_encounters(patient_id);
    `);

    // Create pancreatic_stepup_interventions table (Phase 76)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pancreatic_stepup_interventions (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES acute_pancreatitis_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        necrosis_type VARCHAR(32) NOT NULL,
        gas_on_ct BOOLEAN DEFAULT FALSE,
        current_step VARCHAR(64) NOT NULL,
        clinical_response VARCHAR(32) NOT NULL,
        drainage_output_ml_24h NUMERIC(6, 1),
        next_recommended_step VARCHAR(64) NOT NULL,
        antimicrobial_regimen VARCHAR(128),
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_stepup_encounter ON pancreatic_stepup_interventions(encounter_id);
      CREATE INDEX IF NOT EXISTS idx_stepup_patient ON pancreatic_stepup_interventions(patient_id);
    `);

    // Create apheresis_procedures table (Phase 77)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS apheresis_procedures (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        asfa_indication VARCHAR(64) NOT NULL,
        asfa_category VARCHAR(16) NOT NULL,
        plasmic_score INTEGER,
        adamts13_activity_percent NUMERIC(4, 1),
        total_plasma_volume_ml NUMERIC(6, 1) NOT NULL,
        prescribed_exchange_tpv_fraction NUMERIC(3, 2) NOT NULL,
        total_exchange_volume_ml NUMERIC(6, 1) NOT NULL,
        replacement_fluid VARCHAR(64) NOT NULL,
        platelet_transfusion_contraindicated BOOLEAN DEFAULT FALSE,
        calcium_infusion_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_apheresis_patient ON apheresis_procedures(patient_id);
    `);

    // Create plasma_exchange_logs table (Phase 77)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS plasma_exchange_logs (
        id SERIAL PRIMARY KEY,
        procedure_id INTEGER REFERENCES apheresis_procedures(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        blood_processed_ml NUMERIC(6, 1) NOT NULL,
        plasma_removed_ml NUMERIC(6, 1) NOT NULL,
        replacement_administered_ml NUMERIC(6, 1) NOT NULL,
        acda_citrate_volume_ml NUMERIC(5, 1) NOT NULL,
        systemic_ionized_calcium_mmol_l NUMERIC(4, 2) NOT NULL,
        calcium_gluconate_infused_g NUMERIC(4, 2) NOT NULL,
        hypocalcemia_alert BOOLEAN DEFAULT FALSE,
        circuit_pressure_inlet_mmhg INTEGER,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_exchange_log_procedure ON plasma_exchange_logs(procedure_id);
      CREATE INDEX IF NOT EXISTS idx_exchange_log_patient ON plasma_exchange_logs(patient_id);
    `);

    // Create mechanical_vad_devices table (Phase 78)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS mechanical_vad_devices (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        device_category VARCHAR(32) NOT NULL,
        implant_date DATE NOT NULL,
        set_speed_rpm INTEGER NOT NULL,
        current_p_level VARCHAR(8),
        purge_fluid_type VARCHAR(64),
        baseline_power_watts NUMERIC(4, 2),
        baseline_pi NUMERIC(3, 1),
        target_map_mmhg_min INTEGER DEFAULT 70,
        target_map_mmhg_max INTEGER DEFAULT 80,
        active_status BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vad_device_patient ON mechanical_vad_devices(patient_id);
    `);

    // Create vad_telemetry_alarms table (Phase 78)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS vad_telemetry_alarms (
        id SERIAL PRIMARY KEY,
        device_id INTEGER REFERENCES mechanical_vad_devices(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        flow_l_min NUMERIC(4, 2) NOT NULL,
        power_watts NUMERIC(4, 2) NOT NULL,
        pulsatility_index NUMERIC(3, 1),
        doppler_map_mmhg INTEGER NOT NULL,
        ldh_u_l INTEGER,
        plasma_free_hgb_mg_dl NUMERIC(5, 1),
        cvp_mmhg INTEGER,
        pcwp_mmhg INTEGER,
        papi_score NUMERIC(4, 2),
        alarm_type VARCHAR(64) NOT NULL,
        thrombosis_risk_alert BOOLEAN DEFAULT FALSE,
        rv_failure_alert BOOLEAN DEFAULT FALSE,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vad_alarm_device ON vad_telemetry_alarms(device_id);
      CREATE INDEX IF NOT EXISTS idx_vad_alarm_patient ON vad_telemetry_alarms(patient_id);
    `);

    // Create palliative_care_encounters table (Phase 79)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS palliative_care_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        pps_v2_score INTEGER NOT NULL,
        esas_r_scores JSONB NOT NULL,
        polst_code_status VARCHAR(64) NOT NULL,
        goals_of_care_trajectory VARCHAR(64) NOT NULL,
        terminal_symptoms JSONB DEFAULT '{}'::jsonb,
        care_plan_recommendations JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_palliative_patient ON palliative_care_encounters(patient_id);
      CREATE INDEX IF NOT EXISTS idx_palliative_polst ON palliative_care_encounters(polst_code_status);
    `);

    // Create opioid_rotation_logs table (Phase 79)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS opioid_rotation_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES palliative_care_encounters(id) ON DELETE SET NULL,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        from_opioid VARCHAR(64) NOT NULL,
        from_dose_mg_24h NUMERIC(8, 2) NOT NULL,
        from_route VARCHAR(32) NOT NULL,
        to_opioid VARCHAR(64) NOT NULL,
        to_route VARCHAR(32) NOT NULL,
        calculated_equianalgesic_mg NUMERIC(8, 2) NOT NULL,
        cross_tolerance_reduction_percent NUMERIC(5, 2) NOT NULL,
        prescribed_dose_mg_24h NUMERIC(8, 2) NOT NULL,
        breakthrough_dose_mg NUMERIC(8, 2) NOT NULL,
        breakthrough_interval_hours VARCHAR(32) DEFAULT 'q2-3h PRN',
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_opioid_rotation_encounter ON opioid_rotation_logs(encounter_id);
      CREATE INDEX IF NOT EXISTS idx_opioid_rotation_patient ON opioid_rotation_logs(patient_id);
    `);

    // Create code_arrest_events table (Phase 80: CODE-NAVIGATOR)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS code_arrest_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        code_start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        initial_rhythm VARCHAR(32) NOT NULL,
        current_rhythm VARCHAR(32) NOT NULL,
        cycle_count INTEGER DEFAULT 1,
        total_shocks_delivered INTEGER DEFAULT 0,
        epinephrine_total_doses INTEGER DEFAULT 0,
        amiodarone_total_mg INTEGER DEFAULT 0,
        lidocaine_total_mg INTEGER DEFAULT 0,
        current_etco2_mmhg NUMERIC(5, 1),
        compression_fraction_percent NUMERIC(5, 2),
        rosc_achieved BOOLEAN DEFAULT FALSE,
        rosc_timestamp TIMESTAMP,
        h_and_t_checklist JSONB DEFAULT '{}'::jsonb,
        code_status VARCHAR(32) DEFAULT 'ACTIVE',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_code_patient ON code_arrest_events(patient_id);
      CREATE INDEX IF NOT EXISTS idx_code_status ON code_arrest_events(code_status);
    `);

    // Create code_cycle_logs table (Phase 80: CODE-NAVIGATOR)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS code_cycle_logs (
        id SERIAL PRIMARY KEY,
        code_id INTEGER REFERENCES code_arrest_events(id) ON DELETE CASCADE,
        cycle_number INTEGER NOT NULL,
        rhythm_assessed VARCHAR(32) NOT NULL,
        shock_delivered BOOLEAN DEFAULT FALSE,
        shock_energy_joules INTEGER,
        drug_administered VARCHAR(64),
        cycle_etco2_mmhg NUMERIC(5, 1),
        cycle_ccf_percent NUMERIC(5, 2),
        reversible_causes_addressed JSONB DEFAULT '[]'::jsonb,
        notes TEXT,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_code_cycle_code_id ON code_cycle_logs(code_id);
    `);

    // Create thoracic_drainage_tubes table (Phase 81: PNEUMO-DRAIN)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS thoracic_drainage_tubes (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        insertion_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        anatomical_side VARCHAR(16) NOT NULL,
        tube_size_fr INTEGER NOT NULL,
        indication VARCHAR(64) NOT NULL,
        initial_output_ml INTEGER NOT NULL,
        current_suction_cmh2o INTEGER DEFAULT -20,
        water_seal_trial_active BOOLEAN DEFAULT FALSE,
        active_status BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tube_patient ON thoracic_drainage_tubes(patient_id);
      CREATE INDEX IF NOT EXISTS idx_tube_status ON thoracic_drainage_tubes(active_status);
    `);

    // Create pleural_fluid_drainage_logs table (Phase 81: PNEUMO-DRAIN)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pleural_fluid_drainage_logs (
        id SERIAL PRIMARY KEY,
        tube_id INTEGER REFERENCES thoracic_drainage_tubes(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hourly_output_ml INTEGER NOT NULL,
        cumulative_24h_output_ml INTEGER NOT NULL,
        fluid_character VARCHAR(32) NOT NULL,
        air_leak_grade VARCHAR(32) NOT NULL,
        massive_hemothorax_alert BOOLEAN DEFAULT FALSE,
        emergent_thoracotomy_indicated BOOLEAN DEFAULT FALSE,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pleural_tube ON pleural_fluid_drainage_logs(tube_id);
      CREATE INDEX IF NOT EXISTS idx_pleural_patient ON pleural_fluid_drainage_logs(patient_id);
    `);

    // Create status_pulmo_encounters table (Phase 82: STATUS-PULMO)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS status_pulmo_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        severity VARCHAR(32) NOT NULL,
        pef_percent NUMERIC(5,2),
        silent_chest BOOLEAN DEFAULT FALSE,
        pulsus_paradoxus_mmhg NUMERIC(5,2),
        paco2_mmhg NUMERIC(5,2),
        ph NUMERIC(4,2),
        pao2_mmhg NUMERIC(5,2),
        fio2_percent NUMERIC(5,2),
        intubated BOOLEAN DEFAULT FALSE,
        dynamic_hyperinflation_risk VARCHAR(32),
        rescue_medications JSONB,
        clinical_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pulmo_patient ON status_pulmo_encounters(patient_id);
      CREATE INDEX IF NOT EXISTS idx_pulmo_severity ON status_pulmo_encounters(severity);
    `);

    // Create obstructive_vent_settings table (Phase 82: STATUS-PULMO)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS obstructive_vent_settings (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES status_pulmo_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        tidal_volume_ml NUMERIC(6,2) NOT NULL,
        respiratory_rate_bpm NUMERIC(4,1) NOT NULL,
        inspiratory_flow_lpm NUMERIC(5,1) NOT NULL,
        ie_ratio VARCHAR(16) NOT NULL,
        applied_peep NUMERIC(4,1) NOT NULL,
        auto_peep_cmh2o NUMERIC(4,1) NOT NULL,
        plateau_pressure_cmh2o NUMERIC(4,1) NOT NULL,
        peak_pressure_cmh2o NUMERIC(4,1) NOT NULL,
        dynamic_hyperinflation_alert BOOLEAN DEFAULT FALSE,
        ventilator_mode VARCHAR(32) DEFAULT 'VCV',
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vent_encounter ON obstructive_vent_settings(encounter_id);
      CREATE INDEX IF NOT EXISTS idx_vent_patient ON obstructive_vent_settings(patient_id);
    `);

    // Create aortic_syndrome_encounters table (Phase 83: AORTA-CODE)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS aortic_syndrome_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        stanford_type VARCHAR(16) NOT NULL,
        debakey_type VARCHAR(16) NOT NULL,
        aortic_diameter_mm NUMERIC(5,1) NOT NULL,
        intimal_tear_location VARCHAR(64) NOT NULL,
        cardiac_tamponade_present BOOLEAN DEFAULT FALSE,
        aortic_regurg_severity VARCHAR(32) DEFAULT 'NONE',
        coronary_involvement BOOLEAN DEFAULT FALSE,
        refractory_pain BOOLEAN DEFAULT FALSE,
        rapid_expansion BOOLEAN DEFAULT FALSE,
        malperfusion_syndromes JSONB,
        surgical_consult_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        tevar_indicated BOOLEAN DEFAULT FALSE,
        clinical_disposition VARCHAR(64) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_aorta_patient ON aortic_syndrome_encounters(patient_id);
      CREATE INDEX IF NOT EXISTS idx_aorta_type ON aortic_syndrome_encounters(stanford_type);
    `);

    // Create anti_impulse_telemetry_logs table (Phase 83: AORTA-CODE)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS anti_impulse_telemetry_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES aortic_syndrome_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        heart_rate_bpm INTEGER NOT NULL,
        systolic_bp_mmhg INTEGER NOT NULL,
        diastolic_bp_mmhg INTEGER NOT NULL,
        mean_arterial_pressure_mmhg INTEGER NOT NULL,
        dp_dt_controlled BOOLEAN DEFAULT FALSE,
        beta_blocker_active BOOLEAN DEFAULT FALSE,
        vasodilator_active BOOLEAN DEFAULT FALSE,
        reflex_tachycardia_risk BOOLEAN DEFAULT FALSE,
        active_medications JSONB,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_telemetry_encounter ON anti_impulse_telemetry_logs(encounter_id);
      CREATE INDEX IF NOT EXISTS idx_telemetry_patient ON anti_impulse_telemetry_logs(patient_id);
    `);

    // Create allograft_transplant_records table (Phase 84: GRAFT-PULSE)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS allograft_transplant_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        organ_type VARCHAR(32) NOT NULL,
        donor_age INTEGER,
        ischemic_time_minutes INTEGER NOT NULL,
        transplant_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        surgical_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_transplant_patient ON allograft_transplant_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_transplant_organ ON allograft_transplant_records(organ_type);
    `);

    // Create pgd_surveillance_logs table (Phase 84: GRAFT-PULSE)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pgd_surveillance_logs (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        timepoint VARCHAR(16) NOT NULL,
        pao2_fio2_ratio NUMERIC(6,1),
        radiographic_infiltrates BOOLEAN DEFAULT FALSE,
        lvef_percent NUMERIC(4,1),
        cvp_mmhg NUMERIC(4,1),
        pcwp_mmhg NUMERIC(4,1),
        cardiac_index NUMERIC(4,2),
        papi NUMERIC(4,2),
        vis_score NUMERIC(6,2),
        ecmo_active BOOLEAN DEFAULT FALSE,
        ecmo_type VARCHAR(16) DEFAULT 'NONE',
        pgd_grade VARCHAR(32) NOT NULL,
        inhaled_vasodilator VARCHAR(32) DEFAULT 'NONE',
        inhaled_vasodilator_dose VARCHAR(32),
        recommendations JSONB,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pgd_transplant ON pgd_surveillance_logs(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_pgd_patient ON pgd_surveillance_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_pgd_timepoint ON pgd_surveillance_logs(timepoint);
    `);

    // Create allograft_rejection_biopsies table (Phase 85: REJECT-GUARD)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS allograft_rejection_biopsies (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        biopsy_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organ_type VARCHAR(32) NOT NULL,
        acr_grade VARCHAR(16) NOT NULL,
        pamr_grade VARCHAR(16) NOT NULL,
        c4d_staining VARCHAR(16) NOT NULL,
        cd68_macrophages VARCHAR(16) NOT NULL,
        myocyte_damage_present BOOLEAN DEFAULT FALSE,
        allograft_dysfunction_present BOOLEAN DEFAULT FALSE,
        treatment_indicated BOOLEAN DEFAULT FALSE,
        pathology_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_biopsy_transplant ON allograft_rejection_biopsies(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_biopsy_patient ON allograft_rejection_biopsies(patient_id);
      CREATE INDEX IF NOT EXISTS idx_biopsy_acr ON allograft_rejection_biopsies(acr_grade);
    `);

    // Create dsa_luminex_surveillance table (Phase 85: REJECT-GUARD)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS dsa_luminex_surveillance (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        sample_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        hla_class VARCHAR(16) NOT NULL,
        specific_hla_loci JSONB NOT NULL,
        max_mfi INTEGER NOT NULL,
        c1q_complement_fixing BOOLEAN DEFAULT FALSE,
        dsa_status VARCHAR(32) NOT NULL,
        risk_stratification VARCHAR(32) NOT NULL,
        recommended_interventions JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_dsa_transplant ON dsa_luminex_surveillance(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_dsa_patient ON dsa_luminex_surveillance(patient_id);
      CREATE INDEX IF NOT EXISTS idx_dsa_status ON dsa_luminex_surveillance(dsa_status);
    `);

    // Create immuno_tdm_records table (Phase 86: IMMUNO-TDM)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS immuno_tdm_records (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        drug_name VARCHAR(32) NOT NULL,
        level_type VARCHAR(16) NOT NULL,
        measured_level NUMERIC(8,2) NOT NULL,
        target_range_low NUMERIC(8,2) NOT NULL,
        target_range_high NUMERIC(8,2) NOT NULL,
        post_op_months NUMERIC(4,1) NOT NULL,
        status VARCHAR(32) NOT NULL,
        dose_adjustment_pct INTEGER DEFAULT 0,
        dose_recommendation TEXT,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tdm_transplant ON immuno_tdm_records(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_tdm_patient ON immuno_tdm_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_tdm_drug ON immuno_tdm_records(drug_name);
    `);

    // Create cni_nephrotoxicity_logs table (Phase 86: IMMUNO-TDM)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS cni_nephrotoxicity_logs (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        baseline_creatinine NUMERIC(5,2) NOT NULL,
        current_creatinine NUMERIC(5,2) NOT NULL,
        tacrolimus_trough NUMERIC(5,2) NOT NULL,
        interacting_drugs JSONB,
        cni_toxicity_probability VARCHAR(16) NOT NULL,
        rejection_probability VARCHAR(16) NOT NULL,
        diagnostic_differentiation TEXT,
        action_plan JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cni_transplant ON cni_nephrotoxicity_logs(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_cni_patient ON cni_nephrotoxicity_logs(patient_id);
    `);

    // Create opportunistic_prophylaxis_plans table (Phase 87: PROPHYLAX-RX)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS opportunistic_prophylaxis_plans (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        cmv_d_r_status VARCHAR(16) NOT NULL,
        cmv_risk_level VARCHAR(16) NOT NULL,
        valganciclovir_dosing TEXT NOT NULL,
        pcp_regimen TEXT NOT NULL,
        fungal_regimen TEXT,
        ebv_ptld_risk VARCHAR(16) NOT NULL,
        surveillance_schedule JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE opportunistic_prophylaxis_plans ALTER COLUMN valganciclovir_dosing TYPE TEXT;
      ALTER TABLE opportunistic_prophylaxis_plans ALTER COLUMN pcp_regimen TYPE TEXT;
      ALTER TABLE opportunistic_prophylaxis_plans ALTER COLUMN fungal_regimen TYPE TEXT;
      CREATE INDEX IF NOT EXISTS idx_prophylaxis_transplant ON opportunistic_prophylaxis_plans(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_prophylaxis_patient ON opportunistic_prophylaxis_plans(patient_id);
    `);

    // Create viral_load_surveillance_logs table (Phase 87: PROPHYLAX-RX)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS viral_load_surveillance_logs (
        id SERIAL PRIMARY KEY,
        transplant_id INTEGER REFERENCES allograft_transplant_records(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        virus_type VARCHAR(16) NOT NULL,
        assay_type VARCHAR(32) NOT NULL,
        copies_per_ml NUMERIC(12,2) NOT NULL,
        log10_value NUMERIC(4,2),
        interpretation VARCHAR(32) NOT NULL,
        clinical_action TEXT,
        tested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_viral_transplant ON viral_load_surveillance_logs(transplant_id);
      CREATE INDEX IF NOT EXISTS idx_viral_patient ON viral_load_surveillance_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_viral_virus ON viral_load_surveillance_logs(virus_type);
    `);

    // Create neonatal_vent_records table (Phase 88: NEO-VENT)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS neonatal_vent_records (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gestational_age_weeks NUMERIC(4,1) NOT NULL,
        birth_weight_grams NUMERIC(6,1) NOT NULL,
        current_weight_grams NUMERIC(6,1) NOT NULL,
        postnatal_age_days INTEGER NOT NULL,
        diagnosis VARCHAR(64) NOT NULL,
        vent_mode VARCHAR(32) NOT NULL,
        current_settings JSONB NOT NULL,
        blood_gas JSONB NOT NULL,
        oxygenation_index NUMERIC(5,2),
        ventilatory_adjustments JSONB NOT NULL,
        clinical_recommendations TEXT,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_neovent_patient ON neonatal_vent_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_neovent_mode ON neonatal_vent_records(vent_mode);
    `);

    // Create surfactant_administration_logs table (Phase 88: NEO-VENT)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS surfactant_administration_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        dose_number INTEGER NOT NULL,
        surfactant_type VARCHAR(32) NOT NULL,
        dose_mg_per_kg NUMERIC(6,1) NOT NULL,
        total_dose_ml NUMERIC(5,2) NOT NULL,
        delivery_technique VARCHAR(32) NOT NULL,
        pre_fio2 NUMERIC(5,2) NOT NULL,
        post_fio2 NUMERIC(5,2),
        complications JSONB DEFAULT '[]'::jsonb,
        administered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_surfactant_patient ON surfactant_administration_logs(patient_id);
    `);

    // Create congenital_heart_evaluations table (Phase 89: CONGENITAL-HEART)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS congenital_heart_evaluations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lesion_category VARCHAR(32) NOT NULL,
        suspected_lesions JSONB NOT NULL,
        hyperoxia_test JSONB NOT NULL,
        pge1_indicated BOOLEAN NOT NULL,
        pge1_dosing TEXT,
        oxygenation_target_strategy TEXT,
        rashkind_indicated BOOLEAN DEFAULT FALSE,
        clinical_actions JSONB NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cchd_patient ON congenital_heart_evaluations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_cchd_category ON congenital_heart_evaluations(lesion_category);
    `);

    // Create pge1_infusion_monitoring_logs table (Phase 89: CONGENITAL-HEART)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pge1_infusion_monitoring_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        infusion_rate_mcg_kg_min NUMERIC(5,3) NOT NULL,
        apnea_observed BOOLEAN NOT NULL,
        temperature_celsius NUMERIC(4,1),
        blood_pressure_systolic INTEGER,
        blood_pressure_diastolic INTEGER,
        pre_ductal_spo2 INTEGER,
        post_ductal_spo2 INTEGER,
        airway_status TEXT,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE pge1_infusion_monitoring_logs ALTER COLUMN airway_status TYPE TEXT;
      CREATE INDEX IF NOT EXISTS idx_pge1_patient ON pge1_infusion_monitoring_logs(patient_id);
    `);

    // Create pphn_evaluations table (Phase 90: PPHN-RESIDUAL)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS pphn_evaluations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gestational_age_weeks NUMERIC(4,1) NOT NULL,
        birth_weight_grams NUMERIC(6,1) NOT NULL,
        etiology VARCHAR(64) NOT NULL,
        pasp_mmhg NUMERIC(5,1) NOT NULL,
        systemic_sbp_mmhg INTEGER NOT NULL,
        pasp_sbp_ratio NUMERIC(4,2) NOT NULL,
        pphn_severity VARCHAR(32) NOT NULL,
        shunting_pattern TEXT NOT NULL,
        oxygenation_index NUMERIC(5,2) NOT NULL,
        ino_indicated BOOLEAN NOT NULL,
        ino_dose_ppm INTEGER,
        adjunctive_therapies JSONB NOT NULL,
        ecmo_criteria_met BOOLEAN NOT NULL,
        clinical_management_plan JSONB NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE pphn_evaluations ALTER COLUMN shunting_pattern TYPE TEXT;
      CREATE INDEX IF NOT EXISTS idx_pphn_patient ON pphn_evaluations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_pphn_severity ON pphn_evaluations(pphn_severity);
    `);

    // Create ino_monitoring_logs table (Phase 90: PPHN-RESIDUAL)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS ino_monitoring_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ino_dose_ppm INTEGER NOT NULL,
        fio2 NUMERIC(5,2) NOT NULL,
        pao2_mmhg NUMERIC(5,1) NOT NULL,
        oxygenation_index NUMERIC(5,2) NOT NULL,
        methemoglobin_percent NUMERIC(4,2) NOT NULL,
        nitrogen_dioxide_ppm NUMERIC(4,2),
        responder_status VARCHAR(32) NOT NULL,
        weaning_action TEXT,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ino_patient ON ino_monitoring_logs(patient_id);
    `);

    // Create neonatal_surgical_evaluations table (Phase 91: SURG-NEO)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS neonatal_surgical_evaluations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        surgical_emergency_type VARCHAR(64) NOT NULL,
        gestational_age_weeks NUMERIC(4,1) NOT NULL,
        current_weight_grams NUMERIC(6,1) NOT NULL,
        clinical_presentation JSONB NOT NULL,
        radiographic_findings JSONB NOT NULL,
        bell_stage VARCHAR(32),
        airway_vent_strategy TEXT NOT NULL,
        decompression_regimen TEXT NOT NULL,
        surgical_urgency VARCHAR(64) NOT NULL,
        contraindicated_interventions JSONB NOT NULL,
        clinical_action_plan JSONB NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_surg_patient ON neonatal_surgical_evaluations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_surg_type ON neonatal_surgical_evaluations(surgical_emergency_type);
    `);

    // Create surgical_decompression_logs table (Phase 91: SURG-NEO)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS surgical_decompression_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        emergency_type VARCHAR(64) NOT NULL,
        replogle_size_fr INTEGER NOT NULL,
        suction_pressure_mmhg INTEGER NOT NULL,
        aspirate_volume_ml NUMERIC(5,1) NOT NULL,
        aspirate_character VARCHAR(64) NOT NULL,
        abdominal_exam TEXT NOT NULL,
        decompression_effective BOOLEAN NOT NULL,
        directives TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_decomp_patient ON surgical_decompression_logs(patient_id);
    `);

    // Create icp_crisis_encounters table (Phase 92: ICP-CRISIS)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS icp_crisis_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gcs_score INTEGER NOT NULL,
        icp_mmhg NUMERIC(4,1) NOT NULL,
        map_mmhg NUMERIC(4,1) NOT NULL,
        cpp_mmhg NUMERIC(4,1) NOT NULL,
        pbto2_mmhg NUMERIC(4,1),
        sjvo2_percent NUMERIC(4,1),
        npi_left NUMERIC(3,1),
        npi_right NUMERIC(3,1),
        pupil_reactivity TEXT NOT NULL,
        herniation_syndrome TEXT NOT NULL,
        tier_level VARCHAR(32) NOT NULL,
        osmotherapy_regimen TEXT NOT NULL,
        target_parameters JSONB NOT NULL,
        clinical_actions JSONB NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE icp_crisis_encounters ALTER COLUMN pupil_reactivity TYPE TEXT;
      ALTER TABLE icp_crisis_encounters ALTER COLUMN herniation_syndrome TYPE TEXT;
      CREATE INDEX IF NOT EXISTS idx_icp_patient ON icp_crisis_encounters(patient_id);
      CREATE INDEX IF NOT EXISTS idx_icp_tier ON icp_crisis_encounters(tier_level);
    `);

    // Create osmotherapy_administration_logs table (Phase 92: ICP-CRISIS)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS osmotherapy_administration_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        agent VARCHAR(64) NOT NULL,
        dose_volume_ml NUMERIC(5,1) NOT NULL,
        serum_sodium_meq_l NUMERIC(4,1) NOT NULL,
        serum_osmolality_mosm_kg NUMERIC(5,1) NOT NULL,
        osmolar_gap NUMERIC(4,1),
        pre_icp NUMERIC(4,1) NOT NULL,
        post_icp NUMERIC(4,1),
        directives TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_osmo_patient ON osmotherapy_administration_logs(patient_id);
    `);

    // Create subarachnoid_encounters table (Phase 93: SUBARACH-NAV)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS subarachnoid_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hunt_hess_grade INTEGER NOT NULL,
        modified_fisher_grade INTEGER NOT NULL,
        wfns_grade INTEGER NOT NULL,
        aneurysm_secured BOOLEAN NOT NULL,
        aneurysm_treatment_type VARCHAR(64),
        post_bleed_day INTEGER NOT NULL,
        blood_pressure_target TEXT NOT NULL,
        nimodipine_regimen TEXT NOT NULL,
        dci_risk_category VARCHAR(32) NOT NULL,
        clinical_action_plan JSONB NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sah_patient ON subarachnoid_encounters(patient_id);
    `);

    // Create tcd_vasospasm_surveillance_logs table (Phase 93: SUBARACH-NAV)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS tcd_vasospasm_surveillance_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        post_bleed_day INTEGER NOT NULL,
        mca_mfv_left NUMERIC(5,1) NOT NULL,
        mca_mfv_right NUMERIC(5,1) NOT NULL,
        ica_extracranial_mfv NUMERIC(5,1) NOT NULL,
        lindegaard_ratio NUMERIC(4,2) NOT NULL,
        vasospasm_severity VARCHAR(64) NOT NULL,
        endovascular_rescue_indicated BOOLEAN NOT NULL,
        induced_hypertension_target TEXT NOT NULL,
        directives TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tcd_patient ON tcd_vasospasm_surveillance_logs(patient_id);
    `);

    // Create status_epilepticus_encounters table (Phase 94: STATUS-EPILEPTICUS)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS status_epilepticus_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        seizure_duration_mins NUMERIC(6,1) NOT NULL,
        seizure_type VARCHAR(64) NOT NULL,
        stage VARCHAR(32) NOT NULL,
        iv_access BOOLEAN NOT NULL DEFAULT true,
        weight_kg NUMERIC(5,1) NOT NULL,
        first_line_benzo_given VARCHAR(64),
        first_line_response VARCHAR(32),
        second_line_asm_given VARCHAR(64),
        second_line_response VARCHAR(32),
        intubated BOOLEAN NOT NULL DEFAULT false,
        active_civa_infusion VARCHAR(64),
        salzburg_ncse_met BOOLEAN NOT NULL DEFAULT false,
        autoimmune_norse_suspected BOOLEAN NOT NULL DEFAULT false,
        pris_risk_flag BOOLEAN NOT NULL DEFAULT false,
        protocol_directives JSONB NOT NULL DEFAULT '[]'::jsonb,
        recommended_action TEXT NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_se_patient ON status_epilepticus_encounters(patient_id);
    `);

    // Create continuous_eeg_titration_logs table (Phase 94: STATUS-EPILEPTICUS)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS continuous_eeg_titration_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES status_epilepticus_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        eeg_pattern VARCHAR(64) NOT NULL,
        burst_suppression_ratio_pct NUMERIC(5,1),
        bursts_per_minute NUMERIC(4,1),
        interburst_interval_sec NUMERIC(5,1),
        target_achieved BOOLEAN NOT NULL DEFAULT false,
        civa_drug VARCHAR(64) NOT NULL,
        civa_rate_unit VARCHAR(32) NOT NULL,
        civa_rate NUMERIC(8,2) NOT NULL,
        titration_directive TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ceeg_patient ON continuous_eeg_titration_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_ceeg_encounter ON continuous_eeg_titration_logs(encounter_id);
    `);

    // Create spinal_cord_injury_encounters table (Phase 95: SPINAL-CORD)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS spinal_cord_injury_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        neurological_level_of_injury VARCHAR(32) NOT NULL,
        injury_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        hours_since_injury NUMERIC(6,1) NOT NULL,
        asia_grade VARCHAR(8) NOT NULL,
        motor_score_total INTEGER NOT NULL,
        sensory_score_total INTEGER NOT NULL,
        sacral_sparing_sensory BOOLEAN DEFAULT FALSE,
        sacral_sparing_motor BOOLEAN DEFAULT FALSE,
        bulbocavernosus_reflex_present BOOLEAN DEFAULT FALSE,
        spinal_shock_active BOOLEAN DEFAULT TRUE,
        neurogenic_shock_active BOOLEAN DEFAULT FALSE,
        lesion_above_t6 BOOLEAN DEFAULT FALSE,
        surgical_candidate BOOLEAN DEFAULT TRUE,
        decompression_window_status VARCHAR(64) NOT NULL,
        recommended_vasopressor VARCHAR(64) NOT NULL,
        target_map_min INTEGER DEFAULT 85,
        target_map_max INTEGER DEFAULT 90,
        directives JSONB DEFAULT '[]'::jsonb,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sci_enc_patient ON spinal_cord_injury_encounters(patient_id);

      CREATE TABLE IF NOT EXISTS map_augmentation_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES spinal_cord_injury_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        post_injury_hour NUMERIC(5,1) NOT NULL,
        systolic_bp NUMERIC(5,1) NOT NULL,
        diastolic_bp NUMERIC(5,1) NOT NULL,
        map_mmhg NUMERIC(5,1) NOT NULL,
        heart_rate INTEGER NOT NULL,
        target_met BOOLEAN DEFAULT FALSE,
        active_vasopressor VARCHAR(64),
        vasopressor_dose_mcg_min NUMERIC(6,2),
        vasopressor_action VARCHAR(32) NOT NULL,
        ischemia_risk_alert BOOLEAN DEFAULT FALSE,
        action_plan TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_map_log_patient ON map_augmentation_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_map_log_encounter ON map_augmentation_logs(encounter_id);
    `);

    // Create maternal_code_encounters table (Phase 96: MATERNAL-CODE)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS maternal_code_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gestational_age_weeks NUMERIC(4,1) NOT NULL,
        fundal_height_cm INTEGER,
        arrest_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        arrest_rhythm VARCHAR(32) NOT NULL,
        etiology_suspected VARCHAR(64) NOT NULL,
        lud_active BOOLEAN NOT NULL DEFAULT TRUE,
        chest_compressions_quality VARCHAR(32) DEFAULT 'OPTIMAL',
        pmcs_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        minutes_since_arrest NUMERIC(4,1) NOT NULL,
        hysterotomy_initiated BOOLEAN NOT NULL DEFAULT FALSE,
        hysterotomy_delivery_minute NUMERIC(4,1),
        aok_protocol_administered BOOLEAN NOT NULL DEFAULT FALSE,
        dic_coagulopathy_present BOOLEAN NOT NULL DEFAULT FALSE,
        fibrinogen_level_mg_dl NUMERIC(5,1),
        rosc_achieved BOOLEAN NOT NULL DEFAULT FALSE,
        protocol_directives JSONB DEFAULT '[]'::jsonb,
        action_summary TEXT NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_maternal_patient ON maternal_code_encounters(patient_id);

      CREATE TABLE IF NOT EXISTS maternal_resuscitation_interventions_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES maternal_code_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        elapsed_minutes NUMERIC(4,1) NOT NULL,
        intervention_type VARCHAR(64) NOT NULL,
        agent_or_action VARCHAR(64) NOT NULL,
        dosage_or_details TEXT NOT NULL,
        hemodynamic_response VARCHAR(64) NOT NULL,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mat_interv_patient ON maternal_resuscitation_interventions_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_mat_interv_enc ON maternal_resuscitation_interventions_logs(encounter_id);
    `);

    // Create preeclampsia_encounters table (Phase 97: PREECLAMPSIA-SHIELD)
    await migrationPool.query(`
      CREATE TABLE IF NOT EXISTS preeclampsia_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gestational_age_weeks NUMERIC(4,1) NOT NULL,
        systolic_bp NUMERIC(5,1) NOT NULL,
        diastolic_bp NUMERIC(5,1) NOT NULL,
        severe_hypertension BOOLEAN NOT NULL DEFAULT FALSE,
        neurological_symptoms JSONB DEFAULT '[]'::jsonb,
        pulmonary_edema BOOLEAN DEFAULT FALSE,
        platelet_count INTEGER NOT NULL,
        serum_creatinine NUMERIC(4,2) NOT NULL,
        ast_u_l NUMERIC(6,1) NOT NULL,
        alt_u_l NUMERIC(6,1) NOT NULL,
        ldh_u_l NUMERIC(6,1) NOT NULL,
        total_bilirubin_mg_dl NUMERIC(4,2) NOT NULL,
        preeclampsia_severity VARCHAR(64) NOT NULL,
        hellp_class VARCHAR(32) NOT NULL,
        swansea_aflp_score INTEGER NOT NULL DEFAULT 0,
        aflp_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        emergency_antihypertensive_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        recommended_antihypertensive VARCHAR(64) NOT NULL,
        mgso4_regimen TEXT NOT NULL,
        delivery_timing_guidance TEXT NOT NULL,
        protocol_directives JSONB DEFAULT '[]'::jsonb,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_preecl_patient ON preeclampsia_encounters(patient_id);

      CREATE TABLE IF NOT EXISTS magnesium_surveillance_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES preeclampsia_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hours_on_mgso4 NUMERIC(5,1) NOT NULL,
        current_infusion_rate_g_h NUMERIC(4,1) NOT NULL,
        serum_magnesium_mg_dl NUMERIC(4,2),
        patellar_reflex_intact BOOLEAN NOT NULL DEFAULT TRUE,
        respiratory_rate INTEGER NOT NULL,
        hourly_urine_output_ml NUMERIC(6,1) NOT NULL,
        toxicity_flag VARCHAR(32) NOT NULL,
        titration_action VARCHAR(32) NOT NULL,
        clinical_directive TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mg_log_patient ON magnesium_surveillance_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_mg_log_encounter ON magnesium_surveillance_logs(encounter_id);

      -- Create obstetric_hemorrhage_encounters table (Phase 98: OB-HEMORRHAGE)
      CREATE TABLE IF NOT EXISTS obstetric_hemorrhage_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        delivery_mode VARCHAR(32) NOT NULL,
        qbl_ml NUMERIC(7,1) NOT NULL,
        vital_shock_index NUMERIC(4,2) NOT NULL,
        heart_rate INTEGER NOT NULL,
        systolic_bp NUMERIC(5,1) NOT NULL,
        diastolic_bp NUMERIC(5,1) NOT NULL,
        pph_stage VARCHAR(32) NOT NULL,
        etiology_category VARCHAR(64) NOT NULL,
        uterine_atony_present BOOLEAN NOT NULL DEFAULT TRUE,
        placenta_accreta_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        active_hemorrhage BOOLEAN NOT NULL DEFAULT TRUE,
        txa_administered BOOLEAN NOT NULL DEFAULT FALSE,
        bakri_balloon_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        mtp_activated BOOLEAN NOT NULL DEFAULT FALSE,
        recommended_uterotonic VARCHAR(64) NOT NULL,
        uterotonic_roadmap JSONB DEFAULT '[]'::jsonb,
        surgical_escalation_plan TEXT NOT NULL,
        protocol_directives JSONB DEFAULT '[]'::jsonb,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_obh_patient ON obstetric_hemorrhage_encounters(patient_id);

      CREATE TABLE IF NOT EXISTS uterotonic_administration_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES obstetric_hemorrhage_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        agent_administered VARCHAR(64) NOT NULL,
        route_and_dosage VARCHAR(128) NOT NULL,
        cumulative_dose VARCHAR(64) NOT NULL,
        response_observed VARCHAR(64) NOT NULL,
        next_step_action TEXT NOT NULL,
        administered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ut_log_patient ON uterotonic_administration_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_ut_log_encounter ON uterotonic_administration_logs(encounter_id);

      -- Create burn_resuscitation_encounters table (Phase 99: BURN-RESUS)
      CREATE TABLE IF NOT EXISTS burn_resuscitation_encounters (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        weight_kg NUMERIC(5,2) NOT NULL,
        tbsa_percentage NUMERIC(4,1) NOT NULL,
        burn_depth_classification VARCHAR(64) NOT NULL,
        mechanism_type VARCHAR(64) NOT NULL,
        hours_since_injury NUMERIC(4,1) NOT NULL,
        parkland_total_24h_ml NUMERIC(8,1) NOT NULL,
        first_8h_rate_ml_h NUMERIC(7,1) NOT NULL,
        next_16h_rate_ml_h NUMERIC(7,1) NOT NULL,
        target_urine_output_ml_kg_h NUMERIC(4,2) NOT NULL,
        inhalation_injury_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        carboxyhemoglobin_pct NUMERIC(4,1),
        cyanide_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        escharotomy_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        protocol_directives JSONB DEFAULT '[]'::jsonb,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_burn_patient ON burn_resuscitation_encounters(patient_id);

      CREATE TABLE IF NOT EXISTS hourly_parkland_titration_logs (
        id SERIAL PRIMARY KEY,
        encounter_id INTEGER REFERENCES burn_resuscitation_encounters(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hour_post_burn NUMERIC(4,1) NOT NULL,
        current_lr_rate_ml_h NUMERIC(6,1) NOT NULL,
        urine_output_ml NUMERIC(6,1) NOT NULL,
        urine_output_ml_kg_h NUMERIC(4,2) NOT NULL,
        bladder_pressure_mmhg NUMERIC(4,1),
        cumulative_fluid_ml NUMERIC(8,1) NOT NULL,
        fluid_creep_flag VARCHAR(32) NOT NULL,
        titration_action VARCHAR(32) NOT NULL,
        new_lr_rate_ml_h NUMERIC(6,1) NOT NULL,
        clinical_directive TEXT NOT NULL,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_burn_log_patient ON hourly_parkland_titration_logs(patient_id);
      CREATE INDEX IF NOT EXISTS idx_burn_log_encounter ON hourly_parkland_titration_logs(encounter_id);

      -- Create century_orchestrator_sessions table (Phase 100: CENTURY-ORCHESTRATOR)
      CREATE TABLE IF NOT EXISTS century_orchestrator_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        century_score INTEGER NOT NULL,
        primary_instability_domain VARCHAR(64) NOT NULL,
        organ_system_scores JSONB NOT NULL,
        active_conflicts_detected JSONB DEFAULT '[]'::jsonb,
        arbitrated_orders JSONB DEFAULT '[]'::jsonb,
        dispatched_teams JSONB DEFAULT '[]'::jsonb,
        executive_summary TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_century_patient ON century_orchestrator_sessions(patient_id);

      CREATE TABLE IF NOT EXISTS cross_phase_clinical_alerts (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES century_orchestrator_sessions(id) ON DELETE CASCADE,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        alert_title VARCHAR(128) NOT NULL,
        contradicting_phases VARCHAR(128) NOT NULL,
        clinical_hazard TEXT NOT NULL,
        arbitration_mandate TEXT NOT NULL,
        resolution_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cross_alert_patient ON cross_phase_clinical_alerts(patient_id);
      CREATE INDEX IF NOT EXISTS idx_cross_alert_session ON cross_phase_clinical_alerts(session_id);

      -- Create ICU Simulator Tables (Pillar 1: Multi-Patient Telemetry Engine)
      CREATE TABLE IF NOT EXISTS icu_simulation_wards (
        id SERIAL PRIMARY KEY,
        ward_name VARCHAR(64) NOT NULL,
        total_beds INTEGER NOT NULL DEFAULT 12,
        is_running BOOLEAN NOT NULL DEFAULT FALSE,
        speed_multiplier NUMERIC(3,1) NOT NULL DEFAULT 1.0,
        active_preset VARCHAR(64) NOT NULL DEFAULT 'GRAND_CENTURY_SPECTRUM',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS icu_simulated_beds (
        id SERIAL PRIMARY KEY,
        ward_id INTEGER REFERENCES icu_simulation_wards(id) ON DELETE CASCADE,
        bed_number INTEGER NOT NULL,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        patient_name VARCHAR(128) NOT NULL,
        age INTEGER NOT NULL,
        sex VARCHAR(16) NOT NULL,
        clinical_profile_id VARCHAR(64) NOT NULL,
        primary_diagnosis TEXT NOT NULL,
        current_state JSONB NOT NULL,
        century_score INTEGER NOT NULL DEFAULT 0,
        century_tier VARCHAR(32) NOT NULL DEFAULT 'STABLE_OBSERVATION',
        active_conflicts JSONB DEFAULT '[]'::jsonb,
        dispatched_teams JSONB DEFAULT '[]'::jsonb,
        is_crashing BOOLEAN NOT NULL DEFAULT FALSE,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT uq_ward_bed UNIQUE(ward_id, bed_number)
      );
      CREATE INDEX IF NOT EXISTS idx_sim_bed_ward ON icu_simulated_beds(ward_id);
      CREATE INDEX IF NOT EXISTS idx_sim_bed_num ON icu_simulated_beds(bed_number);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_sim_bed_ward_num ON icu_simulated_beds(ward_id, bed_number);
      DO $$ BEGIN
        ALTER TABLE icu_simulated_beds ADD CONSTRAINT uq_ward_bed UNIQUE(ward_id, bed_number);
      EXCEPTION
        WHEN others THEN NULL;
      END $$;

      CREATE TABLE IF NOT EXISTS icu_simulation_events_log (
        id SERIAL PRIMARY KEY,
        ward_id INTEGER REFERENCES icu_simulation_wards(id) ON DELETE CASCADE,
        bed_number INTEGER NOT NULL,
        event_type VARCHAR(64) NOT NULL,
        description TEXT NOT NULL,
        prior_state JSONB,
        new_state JSONB,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sim_event_ward ON icu_simulation_events_log(ward_id);

      CREATE TABLE IF NOT EXISTS ambient_code_resus_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        bed_number INTEGER NOT NULL,
        code_type VARCHAR(64) NOT NULL DEFAULT 'CARDIAC_ARREST_ACLS',
        code_leader VARCHAR(128) NOT NULL,
        code_recorder VARCHAR(128) NOT NULL,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        total_epinephrine_mg NUMERIC(6, 2) NOT NULL DEFAULT 0.0,
        total_defibrillations INTEGER NOT NULL DEFAULT 0,
        rosc_achieved BOOLEAN NOT NULL DEFAULT FALSE,
        pmcs_performed BOOLEAN NOT NULL DEFAULT FALSE,
        mtp_units_prbc INTEGER NOT NULL DEFAULT 0,
        mtp_units_ffp INTEGER NOT NULL DEFAULT 0,
        mtp_units_platelets INTEGER NOT NULL DEFAULT 0,
        debrief_summary TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_ambient_resus_pat ON ambient_code_resus_sessions(patient_id);
      CREATE INDEX IF NOT EXISTS idx_ambient_resus_act ON ambient_code_resus_sessions(is_active);

      CREATE TABLE IF NOT EXISTS ambient_code_resus_events (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES ambient_code_resus_sessions(id) ON DELETE CASCADE,
        elapsed_seconds INTEGER NOT NULL,
        event_type VARCHAR(64) NOT NULL,
        utterance_text TEXT NOT NULL,
        structured_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        speaker_role VARCHAR(64) NOT NULL DEFAULT 'CODE_TEAM',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ambient_event_sess ON ambient_code_resus_events(session_id);
      CREATE INDEX IF NOT EXISTS idx_ambient_event_type ON ambient_code_resus_events(event_type);

      -- Phase 101: MASS-CASUALTY-TRIAGE
      CREATE TABLE IF NOT EXISTS mci_triage_events (
        id SERIAL PRIMARY KEY,
        incident_id VARCHAR(64) NOT NULL,
        casualty_number INTEGER NOT NULL,
        triage_category VARCHAR(16) NOT NULL,
        triage_system VARCHAR(32) NOT NULL DEFAULT 'SALT',
        age_group VARCHAR(16) NOT NULL DEFAULT 'ADULT',
        can_walk BOOLEAN NOT NULL DEFAULT FALSE,
        spontaneous_breathing BOOLEAN NOT NULL DEFAULT TRUE,
        respiratory_rate INTEGER,
        radial_pulse_present BOOLEAN NOT NULL DEFAULT TRUE,
        obeys_commands BOOLEAN NOT NULL DEFAULT TRUE,
        life_saving_interventions_applied JSONB DEFAULT '[]'::jsonb,
        assigned_destination VARCHAR(128),
        triaged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mci_inc ON mci_triage_events(incident_id);
      CREATE INDEX IF NOT EXISTS idx_mci_cat ON mci_triage_events(triage_category);

      -- Phase 102: FLIGHT-CRIT
      CREATE TABLE IF NOT EXISTS flight_crit_missions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        aircraft_type VARCHAR(32) NOT NULL DEFAULT 'ROTARY_WING',
        cruising_altitude_ft INTEGER NOT NULL DEFAULT 4000,
        cabin_altitude_ft INTEGER NOT NULL DEFAULT 4000,
        pao2_sea_level_mmhg NUMERIC(6, 2) NOT NULL,
        predicted_pao2_altitude_mmhg NUMERIC(6, 2) NOT NULL,
        gas_expansion_ratio NUMERIC(5, 2) NOT NULL DEFAULT 1.0,
        pneumothorax_present BOOLEAN NOT NULL DEFAULT FALSE,
        chest_tube_open_to_air BOOLEAN NOT NULL DEFAULT FALSE,
        ett_cuff_water_filled BOOLEAN NOT NULL DEFAULT FALSE,
        acceleration_g_vector VARCHAR(16) NOT NULL DEFAULT '+Gz',
        predicted_cpp_mmhg NUMERIC(6, 2) NOT NULL,
        flight_recommendations JSONB DEFAULT '[]'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_flight_pat ON flight_crit_missions(patient_id);

      -- Phase 103: DIVING-HYPERBARIC
      CREATE TABLE IF NOT EXISTS hyperbaric_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        diagnosis VARCHAR(64) NOT NULL,
        dive_depth_msw NUMERIC(6, 2) NOT NULL,
        bottom_time_min INTEGER NOT NULL,
        time_to_symptom_onset_min INTEGER NOT NULL,
        recommended_table VARCHAR(32) NOT NULL,
        total_chamber_duration_min INTEGER NOT NULL,
        maximum_chamber_ata NUMERIC(4, 2) NOT NULL DEFAULT 2.8,
        oxygen_breathing_periods INTEGER NOT NULL DEFAULT 3,
        surface_washout_o2_hours NUMERIC(4, 1) NOT NULL DEFAULT 0.0,
        flying_ban_hours INTEGER NOT NULL DEFAULT 72,
        treatment_protocol JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hbot_pat ON hyperbaric_sessions(patient_id);

      -- Phase 104: TACTICAL-PROLONGED-FIELD-CARE
      CREATE TABLE IF NOT EXISTS prolonged_field_care_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        field_hour INTEGER NOT NULL DEFAULT 0,
        total_pfc_hours_planned INTEGER NOT NULL DEFAULT 72,
        wbb_donor_roster JSONB DEFAULT '[]'::jsonb,
        whole_blood_units_transfused INTEGER NOT NULL DEFAULT 0,
        urine_output_ml_kg_h NUMERIC(5, 2) NOT NULL,
        fluid_resus_type VARCHAR(64) NOT NULL DEFAULT 'FRESH_WHOLE_BLOOD',
        hypothermia_active_warming BOOLEAN NOT NULL DEFAULT TRUE,
        core_temp_celsius NUMERIC(4, 1) NOT NULL DEFAULT 36.5,
        antibiotic_prophylaxis VARCHAR(128) NOT NULL DEFAULT 'Ertapenem 1g IV q24h',
        telemedicine_evac_status VARCHAR(64) NOT NULL DEFAULT 'DELAYED_INCLEMENT_WEATHER',
        clinical_actions JSONB DEFAULT '[]'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pfc_pat ON prolonged_field_care_logs(patient_id);

      -- Phase 105: CYBER-GRID-BLACKOUT
      CREATE TABLE IF NOT EXISTS blackout_mesh_nodes (
        id SERIAL PRIMARY KEY,
        node_id VARCHAR(64) NOT NULL UNIQUE,
        facility_zone VARCHAR(64) NOT NULL,
        is_grid_power_available BOOLEAN NOT NULL DEFAULT FALSE,
        generator_diesel_fuel_hours NUMERIC(6, 1) NOT NULL DEFAULT 48.0,
        ups_battery_minutes_remaining INTEGER NOT NULL DEFAULT 120,
        mechanical_ventilators_on_pneumatic INTEGER NOT NULL DEFAULT 0,
        gravity_iv_titration_active BOOLEAN NOT NULL DEFAULT TRUE,
        offline_peer_count INTEGER NOT NULL DEFAULT 4,
        last_mesh_sync_hash VARCHAR(128) NOT NULL,
        system_alert_level VARCHAR(32) NOT NULL DEFAULT 'RED_BLACKOUT_OPERATIONAL',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mesh_node ON blackout_mesh_nodes(node_id);

      -- =========================================================================
      -- SUITE 7: SPACEFLIGHT, PLANETARY & DEEP-SPACE MEDICINE (PHASES 106–110)
      -- =========================================================================

      -- Phase 106: SPACE-SANS
      CREATE TABLE IF NOT EXISTS space_sans_evaluations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        mission_day INTEGER NOT NULL DEFAULT 90,
        onsd_mm NUMERIC(4, 2) NOT NULL,
        choroidal_folds BOOLEAN NOT NULL DEFAULT FALSE,
        hyperopic_shift_diopters NUMERIC(4, 2) NOT NULL DEFAULT 0.0,
        cotton_wool_spots BOOLEAN NOT NULL DEFAULT FALSE,
        ijv_flow_pattern VARCHAR(64) NOT NULL DEFAULT 'NORMAL_ANTEROGRADE',
        sans_grade VARCHAR(32) NOT NULL DEFAULT 'GRADE_0',
        lbnp_target_mmhg NUMERIC(5, 1) NOT NULL DEFAULT -30.0,
        lbnp_duration_minutes INTEGER NOT NULL DEFAULT 90,
        countermeasure_plan JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sans_pat ON space_sans_evaluations(patient_id);

      -- Phase 107: SOLAR-RAD
      CREATE TABLE IF NOT EXISTS solar_radiation_logs (
        id SERIAL PRIMARY KEY,
        mission_phase VARCHAR(64) NOT NULL DEFAULT 'TRANSIT_MARS',
        spe_proton_flux_pfu NUMERIC(10, 2) NOT NULL DEFAULT 10.0,
        gcr_dose_rate_msv_day NUMERIC(6, 3) NOT NULL DEFAULT 1.5,
        cumulative_dose_msv NUMERIC(8, 2) NOT NULL DEFAULT 120.0,
        eva_active BOOLEAN NOT NULL DEFAULT FALSE,
        storm_tier VARCHAR(32) NOT NULL DEFAULT 'GREEN_NORMAL',
        shelter_in_place_required BOOLEAN NOT NULL DEFAULT FALSE,
        ars_syndrome_stage VARCHAR(64) NOT NULL DEFAULT 'NONE',
        filgrastim_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        radioprotection_plan JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Phase 108: MICROGRAV-RESUS
      CREATE TABLE IF NOT EXISTS microgravity_resus_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        cardiac_arrest_present BOOLEAN NOT NULL DEFAULT FALSE,
        cpr_technique VARCHAR(64) NOT NULL DEFAULT 'HANDSTAND_CPR',
        compression_rate_cpm INTEGER NOT NULL DEFAULT 110,
        compression_depth_cm NUMERIC(4, 1) NOT NULL DEFAULT 5.5,
        hermetic_canopy_deployed BOOLEAN NOT NULL DEFAULT FALSE,
        laminar_suction_flow_lpm NUMERIC(6, 1) NOT NULL DEFAULT 60.0,
        autotransfusion_volume_ml NUMERIC(6, 1) NOT NULL DEFAULT 0.0,
        aerosol_containment_verified BOOLEAN NOT NULL DEFAULT TRUE,
        resus_protocol JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_microresus_pat ON microgravity_resus_events(patient_id);

      -- Phase 109: ECLSS-HABITAT
      CREATE TABLE IF NOT EXISTS eclss_habitat_telemetry (
        id SERIAL PRIMARY KEY,
        habitat_module VARCHAR(64) NOT NULL DEFAULT 'HAB_CORE_ALPHA',
        cabin_pressure_psia NUMERIC(5, 2) NOT NULL DEFAULT 14.7,
        pco2_mmhg NUMERIC(5, 2) NOT NULL DEFAULT 1.8,
        o2_percentage NUMERIC(5, 2) NOT NULL DEFAULT 20.9,
        lioh_saturation_pct NUMERIC(5, 1) NOT NULL DEFAULT 35.0,
        ammonia_coolant_ppm NUMERIC(6, 2) NOT NULL DEFAULT 0.0,
        atmosphere_status VARCHAR(64) NOT NULL DEFAULT 'OPTIMAL_NOMINAL',
        corrective_actions JSONB DEFAULT '[]'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_eclss_mod ON eclss_habitat_telemetry(habitat_module);

      -- Phase 110: DELAYED-COMMS-TELEMED
      CREATE TABLE IF NOT EXISTS deep_space_telemed_sessions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        mission_distance_au NUMERIC(5, 3) NOT NULL DEFAULT 1.524,
        one_way_latency_minutes NUMERIC(6, 2) NOT NULL DEFAULT 12.68,
        round_trip_delay_minutes NUMERIC(6, 2) NOT NULL DEFAULT 25.35,
        symptoms JSONB DEFAULT '[]'::jsonb,
        primary_differential VARCHAR(128) NOT NULL,
        posterior_probability NUMERIC(4, 3) NOT NULL,
        onboard_treatment_plan JSONB DEFAULT '{}'::jsonb,
        earth_burst_payload JSONB DEFAULT '{}'::jsonb,
        cryptographic_hash VARCHAR(128) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_telemed_pat ON deep_space_telemed_sessions(patient_id);

      -- =========================================================================
      -- SUITE 8: AUTONOMOUS CLOSED-LOOP ICU & PRECISION THERAPEUTICS (PHASES 111–115)
      -- =========================================================================

      -- Phase 111: CLOSED-LOOP-TITRATION
      CREATE TABLE IF NOT EXISTS closed_loop_titration_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        current_map_mmhg NUMERIC(5, 1) NOT NULL,
        target_map_mmhg NUMERIC(5, 1) NOT NULL DEFAULT 65.0,
        norepi_rate_mcg_kg_min NUMERIC(6, 3) NOT NULL,
        vasopressin_active BOOLEAN NOT NULL DEFAULT FALSE,
        current_rass INTEGER NOT NULL DEFAULT -1,
        propofol_rate_mcg_kg_min NUMERIC(6, 2) NOT NULL DEFAULT 25.0,
        pris_risk_flagged BOOLEAN NOT NULL DEFAULT FALSE,
        controller_status VARCHAR(64) NOT NULL DEFAULT 'CLOSED_LOOP_ACTIVE',
        titration_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cl_titration_pat ON closed_loop_titration_logs(patient_id);

      -- Phase 112: BAYESIAN-PK-PD
      CREATE TABLE IF NOT EXISTS bayesian_pk_pd_dosing (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        drug_name VARCHAR(64) NOT NULL,
        estimated_crcl_ml_min NUMERIC(6, 1) NOT NULL,
        arc_detected BOOLEAN NOT NULL DEFAULT FALSE,
        estimated_vd_l NUMERIC(6, 2) NOT NULL,
        predicted_auc24 NUMERIC(7, 1) NOT NULL,
        target_auc_mic_ratio NUMERIC(6, 1) NOT NULL,
        recommended_regimen VARCHAR(255) NOT NULL,
        nephrotoxicity_risk VARCHAR(32) NOT NULL DEFAULT 'LOW',
        pk_profile JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pkpd_pat ON bayesian_pk_pd_dosing(patient_id);

      -- Phase 113: SEPSIS-SUBPHENOTYPE
      CREATE TABLE IF NOT EXISTS sepsis_subphenotype_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        sofa_score INTEGER NOT NULL,
        qsofa_score INTEGER NOT NULL,
        news2_score INTEGER NOT NULL,
        subphenotype VARCHAR(32) NOT NULL,
        bundle_1h_compliant BOOLEAN NOT NULL DEFAULT TRUE,
        immunomodulation_plan JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sepsis_sub_pat ON sepsis_subphenotype_evals(patient_id);

      -- Phase 114: POCUS-VEXUS-SHOCK
      CREATE TABLE IF NOT EXISTS pocus_vexus_exams (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ivc_diameter_cm NUMERIC(4, 2) NOT NULL,
        portal_pulsatility_pct NUMERIC(5, 1) NOT NULL,
        vexus_grade INTEGER NOT NULL,
        shock_phenotype VARCHAR(64) NOT NULL,
        fluid_tolerance_status VARCHAR(64) NOT NULL,
        exam_findings JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vexus_pat ON pocus_vexus_exams(patient_id);

      -- Phase 115: HANDOFF-HALLUCINATION-GUARD
      CREATE TABLE IF NOT EXISTS handoff_verification_audits (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        safety_integrity_score INTEGER NOT NULL,
        verification_status VARCHAR(64) NOT NULL,
        discrepancy_count INTEGER NOT NULL DEFAULT 0,
        audit_report JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_handoff_audit_pat ON handoff_verification_audits(patient_id);

      -- =========================================================================
      -- SUITE 9: CARDIOPULMONARY DIGITAL TWIN, EP, ACID-BASE & AI GOVERNANCE (PHASES 116–120)
      -- =========================================================================

      -- Phase 116: DIGITAL-TWIN-VENT
      CREATE TABLE IF NOT EXISTS ventilator_digital_twin_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        driving_pressure_cmh2o NUMERIC(5, 1) NOT NULL,
        mechanical_power_j_min NUMERIC(5, 2) NOT NULL,
        static_compliance_ml_cmh2o NUMERIC(5, 1) NOT NULL,
        auto_peep_cmh2o NUMERIC(4, 1) NOT NULL DEFAULT 0.0,
        vent_safety_tier VARCHAR(32) NOT NULL,
        prone_positioning_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        twin_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vent_twin_pat ON ventilator_digital_twin_logs(patient_id);

      -- Phase 117: ELECTROLYTE-OSMOLALITY
      CREATE TABLE IF NOT EXISTS electrolyte_osmolality_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        corrected_sodium_meq_l NUMERIC(5, 1) NOT NULL,
        corrected_anion_gap NUMERIC(5, 1) NOT NULL,
        osmolar_gap NUMERIC(5, 1) NOT NULL,
        ods_overcorrection_risk BOOLEAN NOT NULL DEFAULT FALSE,
        acid_base_diagnosis VARCHAR(128) NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_elyte_pat ON electrolyte_osmolality_evals(patient_id);

      -- Phase 118: CARDIO-ARRHYTHMIA-EP
      CREATE TABLE IF NOT EXISTS arrhythmia_ep_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        qtc_fredericia_ms NUMERIC(5, 1) NOT NULL,
        tisdale_risk_score INTEGER NOT NULL,
        tdp_storm_risk VARCHAR(32) NOT NULL,
        contraindicated_drugs JSONB DEFAULT '[]'::jsonb,
        ep_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ep_pat ON arrhythmia_ep_evals(patient_id);

      -- Phase 119: ETHICS-TRIAGE-ALLOC
      CREATE TABLE IF NOT EXISTS scarce_resource_allocations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        allocation_priority_score INTEGER NOT NULL,
        priority_tier VARCHAR(32) NOT NULL,
        time_limited_trial_hours INTEGER NOT NULL DEFAULT 72,
        allocation_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ethics_pat ON scarce_resource_allocations(patient_id);

      -- Phase 120: FEDERATED-PRIVACY-AUDIT
      CREATE TABLE IF NOT EXISTS federated_privacy_audits (
        id SERIAL PRIMARY KEY,
        model_id VARCHAR(64) NOT NULL,
        phi_leak_count INTEGER NOT NULL DEFAULT 0,
        epsilon_spent NUMERIC(6, 3) NOT NULL,
        psi_drift_score NUMERIC(5, 3) NOT NULL,
        governance_status VARCHAR(64) NOT NULL,
        audit_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_priv_model ON federated_privacy_audits(model_id);

      -- =========================================================================
      -- SUITE 10: HEMATOLOGY TMA, GERIATRIC DELIRIUM, TOX, TROPICAL & NEURO-PROGNOSIS (PHASES 121–125)
      -- =========================================================================

      -- Phase 121: TMA-HEMATOLOGY-GUARD
      CREATE TABLE IF NOT EXISTS tma_hematology_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        plasmic_score INTEGER NOT NULL,
        isth_dic_score INTEGER NOT NULL,
        primary_tma_syndrome VARCHAR(64) NOT NULL,
        tpe_urgent_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        platelet_transfusion_prohibited BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tma_pat ON tma_hematology_evals(patient_id);

      -- Phase 122: GERIATRIC-DELIRIUM-BEERS
      CREATE TABLE IF NOT EXISTS geriatric_delirium_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        cam_icu_positive BOOLEAN NOT NULL DEFAULT FALSE,
        acb_total_score INTEGER NOT NULL DEFAULT 0,
        beers_violation_count INTEGER NOT NULL DEFAULT 0,
        delirium_risk_tier VARCHAR(32) NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_geri_pat ON geriatric_delirium_evals(patient_id);

      -- Phase 123: ENVENOMATION-TOX-ANTIVENOM
      CREATE TABLE IF NOT EXISTS envenomation_antivenom_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        venom_class VARCHAR(64) NOT NULL,
        severity_grade VARCHAR(32) NOT NULL,
        recommended_antivenom VARCHAR(128) NOT NULL,
        initial_vials INTEGER NOT NULL DEFAULT 0,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_enven_pat ON envenomation_antivenom_logs(patient_id);

      -- Phase 124: TROPICAL-MALARIA-DENGUE
      CREATE TABLE IF NOT EXISTS tropical_critical_care_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        pathogen_syndrome VARCHAR(64) NOT NULL,
        severity_tier VARCHAR(64) NOT NULL,
        iv_artesunate_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        plasma_leakage_shock BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_trop_pat ON tropical_critical_care_evals(patient_id);

      -- Phase 125: NEURO-PROGNOSIS-MULTIMODAL
      CREATE TABLE IF NOT EXISTS neuro_prognostication_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hours_post_rosc INTEGER NOT NULL,
        confounders_cleared BOOLEAN NOT NULL DEFAULT FALSE,
        concordant_poor_predictors INTEGER NOT NULL DEFAULT 0,
        prognosis_status VARCHAR(64) NOT NULL,
        aan_bd_dnc_eligible BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_neuroprog_pat ON neuro_prognostication_evals(patient_id);

      -- Phase 126: DAMAGE-CONTROL-SURGERY
      CREATE TABLE IF NOT EXISTS damage_control_surgery_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lethal_triad_present BOOLEAN NOT NULL DEFAULT FALSE,
        hypothermia_c NUMERIC(4,1),
        arterial_ph NUMERIC(4,2),
        base_deficit_meq NUMERIC(5,2),
        coagulopathy_inr NUMERIC(4,2),
        open_abdomen_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        tac_technique VARCHAR(64) NOT NULL,
        planned_icu_resuscitation_hrs INTEGER NOT NULL DEFAULT 24,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_dcs_pat ON damage_control_surgery_logs(patient_id);

      -- Phase 127: REBOA-TRAUMA-HEMODYNAMICS
      CREATE TABLE IF NOT EXISTS reboa_trauma_missions (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        aortic_zone VARCHAR(16) NOT NULL,
        balloon_volume_ml NUMERIC(4,1) NOT NULL,
        occlusion_start_time TIMESTAMP NOT NULL,
        max_ischemia_duration_min INTEGER NOT NULL,
        is_partial_reboa BOOLEAN NOT NULL DEFAULT FALSE,
        target_distal_map_mmhg INTEGER,
        ischemia_risk_tier VARCHAR(32) NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_reboa_pat ON reboa_trauma_missions(patient_id);

      -- Phase 128: SUBCLINICAL-MICROCIRCULATION-NIRS
      CREATE TABLE IF NOT EXISTS microcirculation_nirs_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        sto2_percentage NUMERIC(4,1) NOT NULL,
        mfi_score NUMERIC(3,2) NOT NULL,
        ppv_percentage NUMERIC(4,1) NOT NULL,
        macro_map_mmhg INTEGER NOT NULL,
        hemodynamic_coherence_loss VARCHAR(64) NOT NULL,
        resuscitation_guidance TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_microcirc_pat ON microcirculation_nirs_evals(patient_id);

      -- Phase 129: TRANSPLANT-DONOR-OPTIMIZATION
      CREATE TABLE IF NOT EXISTS transplant_donor_mgmt_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        donor_mgmt_goals_met INTEGER NOT NULL DEFAULT 0,
        total_dmg_targets INTEGER NOT NULL DEFAULT 8,
        neurogenic_shock_present BOOLEAN NOT NULL DEFAULT FALSE,
        diabetes_insipidus_active BOOLEAN NOT NULL DEFAULT FALSE,
        triple_hormone_therapy_active BOOLEAN NOT NULL DEFAULT FALSE,
        optn_bundle_compliance_tier VARCHAR(32) NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_transplant_donor_pat ON transplant_donor_mgmt_logs(patient_id);

      -- Phase 130: ANAPHYLAXIS-PERIOPERATIVE-MAST-CELL
      CREATE TABLE IF NOT EXISTS anaphylaxis_mast_cell_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ring_messmer_grade VARCHAR(16) NOT NULL,
        suspected_trigger VARCHAR(128) NOT NULL,
        epinephrine_total_dose_mg NUMERIC(6,3) NOT NULL,
        refractory_shock BOOLEAN NOT NULL DEFAULT FALSE,
        glucagon_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        methylene_blue_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        sugammadex_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        peak_tryptase_ug_l NUMERIC(6,2),
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_anaphylaxis_pat ON anaphylaxis_mast_cell_events(patient_id);

      -- Phase 131: IMPELLA-MICROAXIAL-FLOW
      CREATE TABLE IF NOT EXISTS impella_microaxial_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        device_model VARCHAR(32) NOT NULL,
        p_level VARCHAR(8) NOT NULL,
        flow_rate_lpm NUMERIC(3,1) NOT NULL,
        motor_current_ma INTEGER NOT NULL,
        purge_pressure_mmhg INTEGER NOT NULL,
        purge_flow_ml_hr NUMERIC(4,1) NOT NULL,
        suction_alarm_present BOOLEAN NOT NULL DEFAULT FALSE,
        suction_etiology VARCHAR(64) NOT NULL,
        cardiac_power_output_watts NUMERIC(4,2),
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_impella_pat ON impella_microaxial_logs(patient_id);

      -- Phase 132: ECMO-RECIRCULATION-HARLEQUIN
      CREATE TABLE IF NOT EXISTS ecmo_recirculation_events (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ecmo_mode VARCHAR(16) NOT NULL,
        recirculation_fraction_pct NUMERIC(4,1),
        differential_hypoxemia_present BOOLEAN NOT NULL DEFAULT FALSE,
        right_radial_spo2_pct INTEGER,
        femoral_art_spo2_pct INTEGER,
        recirculation_risk_tier VARCHAR(32) NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ecmo_recirc_pat ON ecmo_recirculation_events(patient_id);

      -- Phase 133: VENTILATOR-ASYNCHRONY-NEUROMUSCULAR
      CREATE TABLE IF NOT EXISTS ventilator_asynchrony_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        asynchrony_index_pct NUMERIC(4,1) NOT NULL,
        reverse_triggering_detected BOOLEAN NOT NULL DEFAULT FALSE,
        double_triggering_detected BOOLEAN NOT NULL DEFAULT FALSE,
        ineffective_triggering_detected BOOLEAN NOT NULL DEFAULT FALSE,
        breath_stacking_volutrauma_risk VARCHAR(32) NOT NULL,
        neuromuscular_blockade_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vent_async_pat ON ventilator_asynchrony_evals(patient_id);

      -- Phase 134: POST-CARDIOTOMY-VASOPLEGIA
      CREATE TABLE IF NOT EXISTS vasoplegic_shock_rescue_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        norepinephrine_equivalent_mcg_kg_min NUMERIC(5,2) NOT NULL,
        systemic_vascular_resistance_dynes INTEGER NOT NULL,
        cardiac_index_l_min_m2 NUMERIC(3,1) NOT NULL,
        vasoplegia_severity_tier VARCHAR(32) NOT NULL,
        vasopressin_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        methylene_blue_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        hydroxocobalamin_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        angiotensin_ii_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vasoplegia_pat ON vasoplegic_shock_rescue_logs(patient_id);

      -- Phase 135: CARDIAC-SURGERY-DRAINAGE-TAMPONADE
      CREATE TABLE IF NOT EXISTS cardiac_tamponade_drainage_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        chest_tube_rate_ml_hr INTEGER NOT NULL,
        cumulative_drainage_4h_ml INTEGER NOT NULL,
        surgical_reexploration_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        occult_tamponade_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        pulsus_paradoxus_mmhg INTEGER,
        diastolic_equalization_present BOOLEAN NOT NULL DEFAULT FALSE,
        emergency_bedside_resternotomy_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tamponade_pat ON cardiac_tamponade_drainage_logs(patient_id);

      -- Phase 136: THYROID-STORM-BURCH-WARTOFSKY
      CREATE TABLE IF NOT EXISTS thyroid_storm_bwps_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        bwps_total_score INTEGER NOT NULL,
        storm_classification VARCHAR(32) NOT NULL,
        iodine_timing_safe BOOLEAN NOT NULL DEFAULT FALSE,
        aspirin_contraindication_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_thyroid_storm_pat ON thyroid_storm_bwps_logs(patient_id);

      -- Phase 137: HYPERTHERMIC-SYNDROME-ARBITRATOR
      CREATE TABLE IF NOT EXISTS hyperthermic_syndrome_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        primary_syndrome VARCHAR(48) NOT NULL,
        larach_mh_score INTEGER NOT NULL DEFAULT 0,
        hunter_ss_positive BOOLEAN NOT NULL DEFAULT FALSE,
        nms_likelihood VARCHAR(32) NOT NULL,
        dantrolene_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        cyproheptadine_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        bromocriptine_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hyperthermia_pat ON hyperthermic_syndrome_evals(patient_id);

      -- Phase 138: TUMOR-LYSIS-CAIRO-BISHOP
      CREATE TABLE IF NOT EXISTS tumor_lysis_syndrome_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lab_tls_criteria_met INTEGER NOT NULL DEFAULT 0,
        lab_tls_present BOOLEAN NOT NULL DEFAULT FALSE,
        clinical_tls_present BOOLEAN NOT NULL DEFAULT FALSE,
        calcium_phosphate_product NUMERIC(5,1) NOT NULL,
        rasburicase_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        g6pd_contraindication_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tls_pat ON tumor_lysis_syndrome_logs(patient_id);

      -- Phase 139: HLH-HSCORE-CYTOKINE-STORM
      CREATE TABLE IF NOT EXISTS hlh_hscore_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hscore_total INTEGER NOT NULL,
        hlh_probability_pct NUMERIC(4,1) NOT NULL,
        hlh_risk_tier VARCHAR(32) NOT NULL,
        recommended_regimen TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE hlh_hscore_evals ALTER COLUMN recommended_regimen TYPE TEXT;
      CREATE INDEX IF NOT EXISTS idx_hlh_pat ON hlh_hscore_evals(patient_id);

      -- Phase 140: MYASTHENIC-CRISIS-CHOLINERGIC-GUARD
      CREATE TABLE IF NOT EXISTS myasthenic_crisis_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        crisis_type VARCHAR(48) NOT NULL,
        intubation_20_30_40_triggered BOOLEAN NOT NULL DEFAULT FALSE,
        vital_capacity_ml_kg NUMERIC(4,1) NOT NULL,
        nif_cmh2o INTEGER NOT NULL,
        mep_cmh2o INTEGER NOT NULL,
        offending_drug_count INTEGER NOT NULL DEFAULT 0,
        immunomodulation_plan TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE myasthenic_crisis_evals ALTER COLUMN immunomodulation_plan TYPE TEXT;
      CREATE INDEX IF NOT EXISTS idx_mg_crisis_pat ON myasthenic_crisis_evals(patient_id);

      -- Phase 141: MASSIVE-PE-PERT-STRATIFIER
      CREATE TABLE IF NOT EXISTS massive_pe_pert_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        spesi_score INTEGER NOT NULL,
        shock_index NUMERIC(4,2) NOT NULL,
        pe_risk_category VARCHAR(32) NOT NULL,
        reperfusion_strategy TEXT NOT NULL,
        rv_fluid_caution_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pe_pert_pat ON massive_pe_pert_evals(patient_id);

      -- Phase 142: VARICEAL-HEMORRHAGE-HVPG-SENGSTAKEN
      CREATE TABLE IF NOT EXISTS variceal_hemorrhage_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        child_pugh_score INTEGER NOT NULL,
        child_pugh_class VARCHAR(8) NOT NULL,
        overtransfusion_hazard_alert BOOLEAN NOT NULL DEFAULT FALSE,
        preemptive_tips_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        rescue_tamponade_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_variceal_pat ON variceal_hemorrhage_logs(patient_id);

      -- Phase 143: SJS-TEN-SCORTEN-BURN-ICU
      CREATE TABLE IF NOT EXISTS sjs_ten_scorten_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        scorten_score INTEGER NOT NULL,
        predicted_mortality_pct NUMERIC(4,1) NOT NULL,
        epidermal_classification VARCHAR(32) NOT NULL,
        burn_icu_transfer_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        fluid_resuscitation_24h_ml INTEGER NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sjs_ten_pat ON sjs_ten_scorten_logs(patient_id);

      -- Phase 144: AMNIOTIC-FLUID-EMBOLISM-AFE
      CREATE TABLE IF NOT EXISTS amniotic_fluid_embolism_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        obstetric_isth_dic_score INTEGER NOT NULL,
        afe_criteria_met BOOLEAN NOT NULL DEFAULT FALSE,
        perimortem_cesarean_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        fibrinogen_target_met BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_afe_pat ON amniotic_fluid_embolism_logs(patient_id);

      -- Phase 145: HYPERTENSIVE-EMERGENCY-AORTIC-PRES
      CREATE TABLE IF NOT EXISTS hypertensive_emergency_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        emergency_phenotype VARCHAR(48) NOT NULL,
        current_map_mmhg INTEGER NOT NULL,
        target_sbp_ceiling_mmhg INTEGER NOT NULL,
        sequence_safety_violation BOOLEAN NOT NULL DEFAULT FALSE,
        first_line_agent TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_htn_emerg_pat ON hypertensive_emergency_evals(patient_id);

      -- Phase 146: NECROTIZING-FASCIITIS-LRINEC
      CREATE TABLE IF NOT EXISTS necrotizing_fasciitis_lrinec_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lrinec_score INTEGER NOT NULL,
        lrinec_risk_tier VARCHAR(32) NOT NULL,
        hard_signs_override BOOLEAN NOT NULL DEFAULT FALSE,
        emergent_debridement_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        clindamycin_antitoxin_included BOOLEAN NOT NULL DEFAULT TRUE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_nsti_lrinec_pat ON necrotizing_fasciitis_lrinec_logs(patient_id);

      -- Phase 147: ALCOHOL-WITHDRAWAL-CIWA-PHENOBARB
      CREATE TABLE IF NOT EXISTS alcohol_withdrawal_phenobarb_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ciwa_ar_score INTEGER NOT NULL,
        benzo_refractory_dt BOOLEAN NOT NULL DEFAULT FALSE,
        phenobarbital_load_mg INTEGER NOT NULL DEFAULT 0,
        thiamine_before_dextrose_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_etoh_pheno_pat ON alcohol_withdrawal_phenobarb_logs(patient_id);

      -- Phase 148: TOXIC-ALCOHOL-OSMOLAL-GAP
      CREATE TABLE IF NOT EXISTS toxic_alcohol_osmolal_evals (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        calculated_osmolality NUMERIC(5,1) NOT NULL,
        osmolal_gap NUMERIC(5,1) NOT NULL,
        anion_gap NUMERIC(4,1) NOT NULL,
        fomepizole_load_mg INTEGER NOT NULL DEFAULT 0,
        extrip_hemodialysis_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tox_alc_pat ON toxic_alcohol_osmolal_evals(patient_id);

      -- Phase 149: LOCAL-ANESTHETIC-TOXICITY-LAST
      CREATE TABLE IF NOT EXISTS local_anesthetic_last_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        last_severity_stage VARCHAR(32) NOT NULL,
        lipid_bolus_ml INTEGER NOT NULL,
        max_epi_bolus_mcg INTEGER NOT NULL,
        prohibited_drug_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_last_tox_pat ON local_anesthetic_last_logs(patient_id);

      -- Phase 150: ACUTE-ORBITAL-COMPARTMENT-CANTHOTOMY
      CREATE TABLE IF NOT EXISTS orbital_compartment_canthotomy_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        intraocular_pressure_mmhg INTEGER NOT NULL,
        ischemia_minutes_elapsed INTEGER NOT NULL,
        immediate_canthotomy_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        ct_delay_prohibited BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ocs_canth_pat ON orbital_compartment_canthotomy_logs(patient_id);

      -- Phase 151: METHEMOGLOBINEMIA-CO-OXIMETRY
      CREATE TABLE IF NOT EXISTS methemoglobinemia_coox_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        methb_percentage NUMERIC(4,1) NOT NULL,
        saturation_gap_detected BOOLEAN NOT NULL DEFAULT FALSE,
        methylene_blue_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        g6pd_block_active BOOLEAN NOT NULL DEFAULT FALSE,
        serotonin_interaction_warning BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_methb_pat ON methemoglobinemia_coox_logs(patient_id);

      -- Phase 152: ADRENAL-CRISIS-CORTISOL-RESCUE
      CREATE TABLE IF NOT EXISTS adrenal_crisis_rescue_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        adrenal_crisis_likelihood VARCHAR(32) NOT NULL,
        stat_hydrocortisone_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        stim_test_delay_blocked BOOLEAN NOT NULL DEFAULT FALSE,
        osmotic_demyelination_risk BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_adrenal_crisis_pat ON adrenal_crisis_rescue_logs(patient_id);

      -- Phase 153: ACUTE-MESENTERIC-ISCHEMIA-CTA
      CREATE TABLE IF NOT EXISTS acute_mesenteric_ischemia_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        suspected_etiology VARCHAR(48) NOT NULL,
        emergent_laparotomy_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        normal_lactate_trap_warning BOOLEAN NOT NULL DEFAULT FALSE,
        cta_mandated_stat BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ami_cta_pat ON acute_mesenteric_ischemia_logs(patient_id);

      -- Phase 154: HYPERCALCEMIC-CRISIS-CALCITONIN
      CREATE TABLE IF NOT EXISTS hypercalcemic_crisis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        corrected_calcium_mg_dl NUMERIC(4,1) NOT NULL,
        crisis_severity_tier VARCHAR(32) NOT NULL,
        bisphosphonate_renal_blocked BOOLEAN NOT NULL DEFAULT FALSE,
        denosumab_preferred BOOLEAN NOT NULL DEFAULT FALSE,
        emergent_hd_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hyperca_pat ON hypercalcemic_crisis_logs(patient_id);

      -- Phase 155: PEDIATRIC-UPPER-AIRWAY-WESTLEY
      CREATE TABLE IF NOT EXISTS pediatric_upper_airway_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        westley_croup_score INTEGER NOT NULL,
        croup_severity_tier VARCHAR(32) NOT NULL,
        epiglottitis_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        hands_off_airway_guard_active BOOLEAN NOT NULL DEFAULT FALSE,
        dexamethasone_dose_mg NUMERIC(4,1) NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ped_airway_pat ON pediatric_upper_airway_logs(patient_id);

      -- Phase 156: BACTERIAL-MENINGITIS-EMPIRIC-DEX
      CREATE TABLE IF NOT EXISTS bacterial_meningitis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ct_before_lp_required BOOLEAN NOT NULL DEFAULT FALSE,
        no_lp_delay_guard_triggered BOOLEAN NOT NULL DEFAULT FALSE,
        dexamethasone_sequence_alert BOOLEAN NOT NULL DEFAULT FALSE,
        listeria_coverage_added BOOLEAN NOT NULL DEFAULT FALSE,
        empiric_regimen TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_meningitis_pat ON bacterial_meningitis_logs(patient_id);

      -- Phase 157: ACETAMINOPHEN-RUMACK-MATTHEW
      CREATE TABLE IF NOT EXISTS acetaminophen_nomogram_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hours_post_ingestion NUMERIC(4,1) NOT NULL,
        measured_apap_ug_ml NUMERIC(6,1) NOT NULL,
        nomogram_threshold_ug_ml NUMERIC(6,1) NOT NULL,
        nac_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        massive_ingestion_escalation BOOLEAN NOT NULL DEFAULT FALSE,
        kings_college_transplant_met BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_apap_nomogram_pat ON acetaminophen_nomogram_logs(patient_id);

      -- Phase 158: CARBON-MONOXIDE-HBOT-TRIAGE
      CREATE TABLE IF NOT EXISTS carbon_monoxide_hbot_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        cohb_percentage NUMERIC(4,1) NOT NULL,
        is_pregnant BOOLEAN NOT NULL DEFAULT FALSE,
        hbot_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        hbot_indications_count INTEGER NOT NULL DEFAULT 0,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_co_hbot_pat ON carbon_monoxide_hbot_logs(patient_id);

      -- Phase 159: TESTICULAR-TORSION-TWIST-SALVAGE
      CREATE TABLE IF NOT EXISTS testicular_torsion_twist_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        twist_score INTEGER NOT NULL,
        twist_risk_tier VARCHAR(32) NOT NULL,
        onset_hours_elapsed NUMERIC(4,1) NOT NULL,
        no_ultrasound_delay_or_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        estimated_salvage_pct INTEGER NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_torsion_twist_pat ON testicular_torsion_twist_logs(patient_id);

      -- Phase 160: SICKLE-CELL-ACUTE-CHEST-EXCHANGE
      CREATE TABLE IF NOT EXISTS sickle_cell_acs_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hemoglobin_g_dl NUMERIC(4,1) NOT NULL,
        exchange_transfusion_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        hyperviscosity_hazard_alert BOOLEAN NOT NULL DEFAULT FALSE,
        target_hbs_pct INTEGER NOT NULL DEFAULT 30,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sickle_acs_pat ON sickle_cell_acs_logs(patient_id);

      -- Phase 161: BETA-BLOCKER-CCB-HIET-RESCUE
      CREATE TABLE IF NOT EXISTS bb_ccb_hiet_rescue_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        toxidrome_class VARCHAR(32) NOT NULL,
        hiet_bolus_units INTEGER NOT NULL,
        hiet_infusion_u_hr INTEGER NOT NULL,
        va_ecmo_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_bb_ccb_hiet_pat ON bb_ccb_hiet_rescue_logs(patient_id);

      -- Phase 162: EXTREME-HYPOTHERMIA-SWISS-ECMO
      CREATE TABLE IF NOT EXISTS extreme_hypothermia_swiss_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        core_temp_c NUMERIC(4,1) NOT NULL,
        swiss_stage VARCHAR(16) NOT NULL,
        va_ecmo_rewarming_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        hold_acls_drugs_below_30c BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_swiss_hypo_pat ON extreme_hypothermia_swiss_logs(patient_id);

      -- Phase 163: DOAC-WARFARIN-REVERSAL-BLEED
      CREATE TABLE IF NOT EXISTS anticoagulant_reversal_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        anticoagulant_class VARCHAR(32) NOT NULL,
        reversal_agent TEXT NOT NULL,
        calculated_dose TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_anticoag_rev_pat ON anticoagulant_reversal_logs(patient_id);

      -- Phase 164: GUILLAIN-BARRE-EGRIS-RESPIRATORY
      CREATE TABLE IF NOT EXISTS guillain_barre_egris_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        egris_score INTEGER NOT NULL,
        intubation_risk_pct INTEGER NOT NULL,
        icu_admission_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        succinylcholine_prohibited_alert BOOLEAN NOT NULL DEFAULT TRUE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_gbs_egris_pat ON guillain_barre_egris_logs(patient_id);

      -- Phase 165: SALICYLATE-ASPIRIN-ALKALINIZATION
      CREATE TABLE IF NOT EXISTS salicylate_alkalinization_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        salicylate_level_mg_dl NUMERIC(5,1) NOT NULL,
        intubation_apnea_hazard_alert BOOLEAN NOT NULL DEFAULT FALSE,
        urinary_alkalinization_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        extrip_hd_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_salicylate_pat ON salicylate_alkalinization_logs(patient_id);

      -- Phase 166: TCA-SODIUM-CHANNEL-BICARB
      CREATE TABLE IF NOT EXISTS tca_sodium_channel_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        qrs_duration_ms INTEGER NOT NULL,
        bicarb_bolus_meq INTEGER NOT NULL,
        prohibited_antiarrhythmic_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tca_bicarb_pat ON tca_sodium_channel_logs(patient_id);

      -- Phase 167: MYXEDEMA-COMA-POPOVENIU
      CREATE TABLE IF NOT EXISTS myxedema_coma_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        popoveniuc_score INTEGER NOT NULL,
        myxedema_risk_tier VARCHAR(64) NOT NULL,
        steroid_before_t4_violation BOOLEAN NOT NULL DEFAULT FALSE,
        active_rewarming_shock_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE myxedema_coma_logs ALTER COLUMN myxedema_risk_tier TYPE VARCHAR(64);
      CREATE INDEX IF NOT EXISTS idx_myxedema_pat ON myxedema_coma_logs(patient_id);

      -- Phase 168: DIGOXIN-IMMUNE-FAB-TOXICITY
      CREATE TABLE IF NOT EXISTS digoxin_immune_fab_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        digoxin_level_ng_ml NUMERIC(4,1),
        serum_potassium_meq_l NUMERIC(3,1) NOT NULL,
        digifab_vials_required INTEGER NOT NULL,
        digifab_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_digifab_pat ON digoxin_immune_fab_logs(patient_id);

      -- Phase 169: ACUTE-COMPARTMENT-SYNDROME-DELTA-P
      CREATE TABLE IF NOT EXISTS compartment_syndrome_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        compartment_pressure_mmhg INTEGER NOT NULL,
        delta_p_mmhg INTEGER NOT NULL,
        emergent_fasciotomy_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        limb_elevation_hazard_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_compartment_pat ON compartment_syndrome_logs(patient_id);

      -- Phase 170: REFEEDING-SYNDROME-NICE-ELECTROLYTE
      CREATE TABLE IF NOT EXISTS refeeding_syndrome_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        nice_risk_tier VARCHAR(32) NOT NULL,
        safe_initial_kcal_day INTEGER NOT NULL,
        active_refeeding_hypophosphatemia BOOLEAN NOT NULL DEFAULT FALSE,
        thiamine_before_feed_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_refeeding_pat ON refeeding_syndrome_logs(patient_id);

      -- Phase 171: CYANIDE-HYDROXOCOBALAMIN-SMOKE
      CREATE TABLE IF NOT EXISTS cyanide_hydroxocobalamin_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        serum_lactate_mmol_l NUMERIC(4,1) NOT NULL,
        venous_hyperoxia_present BOOLEAN NOT NULL DEFAULT FALSE,
        hydroxocobalamin_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        nitrite_co_contraindication_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cyanide_pat ON cyanide_hydroxocobalamin_logs(patient_id);

      -- Phase 172: ORGANOPHOSPHATE-ATROPINE-2PAM
      CREATE TABLE IF NOT EXISTS organophosphate_cholinergic_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        next_atropine_doubling_mg INTEGER NOT NULL,
        pralidoxime_load_mg INTEGER NOT NULL,
        succinylcholine_block_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_organophos_pat ON organophosphate_cholinergic_logs(patient_id);

      -- Phase 173: HEPATORENAL-SYNDROME-TERLIPRESSIN
      CREATE TABLE IF NOT EXISTS hepatorenal_terlipressin_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hrs_aki_criteria_met BOOLEAN NOT NULL DEFAULT FALSE,
        terlipressin_respiratory_blocked BOOLEAN NOT NULL DEFAULT FALSE,
        recommended_vasoconstrictor TEXT NOT NULL,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hrs_terli_pat ON hepatorenal_terlipressin_logs(patient_id);

      -- Phase 174: PEDIATRIC-DKA-CEREBRAL-EDEMA
      CREATE TABLE IF NOT EXISTS pediatric_dka_edema_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        cerebral_edema_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        insulin_bolus_violation BOOLEAN NOT NULL DEFAULT FALSE,
        bicarb_edema_hazard_alert BOOLEAN NOT NULL DEFAULT FALSE,
        hypertonic_saline_ml INTEGER NOT NULL DEFAULT 0,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_peds_dka_pat ON pediatric_dka_edema_logs(patient_id);

      -- Phase 175: LITHIUM-EXTRIP-NEUROTOXICITY
      CREATE TABLE IF NOT EXISTS lithium_extrip_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lithium_level_meq_l NUMERIC(4,2) NOT NULL,
        toxicity_pattern VARCHAR(32) NOT NULL,
        extrip_hd_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        diuretic_reabsorption_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_lithium_extrip_pat ON lithium_extrip_logs(patient_id);

      -- Phase 176: IRON-OVERDOSE-DEFEROXAMINE
      CREATE TABLE IF NOT EXISTS iron_deferoxamine_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        elemental_iron_mg_kg NUMERIC(6,1) NOT NULL,
        toxicity_tier VARCHAR(64) NOT NULL,
        deferoxamine_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        charcoal_ineffective_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_iron_deferox_pat ON iron_deferoxamine_logs(patient_id);

      -- Phase 177: HYPERKALEMIA-CARDIOPROTECTION
      CREATE TABLE IF NOT EXISTS hyperkalemia_cardioprotection_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        serum_potassium_meq_l NUMERIC(4,2) NOT NULL,
        iv_calcium_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        peripheral_cacl2_block BOOLEAN NOT NULL DEFAULT FALSE,
        insulin_hypoglycemia_guard BOOLEAN NOT NULL DEFAULT FALSE,
        kayexalate_necrosis_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hyperk_cardio_pat ON hyperkalemia_cardioprotection_logs(patient_id);

      -- Phase 178: HIT-FOUR-TS-ANTICOAG
      CREATE TABLE IF NOT EXISTS hit_four_ts_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        four_ts_score INTEGER NOT NULL,
        hit_probability_tier VARCHAR(64) NOT NULL,
        recommended_anticoagulant TEXT NOT NULL,
        warfarin_gangrene_block BOOLEAN NOT NULL DEFAULT FALSE,
        platelet_transfusion_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hit_fourts_pat ON hit_four_ts_logs(patient_id);

      -- Phase 179: ANGLE-CLOSURE-GLAUCOMA-IOP
      CREATE TABLE IF NOT EXISTS angle_closure_glaucoma_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        iop_mmhg INTEGER NOT NULL,
        emergent_lpi_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        mydriatic_contraindication_block BOOLEAN NOT NULL DEFAULT FALSE,
        mannitol_osmotic_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_glaucoma_iop_pat ON angle_closure_glaucoma_logs(patient_id);

      -- Phase 180: BOTULISM-ANTITOXIN-GUARD
      CREATE TABLE IF NOT EXISTS botulism_antitoxin_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        antitoxin_regimen TEXT NOT NULL,
        antitoxin_stat_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        airway_intubation_alert BOOLEAN NOT NULL DEFAULT FALSE,
        aminoglycoside_nmb_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_botulism_bat_pat ON botulism_antitoxin_logs(patient_id);

      -- Phase 181: PHEOCHROMOCYTOMA-ALPHA-BLOCK
      CREATE TABLE IF NOT EXISTS pheochromocytoma_crisis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        systolic_bp_mmhg INTEGER NOT NULL,
        alpha_blockade_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        unopposed_beta_blocker_block BOOLEAN NOT NULL DEFAULT FALSE,
        crisis_trigger_drug_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_pheo_crisis_pat ON pheochromocytoma_crisis_logs(patient_id);

      -- Phase 182: ISONIAZID-PYRIDOXINE-SEIZURE
      CREATE TABLE IF NOT EXISTS isoniazid_pyridoxine_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        pyridoxine_dose_grams NUMERIC(5,1) NOT NULL,
        pyridoxine_stat_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        phenytoin_ineffective_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_inh_b6_pat ON isoniazid_pyridoxine_logs(patient_id);

      -- Phase 183: SULFONYLUREA-OCTREOTIDE
      CREATE TABLE IF NOT EXISTS sulfonylurea_octreotide_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        nadir_glucose_mg_dl INTEGER NOT NULL,
        octreotide_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        d50_rebound_trap_alert BOOLEAN NOT NULL DEFAULT FALSE,
        premature_discharge_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sulfonylurea_oct_pat ON sulfonylurea_octreotide_logs(patient_id);

      -- Phase 184: WERNICKE-THIAMINE-ENCEPHALOPATHY
      CREATE TABLE IF NOT EXISTS wernicke_thiamine_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        caine_criteria_score INTEGER NOT NULL,
        high_dose_iv_thiamine_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        underdosing_or_oral_block BOOLEAN NOT NULL DEFAULT FALSE,
        dextrose_before_thiamine_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_wernicke_b1_pat ON wernicke_thiamine_logs(patient_id);

      -- Phase 185: METHOTREXATE-GLUCARPIDASE-RESCUE
      CREATE TABLE IF NOT EXISTS methotrexate_glucarpidase_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        serum_mtx_umol_l NUMERIC(6,2) NOT NULL,
        glucarpidase_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        folic_acid_substitution_block BOOLEAN NOT NULL DEFAULT FALSE,
        nephrotoxic_clearance_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mtx_glucarp_pat ON methotrexate_glucarpidase_logs(patient_id);

      -- Phase 186: HYPONATREMIA-ODS-GUARD
      CREATE TABLE IF NOT EXISTS hyponatremia_ods_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        current_na_meq_l NUMERIC(5,1) NOT NULL,
        na_rise_24h_meq_l NUMERIC(5,1) NOT NULL,
        hypertonic_saline_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        ddavp_d5w_brake_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hypona_ods_pat ON hyponatremia_ods_logs(patient_id);

      -- Phase 187: HYDROFLUORIC-ACID-CALCIUM
      CREATE TABLE IF NOT EXISTS hydrofluoric_acid_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hf_concentration_pct INTEGER NOT NULL,
        systemic_vf_risk_high BOOLEAN NOT NULL DEFAULT FALSE,
        subq_cacl2_necrosis_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_hf_calcium_pat ON hydrofluoric_acid_logs(patient_id);

      -- Phase 188: INFECTIVE-ENDOCARDITIS-SURGERY
      CREATE TABLE IF NOT EXISTS infective_endocarditis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        vegetation_size_mm NUMERIC(4,1) NOT NULL,
        urgent_valve_surgery_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        anticoag_ich_block BOOLEAN NOT NULL DEFAULT FALSE,
        abscess_av_block_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ie_surgery_pat ON infective_endocarditis_logs(patient_id);

      -- Phase 189: COLCHICINE-TOXICITY-GUARD
      CREATE TABLE IF NOT EXISTS colchicine_toxicity_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        colchicine_mg_kg NUMERIC(5,2) NOT NULL,
        mortality_risk_tier VARCHAR(64) NOT NULL,
        hemodialysis_ineffective_block BOOLEAN NOT NULL DEFAULT FALSE,
        cyp3a4_pgp_interaction_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_colchicine_tox_pat ON colchicine_toxicity_logs(patient_id);

      -- Phase 190: EPIGLOTTITIS-AIRWAY-GUARD
      CREATE TABLE IF NOT EXISTS epiglottitis_airway_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        or_airway_setup_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        tongue_depressor_supine_block BOOLEAN NOT NULL DEFAULT FALSE,
        agitation_iv_delay_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_epiglottitis_air_pat ON epiglottitis_airway_logs(patient_id);

      -- Phase 191: BRUGADA-TORSADES-GUARD
      CREATE TABLE IF NOT EXISTS brugada_torsades_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        qtc_ms INTEGER NOT NULL,
        brugada_storm_active BOOLEAN NOT NULL DEFAULT FALSE,
        torsades_active BOOLEAN NOT NULL DEFAULT FALSE,
        class_ic_brugada_block BOOLEAN NOT NULL DEFAULT FALSE,
        qt_prolonger_tdp_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_brugada_tdp_pat ON brugada_torsades_logs(patient_id);

      -- Phase 192: LEUKOSTASIS-HYPERVISCOSITY-GUARD
      CREATE TABLE IF NOT EXISTS leukostasis_hyperviscosity_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        wbc_count_k NUMERIC(6,1) NOT NULL,
        leukostasis_crisis_active BOOLEAN NOT NULL DEFAULT FALSE,
        prbc_viscosity_block BOOLEAN NOT NULL DEFAULT FALSE,
        apl_leukapheresis_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_leukostasis_pat ON leukostasis_hyperviscosity_logs(patient_id);

      -- Phase 193: SYMPATHOMIMETIC-STORM-GUARD
      CREATE TABLE IF NOT EXISTS sympathomimetic_storm_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        core_temp_c NUMERIC(4,1) NOT NULL,
        rapid_cooling_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        beta_blocker_vasospasm_block BOOLEAN NOT NULL DEFAULT FALSE,
        haloperidol_antichol_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sympatho_storm_pat ON sympathomimetic_storm_logs(patient_id);

      -- Phase 194: ISCHEMIC-PRIAPISM-GUARD
      CREATE TABLE IF NOT EXISTS ischemic_priapism_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        duration_hours NUMERIC(5,1) NOT NULL,
        ischemic_priapism_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
        aspiration_phenylephrine_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        oral_only_delay_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_priapism_pat ON ischemic_priapism_logs(patient_id);

      -- Phase 195: RABIES-PEP-RIG-GUARD
      CREATE TABLE IF NOT EXISTS rabies_pep_rig_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hrig_dose_iu INTEGER NOT NULL DEFAULT 0,
        hrig_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        same_site_neutralization_block BOOLEAN NOT NULL DEFAULT FALSE,
        gluteal_vaccine_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_rabies_pep_pat ON rabies_pep_rig_logs(patient_id);

      -- Phase 196: CAUDA-EQUINA-DECOMPRESSION
      CREATE TABLE IF NOT EXISTS cauda_equina_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        pvr_bladder_ml INTEGER NOT NULL,
        ces_classification VARCHAR(64) NOT NULL,
        emergent_mri_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        outpatient_mri_delay_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cauda_equina_pat ON cauda_equina_logs(patient_id);

      -- Phase 197: BOERHAAVE-ESOPHAGEAL-PERF
      CREATE TABLE IF NOT EXISTS boerhaave_perforation_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hours_since_onset INTEGER NOT NULL,
        boerhaave_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        barium_mediastinitis_block BOOLEAN NOT NULL DEFAULT FALSE,
        blind_ng_tube_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_boerhaave_pat ON boerhaave_perforation_logs(patient_id);

      -- Phase 198: METFORMIN-MALA-EXTRIP
      CREATE TABLE IF NOT EXISTS metformin_mala_extrip_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        serum_lactate_mmol_l NUMERIC(5,1) NOT NULL,
        arterial_ph NUMERIC(4,2) NOT NULL,
        extrip_ihd_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        continued_metformin_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mala_extrip_pat ON metformin_mala_extrip_logs(patient_id);

      -- Phase 199: GIANT-CELL-ARTERITIS-VISION
      CREATE TABLE IF NOT EXISTS giant_cell_arteritis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        iv_methylpred_pulse_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        biopsy_wait_blindness_block BOOLEAN NOT NULL DEFAULT FALSE,
        oral_only_visual_threat_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_gca_vision_pat ON giant_cell_arteritis_logs(patient_id);

      -- Phase 200: INTRATHECAL-BACLOFEN-WITHDRAWAL
      CREATE TABLE IF NOT EXISTS intrathecal_baclofen_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        core_temp_c NUMERIC(4,1) NOT NULL,
        itb_withdrawal_active BOOLEAN NOT NULL DEFAULT FALSE,
        oral_baclofen_only_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_itb_withdrawal_pat ON intrathecal_baclofen_logs(patient_id);

      -- Phase 201: CENTRAL-RETINAL-ARTERY-OCCLUSION
      CREATE TABLE IF NOT EXISTS crao_eye_stroke_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hours_since_vision_loss NUMERIC(5,1) NOT NULL,
        tpa_window_eligible BOOLEAN NOT NULL DEFAULT FALSE,
        outpatient_discharge_block BOOLEAN NOT NULL DEFAULT FALSE,
        bp_lowering_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_crao_stroke_pat ON crao_eye_stroke_logs(patient_id);

      -- Phase 202: AMATOXIN-MUSHROOM-LIVER
      CREATE TABLE IF NOT EXISTS amatoxin_mushroom_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        gi_onset_latency_hours NUMERIC(5,1) NOT NULL,
        amatoxin_high_suspicion BOOLEAN NOT NULL DEFAULT FALSE,
        honeymoon_discharge_block BOOLEAN NOT NULL DEFAULT FALSE,
        transplant_transfer_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_amatoxin_liver_pat ON amatoxin_mushroom_logs(patient_id);

      -- Phase 203: SPINAL-EPIDURAL-ABSCESS
      CREATE TABLE IF NOT EXISTS spinal_epidural_abscess_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        stat_mri_neurosurg_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        lumbar_puncture_seeding_block BOOLEAN NOT NULL DEFAULT FALSE,
        abx_delay_for_biopsy_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sea_abscess_pat ON spinal_epidural_abscess_logs(patient_id);

      -- Phase 204: AUTOIMMUNE-ENCEPHALITIS-NMDA
      CREATE TABLE IF NOT EXISTS autoimmune_encephalitis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        empiric_immuno_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        haloperidol_nms_block BOOLEAN NOT NULL DEFAULT FALSE,
        teratoma_screening_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_nmda_enceph_pat ON autoimmune_encephalitis_logs(patient_id);

      -- Phase 205: VALPROIC-ACID-CARNITINE-EXTRIP
      CREATE TABLE IF NOT EXISTS valproic_acid_carnitine_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        serum_vpa_mg_l NUMERIC(6,1) NOT NULL,
        serum_ammonia_umol_l INTEGER NOT NULL,
        iv_carnitine_load_mg INTEGER NOT NULL DEFAULT 0,
        extrip_hd_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_vpa_carnitine_pat ON valproic_acid_carnitine_logs(patient_id);

      -- Phase 206: ECTOPIC-PREGNANCY-GUARD
      CREATE TABLE IF NOT EXISTS ectopic_pregnancy_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        beta_hcg_miu_ml INTEGER NOT NULL,
        stat_or_surgery_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        mtx_contraindication_block BOOLEAN NOT NULL DEFAULT FALSE,
        rhogam_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ectopic_preg_pat ON ectopic_pregnancy_logs(patient_id);

      -- Phase 207: THEOPHYLLINE-EXTRIP-GUARD
      CREATE TABLE IF NOT EXISTS theophylline_extrip_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        serum_theophylline_mg_l NUMERIC(5,1) NOT NULL,
        extrip_hd_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        adenosine_antagonism_block BOOLEAN NOT NULL DEFAULT FALSE,
        phenytoin_seizure_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_theophylline_extrip_pat ON theophylline_extrip_logs(patient_id);

      -- Phase 208: SVC-SYNDROME-AIRWAY-GUARD
      CREATE TABLE IF NOT EXISTS svc_syndrome_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        yu_grade_4_emergency BOOLEAN NOT NULL DEFAULT FALSE,
        pre_biopsy_steroid_block BOOLEAN NOT NULL DEFAULT FALSE,
        upper_extremity_iv_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_svc_syndrome_pat ON svc_syndrome_logs(patient_id);

      -- Phase 209: LUDWIGS-ANGINA-AIRWAY
      CREATE TABLE IF NOT EXISTS ludwigs_angina_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        awake_fiberoptic_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        rsi_paralytic_collapse_block BOOLEAN NOT NULL DEFAULT FALSE,
        blind_nasal_intubation_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ludwigs_airway_pat ON ludwigs_angina_logs(patient_id);

      -- Phase 210: PARAQUAT-OXYGEN-GUARD
      CREATE TABLE IF NOT EXISTS paraquat_oxygen_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        paraquat_mg_kg NUMERIC(6,1) NOT NULL,
        spo2_pct INTEGER NOT NULL,
        oxygen_redox_toxicity_block BOOLEAN NOT NULL DEFAULT FALSE,
        immunosuppression_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_paraquat_o2_pat ON paraquat_oxygen_logs(patient_id);

      -- Phase 211: CEREBRAL-VENOUS-SINUS-THROMBOSIS
      CREATE TABLE IF NOT EXISTS cvst_anticoag_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        therapeutic_heparin_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        hemorrhage_withhold_block BOOLEAN NOT NULL DEFAULT FALSE,
        hemicraniectomy_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_cvst_anticoag_pat ON cvst_anticoag_logs(patient_id);

      -- Phase 212: LEAD-ENCEPHALOPATHY-CHELATION
      CREATE TABLE IF NOT EXISTS lead_encephalopathy_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        blood_lead_mcg_dl INTEGER NOT NULL,
        dual_bal_edta_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        edta_before_bal_block BOOLEAN NOT NULL DEFAULT FALSE,
        lp_herniation_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_lead_chelation_pat ON lead_encephalopathy_logs(patient_id);

      -- Phase 213: PERIPARTUM-CARDIOMYOPATHY
      CREATE TABLE IF NOT EXISTS peripartum_cardiomyopathy_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lvef_pct INTEGER NOT NULL,
        teratogenic_gdmt_block BOOLEAN NOT NULL DEFAULT FALSE,
        anticoagulation_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ppcm_cardio_pat ON peripartum_cardiomyopathy_logs(patient_id);

      -- Phase 214: SPONTANEOUS-BACTERIAL-PERITONITIS
      CREATE TABLE IF NOT EXISTS sbp_albumin_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        ascitic_pmn_count INTEGER NOT NULL,
        albumin_day1_grams INTEGER NOT NULL DEFAULT 0,
        nsbb_hrs_block BOOLEAN NOT NULL DEFAULT FALSE,
        secondary_peritonitis_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sbp_albumin_pat ON sbp_albumin_logs(patient_id);

      -- Phase 215: TRALI-TACO-ARBITRATOR
      CREATE TABLE IF NOT EXISTS trali_taco_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        likely_syndrome VARCHAR(64) NOT NULL,
        stop_transfusion_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        trali_diuretic_shock_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_trali_taco_pat ON trali_taco_logs(patient_id);

      -- Phase 216: TOXIC-MEGACOLON-GUARD
      CREATE TABLE IF NOT EXISTS toxic_megacolon_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        colon_diameter_cm NUMERIC(4,1) NOT NULL,
        toxic_megacolon_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
        antimotility_opioid_block BOOLEAN NOT NULL DEFAULT FALSE,
        colonoscopy_barium_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_toxic_megacolon_pat ON toxic_megacolon_logs(patient_id);

      -- Phase 217: ACUTE-INTERMITTENT-PORPHYRIA
      CREATE TABLE IF NOT EXISTS acute_porphyria_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        hemin_dose_mg INTEGER NOT NULL DEFAULT 0,
        iv_hemin_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        porphyrinogenic_drug_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_porphyria_hemin_pat ON acute_porphyria_logs(patient_id);

      -- Phase 218: TETANUS-HTIG-SPASM-GUARD
      CREATE TABLE IF NOT EXISTS tetanus_htig_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        htig_500iu_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        penicillin_gaba_caution BOOLEAN NOT NULL DEFAULT FALSE,
        early_tracheostomy_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_tetanus_htig_pat ON tetanus_htig_logs(patient_id);

      -- Phase 219: HIGH-ALTITUDE-HACE-HAPE
      CREATE TABLE IF NOT EXISTS high_altitude_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        altitude_meters INTEGER NOT NULL,
        immediate_descent_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        hape_furosemide_block BOOLEAN NOT NULL DEFAULT FALSE,
        continued_ascent_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_high_altitude_pat ON high_altitude_logs(patient_id);

      -- Phase 220: PEDIATRIC-INTUSSUSCEPTION
      CREATE TABLE IF NOT EXISTS pediatric_intussusception_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        patient_age_months INTEGER NOT NULL,
        enema_perforation_block BOOLEAN NOT NULL DEFAULT FALSE,
        stat_peds_surgery_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        lead_point_age_alert BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_peds_intussus_pat ON pediatric_intussusception_logs(patient_id);

      -- Phase 221: LEMIERRES-SYNDROME-GUARD
      CREATE TABLE IF NOT EXISTS lemierres_syndrome_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        lemierres_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        anaerobic_coverage_failure_block BOOLEAN NOT NULL DEFAULT FALSE,
        anticoag_escalation_indicated BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_lemierres_pat ON lemierres_syndrome_logs(patient_id);

      -- Phase 222: MARINE-NEUROTOXIN-ARBITRATOR
      CREATE TABLE IF NOT EXISTS marine_neurotoxin_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        likely_toxin_syndrome VARCHAR(64) NOT NULL,
        airway_ventilatory_alert BOOLEAN NOT NULL DEFAULT FALSE,
        mannitol_dehydration_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_marine_toxin_pat ON marine_neurotoxin_logs(patient_id);

      -- Phase 223: REYES-SYNDROME-ASPIRIN-GUARD
      CREATE TABLE IF NOT EXISTS reyes_syndrome_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        reyes_suspected BOOLEAN NOT NULL DEFAULT FALSE,
        pediatric_salicylate_block BOOLEAN NOT NULL DEFAULT FALSE,
        icp_hypoglycemia_protocol BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_reyes_syndrome_pat ON reyes_syndrome_logs(patient_id);

      -- Phase 224: POST-ERCP-PANCREATITIS-GUARD
      CREATE TABLE IF NOT EXISTS post_ercp_pancreatitis_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        high_risk_pep BOOLEAN NOT NULL DEFAULT FALSE,
        rectal_indomethacin_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        oral_nsaid_substitution_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_post_ercp_pep_pat ON post_ercp_pancreatitis_logs(patient_id);

      -- Phase 225: SIGMOID-VOLVULUS-GUARD
      CREATE TABLE IF NOT EXISTS sigmoid_volvulus_logs (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
        stat_hartmann_resection_mandated BOOLEAN NOT NULL DEFAULT FALSE,
        endoscopic_perforation_block BOOLEAN NOT NULL DEFAULT FALSE,
        blind_rectal_tube_block BOOLEAN NOT NULL DEFAULT FALSE,
        eval_output JSONB DEFAULT '{}'::jsonb,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_sigmoid_volvulus_pat ON sigmoid_volvulus_logs(patient_id);
    `);

    console.log('Database tables and indexes verified/created.');
  } catch (error) {
    console.error('Error running migrations:', error);
    throw error;
  } finally {
    await migrationPool.end();
  }
}

// If run directly, bootstrap the database
if (require.main === module) {
  bootstrap()
    .then(() => {
      console.log('Bootstrap completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Bootstrap failed:', err);
      process.exit(1);
    });
}
