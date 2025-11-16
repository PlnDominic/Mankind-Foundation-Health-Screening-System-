// Mankind Foundation Ghana Patient Registration System
// Dashboard Page

import { createServerSupabaseClient } from '../../lib/supabase-server'
import { DashboardStats } from '../../types/database'
import { 
  UsersIcon, 
  CalendarIcon, 
  ChartBarIcon,
  ClockIcon
} from 'lucide-react'

function formatTime(value: string | null | undefined) {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createServerSupabaseClient()

  try {
    // Get total patients
    const { count: totalPatients } = await supabase
      .from('patients')
      .select('*', { count: 'exact', head: true })

    // Get total visits
    const { count: totalVisits } = await supabase
      .from('visits')
      .select('*', { count: 'exact', head: true })

    // Get visits today
    const today = new Date().toISOString().split('T')[0]
    const { count: visitsToday } = await supabase
      .from('visits')
      .select('*', { count: 'exact', head: true })
      .eq('visit_date', today)

    // Get patients by sex
    const { data: patientsBySex } = await supabase
      .from('patients')
      .select('sex')

    const sexCounts = {
      male: 0,
      female: 0,
      other: 0,
    }

    patientsBySex?.forEach(patient => {
      if (patient.sex === 'male') sexCounts.male++
      else if (patient.sex === 'female') sexCounts.female++
      else sexCounts.other++
    })

    // Get visits by location
    const { data: visitsByLocation } = await supabase
      .from('visits')
      .select(`
        location_id,
        location:locations(name)
      `)
      .eq('visit_date', today)

    const locationCounts = visitsByLocation?.reduce((acc, visit) => {
      const location = visit.location as unknown as { name: string } | null
      const locationName = location?.name || 'Unknown'
      acc[locationName] = (acc[locationName] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    const visitsByLocationData = Object.entries(locationCounts).map(([location_name, visit_count]) => ({
      location_name,
      visit_count,
    }))

    // Get recent visits
    const { data: recentVisits } = await supabase
      .from('visits')
      .select(`
        *,
        patient:patients(first_name, last_name, patient_ref),
        location:locations(name),
        registered_by_staff:staff(name)
      `)
      .order('check_in_time', { ascending: false })
      .limit(5)

    return {
      total_patients: totalPatients || 0,
      total_visits: totalVisits || 0,
      visits_today: visitsToday || 0,
      patients_by_sex: sexCounts,
      visits_by_location: visitsByLocationData,
      recent_visits: recentVisits || [],
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      total_patients: 0,
      total_visits: 0,
      visits_today: 0,
      patients_by_sex: { male: 0, female: 0, other: 0 },
      visits_by_location: [],
      recent_visits: [],
    }
  }
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <UsersIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Patients</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_patients}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CalendarIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Visits</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_visits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <ClockIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Visits Today</p>
              <p className="text-2xl font-bold text-gray-900">{stats.visits_today}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ChartBarIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Today</p>
              <p className="text-2xl font-bold text-gray-900">{stats.recent_visits.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender Distribution */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Patient Demographics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Male</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(stats.patients_by_sex.male / Math.max(stats.total_patients, 1)) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{stats.patients_by_sex.male}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Female</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-pink-600 h-2 rounded-full" 
                    style={{ width: `${(stats.patients_by_sex.female / Math.max(stats.total_patients, 1)) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{stats.patients_by_sex.female}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Other</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-gray-600 h-2 rounded-full" 
                    style={{ width: `${(stats.patients_by_sex.other / Math.max(stats.total_patients, 1)) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{stats.patients_by_sex.other}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Visits */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Visits</h3>
          <div className="space-y-3">
            {stats.recent_visits.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No recent visits</p>
            ) : (
              stats.recent_visits.map((visit) => {
                const patient = visit.patient
                const location = visit.location
                const registeredByStaff = visit.registered_by_staff
                
                return (
                  <div key={visit.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {patient?.first_name} {patient?.last_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {patient?.patient_ref} • {location?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {formatTime(visit.check_in_time)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {registeredByStaff?.name}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a
            href="/patients/new"
            className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <div className="text-center">
              <UsersIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-900">Register New Patient</span>
            </div>
          </a>
          
          <a
            href="/visits/new"
            className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
          >
            <div className="text-center">
              <CalendarIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-900">New Visit</span>
            </div>
          </a>
          
          <a
            href="/patients"
            className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
          >
            <div className="text-center">
              <UsersIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-900">View Patients</span>
            </div>
          </a>
          
          <a
            href="/reports"
            className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
          >
            <div className="text-center">
              <ChartBarIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-900">View Reports</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}