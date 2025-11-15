-- Mankind Foundation Ghana Patient Registration System
-- Remove mock data and create audit triggers

-- Remove any mock data that might have been inserted
DELETE FROM staff WHERE auth_uid = 'admin-placeholder';
DELETE FROM services WHERE name IN ('General Consultation', 'Blood Pressure Check', 'Blood Sugar Test', 'Malaria Test', 'HIV Counseling', 'HIV Test', 'TB Screening', 'Antenatal Care', 'Child Immunization', 'Health Education');
DELETE FROM locations WHERE name IN ('Accra Central Clinic', 'Kumasi Outreach Center', 'Tamale Community Health Post');

-- Create audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (table_name, record_id, action, actor_id, old_values)
        VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', (SELECT id FROM staff WHERE auth_uid = auth.uid()), to_jsonb(OLD));
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (table_name, record_id, action, actor_id, old_values, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', (SELECT id FROM staff WHERE auth_uid = auth.uid()), to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (table_name, record_id, action, actor_id, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', (SELECT id FROM staff WHERE auth_uid = auth.uid()), to_jsonb(NEW));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for audit logging
CREATE TRIGGER patients_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON patients
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER visits_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON visits
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER staff_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON staff
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Create function to generate patient reference number
CREATE OR REPLACE FUNCTION generate_patient_ref()
RETURNS TEXT AS $$
DECLARE
    current_year TEXT;
    sequence_num INTEGER;
    patient_ref TEXT;
BEGIN
    current_year := TO_CHAR(CURRENT_DATE, 'YYYY');
    
    -- Get the next sequence number for this year
    SELECT COALESCE(MAX(CAST(SUBSTRING(patient_ref FROM 9) AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM patients 
    WHERE patient_ref LIKE 'MF' || current_year || '%';
    
    -- Format as MF20250001, MF20250002, etc.
    patient_ref := 'MF' || current_year || LPAD(sequence_num::TEXT, 4, '0');
    
    RETURN patient_ref;
END;
$$ LANGUAGE plpgsql;