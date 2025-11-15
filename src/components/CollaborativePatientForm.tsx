'use client'

import { useState, useEffect } from 'react'
import PatientRegistrationForm from './PatientRegistrationForm'
import VisitForm from './VisitForm'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase-client'
import { Database } from '../types/database'
import { toast } from 'sonner'

type Patient = Database['public']['Tables']['patients']['Row']

interface CollaborativePatientFormProps {
  patientId?: string
  onSuccess?: () => void
}

export default function CollaborativePatientForm({ 
  patientId, 
  onSuccess 
}: CollaborativePatientFormProps) {
  const { user } = useAuth()
  const [existingPatient, setExistingPatient] = useState<Patient | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Load existing patient data if editing
  useEffect(() => {
    if (patientId) {
      loadPatientData()
    }
  }, [patientId])

  const loadPatientData = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single()

      if (error) {
        toast.error('Failed to load patient data')
        console.error('Error loading patient:', error)
        return
      }

      if (data) {
        setExistingPatient(data)
      }
    } catch (error) {
      toast.error('Error loading patient data')
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }



  const handleSuccess = () => {
    toast.success(patientId ? 'Patient updated successfully' : 'Patient registered successfully')
    onSuccess?.()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading patient data...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Patient Registration Form */}
      <div>
        <PatientRegistrationForm
          onSuccess={handleSuccess}
          // Pass existing patient data if editing
          {...(existingPatient && {
            initialData: {
              first_name: existingPatient.first_name,
              last_name: existingPatient.last_name,
              other_names: existingPatient.other_names || undefined,
              dob: existingPatient.dob,
              sex: existingPatient.sex,
              phone: existingPatient.phone || undefined,
              address: existingPatient.address || undefined,
              location_id: existingPatient.location_id,
              emergency_contact_name: existingPatient.emergency_contact_name || undefined,
              emergency_contact_phone: existingPatient.emergency_contact_phone || undefined,
              emergency_contact_relationship: existingPatient.emergency_contact_relationship || undefined,
              consent_given: existingPatient.consent_given,
              screening_category: existingPatient.screening_category || undefined,
              metadata: existingPatient.metadata || {}
            }
          })}
        />
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Patient registration system ready</span>
          </div>
        </div>
      </div>
    </div>
  )
}