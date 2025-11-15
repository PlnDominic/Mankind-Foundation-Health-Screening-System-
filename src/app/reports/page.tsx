// Mankind Foundation Ghana Patient Registration System
// Reports Page

import { createServerSupabaseClient } from '../../lib/supabase-server'
import { Patient, Visit, Service } from '../../types/database'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { DownloadIcon, CalendarIcon, UsersIcon, ChartBarIcon } from 'lucide-react'

interface ReportData {
  patients: Patient[]
  visits: Visit[]
  services: Service[]
  summary: {
    total_patients: number
    total_visits: number
    visits_this_month: number
    new_patients_this_month: number
    patients_by_sex: { male: number; female: number; other: number }
    visits_by_location: { name: string; count: number }[]
    top_services: { name: string; count: number }[]
  }
}

async function getReportData(): Promise<ReportData> {
  const supabase = createServerSupabaseClient()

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
        locations(name)
      `)
      .gte('visit_date', sixMonthsAgo.toISOString().split('T')[0])

    // Get all services
    const { data: services } = await supabase
      .from('services')
      .select('*')

    // Calculate summary statistics
    const thisMonth = new Date().toISOString().slice(0, 7) // YYYY-MM format
    const today = new Date().toISOString().split('T')[0]

    const summary = {
      total_patients: patients?.length || 0,
      total_visits: visits?.length || 0,
      visits_this_month: visits?.filter(v => v.visit_date.startsWith(thisMonth)).length || 0,
      new_patients_this_month: patients?.filter(p => p.created_at.startsWith(thisMonth)).length || 0,
      patients_by_sex: {
        male: patients?.filter(p => p.sex === 'male').length || 0,
        female: patients?.filter(p => p.sex === 'female').length || 0,
        other: patients?.filter(p => p.sex === 'other').length || 0,
      },
      visits_by_location: [],
      top_services: [],
    }

    // Calculate visits by location
    const locationCounts = visits?.reduce((acc, visit) => {
      const locationName = visit.locations?.name || 'Unknown'
      acc[locationName] = (acc[locationName] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    summary.visits_by_location = Object.entries(locationCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    // Calculate top services
    const serviceCounts = visits?.reduce((acc, visit) => {
      if (Array.isArray(visit.services)) {
        visit.services.forEach(serviceId => {
          const service = services?.find(s => s.id === serviceId)
          const serviceName = service?.name || 'Unknown Service'
          acc[serviceName] = (acc[serviceName] || 0) + 1
        })
      }
      return acc
    }, {} as Record<string, number>) || {}

    summary.top_services = Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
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

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899']

export default async function ReportsPage() {
  const data = await getReportData()

  // Prepare chart data
  const sexDistributionData = [
    { name: 'Male', value: data.summary.patients_by_sex.male },
    { name: 'Female', value: data.summary.patients_by_sex.female },
    { name: 'Other', value: data.summary.patients_by_sex.other },
  ]

  const visitsByLocationData = data.summary.visits_by_location.slice(0, 10)
  const topServicesData = data.summary.top_services.slice(0, 10)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-600 mt-1">
            Comprehensive analytics and reporting for Mankind Foundation Ghana
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <DownloadIcon className="h-4 w-4 mr-2" />
            Export CSV
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
            <DownloadIcon className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <UsersIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Patients</p>
              <p className="text-2xl font-bold text-gray-900">{data.summary.total_patients}</p>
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
              <p className="text-2xl font-bold text-gray-900">{data.summary.total_visits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <CalendarIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Visits This Month</p>
              <p className="text-2xl font-bold text-gray-900">{data.summary.visits_this_month}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <UsersIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">New Patients This Month</p>
              <p className="text-2xl font-bold text-gray-900">{data.summary.new_patients_this_month}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender Distribution */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Patient Gender Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sexDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sexDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Visits by Location */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Visits by Location</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visitsByLocationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Services */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Top 10 Services</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topServicesData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Bar dataKey="count" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Patients */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Patients</h3>
          <div className="space-y-3">
            {data.patients.slice(0, 10).map((patient) => (
              <div key={patient.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {patient.first_name} {patient.last_name}
                  </p>
                  <p className="text-xs text-gray-500">{patient.patient_ref}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-900">{patient.sex}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(patient.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Visits */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Visits</h3>
          <div className="space-y-3">
            {data.visits.slice(0, 10).map((visit) => (
              <div key={visit.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {visit.patients?.first_name} {visit.patients?.last_name}
                  </p>
                  <p className="text-xs text-gray-500">{visit.locations?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-900">
                    {new Date(visit.visit_date).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {visit.check_out_time ? 'Completed' : 'Active'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}