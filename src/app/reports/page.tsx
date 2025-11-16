// Mankind Foundation Ghana Patient Registration System
// Reports Page

import { createServerSupabaseClient } from '../../lib/supabase-server'
import ReportsDashboard from '../../components/ReportsDashboard'
import { ReportData } from '../../types/reports'

async function getReportData(): Promise<ReportData> {
  const supabase = await createServerSupabaseClient()

  try {
    // Get all patients
    const { data: patients } = await supabase
      .from('patients')
      .select('*')

    // Get all visits from last 6 months
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const { data: visits } = await supabase
      .from('visits')
      .select(`
        *,
        patient:patients(first_name, last_name, patient_ref),
        location:locations(name)
      `)
      .gte('visit_date', sixMonthsAgo.toISOString().split('T')[0])

    // Get all services
    const { data: services } = await supabase
      .from('services')
      .select('*')

    // Calculate summary statistics
    const thisMonth = new Date().toISOString().slice(0, 7) // YYYY-MM format

    const summary = {
      total_patients: patients?.length || 0,
      total_visits: visits?.length || 0,
      visits_this_month:
        visits?.reduce((count, visit) => {
          const visitDate = visit.visit_date
          return visitDate?.startsWith(thisMonth) ? count + 1 : count
        }, 0) || 0,
      new_patients_this_month:
        patients?.reduce((count, patient) => {
          const createdAt = patient.created_at
          return createdAt?.startsWith(thisMonth) ? count + 1 : count
        }, 0) || 0,
      patients_by_sex: {
        male: patients?.filter(p => p.sex === 'male').length || 0,
        female: patients?.filter(p => p.sex === 'female').length || 0,
        other: patients?.filter(p => p.sex === 'other').length || 0,
      },
      visits_by_location: [] as { name: string; count: number }[],
      top_services: [] as { name: string; count: number }[],
    }

    // Calculate visits by location
    const locationCounts = visits?.reduce((acc, visit) => {
      const locationName = visit.location?.name || 'Unknown'
      acc[locationName] = (acc[locationName] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    summary.visits_by_location = Object.entries(locationCounts)
      .map(([name, count]) => ({ name, count: count as number }))
      .sort((a, b) => b.count - a.count)

    // Calculate top services
    const serviceCounts = visits?.reduce((acc, visit) => {
      if (Array.isArray(visit.services)) {
        visit.services.forEach((serviceId: string) => {
          const service = services?.find(s => s.id === serviceId)
          const serviceName = service?.name || 'Unknown Service'
          acc[serviceName] = (acc[serviceName] || 0) + 1
        })
      }
      return acc
    }, {} as Record<string, number>) || {}

    summary.top_services = Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return {
      patients: patients || [],
      visits: visits || [],
      services: services || [],
      summary,
    }
  } catch (error) {
    console.error('Error fetching report data:', error)
    return {
      patients: [],
      visits: [],
      services: [],
      summary: {
        total_patients: 0,
        total_visits: 0,
        visits_this_month: 0,
        new_patients_this_month: 0,
        patients_by_sex: { male: 0, female: 0, other: 0 },
        visits_by_location: [],
        top_services: [],
      },
    }
  }
}

export default async function ReportsPage() {
  const data = await getReportData()
  return <ReportsDashboard data={data} />
}