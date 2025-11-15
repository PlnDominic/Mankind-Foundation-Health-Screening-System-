-- Mankind Foundation Ghana Patient Registration System
-- Row-Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Locations RLS Policies
-- All authenticated users can read locations
CREATE POLICY "authenticated_can_read_locations" ON locations
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Only admins can manage locations
CREATE POLICY "admin_can_manage_locations" ON locations
    FOR ALL
    USING (auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin'
    ));

-- Staff RLS Policies
-- Users can only see their own staff record, unless admin
CREATE POLICY "staff_can_read_own_record" ON staff
    FOR SELECT
    USING (
        auth.role() = 'authenticated' AND 
        (auth_uid = auth.uid() OR EXISTS (
            SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin'
        ))
    );

-- Only admins can manage staff
CREATE POLICY "admin_can_manage_staff" ON staff
    FOR ALL
    USING (auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin'
    ));

-- Services RLS Policies
-- All authenticated users can read services
CREATE POLICY "authenticated_can_read_services" ON services
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Only admins can manage services
CREATE POLICY "admin_can_manage_services" ON services
    FOR ALL
    USING (auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin'
    ));

-- Patients RLS Policies
-- Staff can read patients based on location access or if they created the record
CREATE POLICY "staff_can_read_patients" ON patients
    FOR SELECT
    USING (
        auth.role() = 'authenticated' AND 
        (
            -- Admin can read all
            EXISTS (SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin') OR
            -- Created by the user
            created_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
            -- Same location access (for supervisors and clinicians)
            EXISTS (
                SELECT 1 FROM staff s 
                WHERE s.auth_uid = auth.uid() 
                AND s.role IN ('supervisor', 'clinician')
                AND s.location_id = (
                    SELECT location_id FROM staff WHERE auth_uid = auth.uid()
                )
            )
        )
    );

-- Staff can create patients (consent required)
CREATE POLICY "staff_can_create_patients" ON patients
    FOR INSERT
    WITH CHECK (
        auth.role() = 'authenticated' AND 
        consent_given = TRUE AND
        consent_timestamp IS NOT NULL AND
        created_by = (SELECT id FROM staff WHERE auth_uid = auth.uid())
    );

-- Staff can update patients they created or have location access to
CREATE POLICY "staff_can_update_patients" ON patients
    FOR UPDATE
    USING (
        auth.role() = 'authenticated' AND 
        (
            -- Admin can update all
            EXISTS (SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin') OR
            -- Created by the user
            created_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
            -- Same location access (for supervisors)
            EXISTS (
                SELECT 1 FROM staff s 
                WHERE s.auth_uid = auth.uid() 
                AND s.role = 'supervisor'
                AND s.location_id = (
                    SELECT location_id FROM staff WHERE auth_uid = auth.uid()
                )
            )
        )
    );

-- Only admin can delete patients (soft delete recommended)
CREATE POLICY "admin_can_delete_patients" ON patients
    FOR DELETE
    USING (auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin'
    ));

-- Visits RLS Policies
-- Staff can read visits based on location access or patient relationship
CREATE POLICY "staff_can_read_visits" ON visits
    FOR SELECT
    USING (
        auth.role() = 'authenticated' AND 
        (
            -- Admin can read all
            EXISTS (SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin') OR
            -- Created by the user
            registered_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
            -- Same location access
            EXISTS (
                SELECT 1 FROM staff s 
                WHERE s.auth_uid = auth.uid() 
                AND s.location_id = visits.location_id
            ) OR
            -- Access to patient record
            EXISTS (
                SELECT 1 FROM patients p
                WHERE p.id = visits.patient_id
                AND (
                    p.created_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
                    EXISTS (
                        SELECT 1 FROM staff s2 
                        WHERE s2.auth_uid = auth.uid() 
                        AND s2.role IN ('supervisor', 'clinician')
                        AND s2.location_id = (
                            SELECT location_id FROM staff WHERE auth_uid = auth.uid()
                        )
                    )
                )
            )
        )
    );

-- Staff can create visits for accessible patients
CREATE POLICY "staff_can_create_visits" ON visits
    FOR INSERT
    WITH CHECK (
        auth.role() = 'authenticated' AND 
        registered_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) AND
        -- Ensure patient is accessible to the user
        EXISTS (
            SELECT 1 FROM patients p
            WHERE p.id = visits.patient_id
            AND (
                -- Patient created by user
                p.created_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
                -- Same location access
                EXISTS (
                    SELECT 1 FROM staff s 
                    WHERE s.auth_uid = auth.uid() 
                    AND s.location_id = visits.location_id
                )
            )
        )
    );

-- Staff can update visits they created or have supervisor access to
CREATE POLICY "staff_can_update_visits" ON visits
    FOR UPDATE
    USING (
        auth.role() = 'authenticated' AND 
        (
            -- Admin can update all
            EXISTS (SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin') OR
            -- Created by the user
            registered_by = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
            -- Supervisor with location access
            EXISTS (
                SELECT 1 FROM staff s 
                WHERE s.auth_uid = auth.uid() 
                AND s.role = 'supervisor'
                AND s.location_id = visits.location_id
            )
        )
    );

-- Only admin can delete visits
CREATE POLICY "admin_can_delete_visits" ON visits
    FOR DELETE
    USING (auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin'
    ));

-- Audit Logs RLS Policies
-- Staff can only read audit logs related to records they have access to
CREATE POLICY "staff_can_read_audit_logs" ON audit_logs
    FOR SELECT
    USING (
        auth.role() = 'authenticated' AND 
        (
            -- Admin can read all
            EXISTS (SELECT 1 FROM staff WHERE auth_uid = auth.uid() AND role = 'admin') OR
            -- Can read logs for records they created
            actor_id = (SELECT id FROM staff WHERE auth_uid = auth.uid()) OR
            -- Can read logs for their location (supervisor)
            EXISTS (
                SELECT 1 FROM staff s 
                WHERE s.auth_uid = auth.uid() 
                AND s.role = 'supervisor'
                AND (
                    -- For patient records
                    (table_name = 'patients' AND EXISTS (
                        SELECT 1 FROM patients p 
                        WHERE p.id = record_id 
                        AND p.created_by IN (
                            SELECT id FROM staff WHERE location_id = s.location_id
                        )
                    )) OR
                    -- For visit records
                    (table_name = 'visits' AND EXISTS (
                        SELECT 1 FROM visits v 
                        WHERE v.id = record_id 
                        AND v.location_id = s.location_id
                    ))
                )
            )
        )
    );

-- Only system can create audit logs (through triggers)
CREATE POLICY "system_can_create_audit_logs" ON audit_logs
    FOR INSERT
    WITH CHECK (false); -- Will be bypassed by service_role key

-- Grant permissions to anon and authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON locations TO anon, authenticated;
GRANT SELECT ON services TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON patients TO authenticated;
GRANT SELECT, INSERT, UPDATE ON visits TO authenticated;
GRANT SELECT ON staff TO authenticated;
GRANT SELECT ON audit_logs TO authenticated;