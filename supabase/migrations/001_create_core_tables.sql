-- Mankind Foundation Ghana Patient Registration System
-- Database Schema Creation

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'data_entry', 'clinician', 'supervisor');
CREATE TYPE patient_sex AS ENUM ('male', 'female', 'other');
CREATE TYPE audit_action AS ENUM ('INSERT', 'UPDATE', 'DELETE', 'VIEW');

-- Staff/Locations tables (linked to Supabase auth)
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT,
    region TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_uid TEXT UNIQUE NOT NULL, -- Links to Supabase auth.users
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role user_role NOT NULL,
    location_id UUID REFERENCES locations(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Services lookup table
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Patients table
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_ref TEXT UNIQUE NOT NULL, -- Human-readable ID
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    dob DATE NOT NULL,
    sex patient_sex NOT NULL,
    phone TEXT,
    address TEXT,
    consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    consent_timestamp TIMESTAMP WITH TIME ZONE,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    metadata JSONB DEFAULT '{}', -- Additional fields as needed
    created_by UUID REFERENCES staff(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Visits table
CREATE TABLE visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    location_id UUID REFERENCES locations(id),
    check_in_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    check_out_time TIMESTAMP WITH TIME ZONE,
    services JSONB DEFAULT '[]', -- Array of service IDs
    notes TEXT,
    registered_by UUID REFERENCES staff(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name TEXT NOT NULL,
    record_id UUID NOT NULL,
    action audit_action NOT NULL,
    actor_id UUID REFERENCES staff(id),
    old_values JSONB,
    new_values JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_patients_patient_ref ON patients(patient_ref);
CREATE INDEX idx_patients_phone ON patients(phone);
CREATE INDEX idx_patients_created_by ON patients(created_by);
CREATE INDEX idx_visits_patient_id ON visits(patient_id);
CREATE INDEX idx_visits_visit_date ON visits(visit_date);
CREATE INDEX idx_visits_location_id ON visits(location_id);
CREATE INDEX idx_staff_auth_uid ON staff(auth_uid);
CREATE INDEX idx_staff_location_id ON staff(location_id);
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);

-- Insert default locations
INSERT INTO locations (name, address, region) VALUES
    ('Accra Central Clinic', '123 High Street, Accra', 'Greater Accra'),
    ('Kumasi Outreach Center', '45 Market Road, Kumasi', 'Ashanti'),
    ('Tamale Community Health Post', '78 Hospital Road, Tamale', 'Northern');

-- Insert default services
INSERT INTO services (name, category, description) VALUES
    ('General Consultation', 'Primary Care', 'General medical consultation'),
    ('Blood Pressure Check', 'Screening', 'Blood pressure measurement'),
    ('Blood Sugar Test', 'Screening', 'Diabetes screening'),
    ('Malaria Test', 'Diagnostics', 'Rapid malaria diagnostic test'),
    ('HIV Counseling', 'Counseling', 'Pre-test and post-test counseling'),
    ('HIV Test', 'Diagnostics', 'HIV rapid test'),
    ('TB Screening', 'Screening', 'Tuberculosis symptom screening'),
    ('Antenatal Care', 'Maternal Health', 'Pregnancy care services'),
    ('Child Immunization', 'Child Health', 'Routine childhood vaccinations'),
    ('Health Education', 'Education', 'Community health education sessions');

-- Insert default admin user (will be linked to Supabase auth)
INSERT INTO staff (auth_uid, name, email, role, location_id) VALUES
    ('admin-placeholder', 'System Administrator', 'admin@mankindfoundation.org', 'admin', (SELECT id FROM locations LIMIT 1));