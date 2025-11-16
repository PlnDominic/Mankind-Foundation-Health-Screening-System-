import { Patient, VisitWithDetails, Service } from './database'

export interface ReportSummary {
  total_patients: number
  total_visits: number
  visits_this_month: number
  new_patients_this_month: number
  patients_by_sex: { male: number; female: number; other: number }
  visits_by_location: { name: string; count: number }[]
  top_services: { name: string; count: number }[]
}

export interface ReportData {
  patients: Patient[]
  visits: VisitWithDetails[]
  services: Service[]
  summary: ReportSummary
}
