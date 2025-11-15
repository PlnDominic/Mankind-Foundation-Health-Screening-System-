// Mankind Foundation Ghana Patient Registration System
// Database Types

export type UserRole = 'admin' | 'data_entry' | 'clinician' | 'supervisor';
export type PatientSex = 'male' | 'female' | 'other';
export type AuditAction = 'INSERT' | 'UPDATE' | 'DELETE' | 'VIEW';

export interface Location {
  id: string;
  name: string;
  address: string | null;
  region: string | null;
  created_at: string;
  updated_at: string;
}

export interface Staff {
  id: string;
  auth_uid: string;
  name: string;
  email: string;
  role: UserRole;
  location_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Patient {
  id: string;
  patient_ref: string;
  first_name: string;
  last_name: string;
  dob: string;
  sex: PatientSex;
  phone: string | null;
  address: string | null;
  consent_given: boolean;
  consent_timestamp: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  metadata: Record<string, any>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Visit {
  id: string;
  patient_id: string;
  visit_date: string;
  location_id: string | null;
  check_in_time: string;
  check_out_time: string | null;
  services: string[]; // Array of service IDs
  notes: string | null;
  registered_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: AuditAction;
  actor_id: string | null;
  old_values: Record<string, any> | null;
  new_values: Record<string, any> | null;
  timestamp: string;
}

export interface PatientWithDetails extends Patient {
  location?: Location;
  created_by_staff?: Staff;
  recent_visits?: Visit[];
}

export interface VisitWithDetails extends Visit {
  patient?: Patient;
  location?: Location;
  registered_by_staff?: Staff;
  services_details?: Service[];
}

export interface DashboardStats {
  total_patients: number;
  total_visits: number;
  visits_today: number;
  patients_by_sex: {
    male: number;
    female: number;
    other: number;
  };
  visits_by_location: {
    location_name: string;
    visit_count: number;
  }[];
  recent_visits: VisitWithDetails[];
}

export interface PatientRegistrationForm {
  first_name: string;
  last_name: string;
  dob: string;
  sex: PatientSex;
  phone?: string;
  address?: string;
  consent_given: boolean;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  metadata?: Record<string, any>;
}

export interface VisitForm {
  patient_id: string;
  location_id: string;
  services: string[];
  notes?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  staff?: Staff;
}

// Supabase Database Types
export interface Database {
  public: {
    Tables: {
      patients: {
        Row: Patient;
        Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Patient, 'id' | 'created_at'>>;
      };
      visits: {
        Row: Visit;
        Insert: Omit<Visit, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Visit, 'id' | 'created_at'>>;
      };
      staff: {
        Row: Staff;
        Insert: Omit<Staff, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Staff, 'id' | 'created_at'>>;
      };
      locations: {
        Row: Location;
        Insert: Omit<Location, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Location, 'id' | 'created_at'>>;
      };
      services: {
        Row: Service;
        Insert: Omit<Service, 'id' | 'created_at'>;
        Update: Partial<Omit<Service, 'id'>>;
      };
      audit_logs: {
        Row: AuditLog;
        Insert: Omit<AuditLog, 'id' | 'timestamp'>;
        Update: Partial<Omit<AuditLog, 'id' | 'timestamp'>>;
      };
    };
  };
}