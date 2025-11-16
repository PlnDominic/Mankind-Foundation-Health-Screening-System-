// Mankind Foundation Ghana Patient Registration System
// Visit Form Component

'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'
import { visitFormSchema, VisitFormData } from '@/lib/visit-validations'
import { toast } from 'sonner'
import { Patient, Service, Location } from '@/types/database'
import { CalendarIcon, MapPinIcon, StethoscopeIcon, UserIcon } from 'lucide-react'

interface VisitFormProps {
  onSuccess?: () => void
  preSelectedPatient?: string
}

export default function VisitForm({ onSuccess, preSelectedPatient }: VisitFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [patients, setPatients] = useState<Patient[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<VisitFormData>({
    resolver: zodResolver(visitFormSchema),
    defaultValues: {
      patient_id: preSelectedPatient || '',
      services: [],
    },
  })

  const watchPatientId = watch('patient_id')
  const watchServices = watch('services')

  useEffect(() => {
    loadFormData()
  }, [])

  const loadFormData = async () => {
    try {
      // Load patients
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('*')
        .order('first_name', { ascending: true })

      if (patientsError) throw patientsError
      setPatients(patientsData || [])

      // Load services
      const { data: servicesData, error: servicesError } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true })

      if (servicesError) throw servicesError
      setServices(servicesData || [])

      // Load locations
      const { data: locationsData, error: locationsError } = await supabase
        .from('locations')
        .select('*')
        .order('name', { ascending: true })

      if (locationsError) throw locationsError
      setLocations(locationsData || [])

    } catch (error: any) {
      toast.error('Failed to load form data: ' + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: VisitFormData) => {
    setIsSubmitting(true)
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('You must be logged in to create visits')
        return
      }

      // Get staff ID
      const { data: staff } = await supabase
        .from('staff')
        .select('id')
        .eq('auth_uid', user.id)
        .single()

      if (!staff) {
        toast.error('Staff record not found')
        return
      }

      const visitData = {
        patient_id: data.patient_id,
        location_id: data.location_id,
        services: data.services,
        notes: data.notes || null,
        registered_by: staff.id,
      }

      const { error } = await supabase
        .from('visits')
        .insert(visitData)

      if (error) {
        throw error
      }

      toast.success('Visit created successfully!')
      
      if (onSuccess) {
        onSuccess()
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to create visit')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleServiceToggle = (serviceId: string) => {
    const currentServices = watchServices || []
    if (currentServices.includes(serviceId)) {
      setValue('services', currentServices.filter((id: string) => id !== serviceId))
    } else {
      setValue('services', [...currentServices, serviceId])
    }
  }

  const selectedPatient = patients.find(p => p.id === watchPatientId)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading form data...</span>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Patient Selection */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <UserIcon className="h-5 w-5 mr-2" />
          Patient Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="patient_id" className="block text-sm font-medium text-gray-700">
              Select Patient *
            </label>
            <select
              id="patient_id"
              {...register('patient_id')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Choose a patient...</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.patient_ref} - {patient.first_name} {patient.last_name}
                </option>
              ))}
            </select>
            {errors.patient_id && (
              <p className="mt-1 text-sm text-red-600">{errors.patient_id.message}</p>
            )}
          </div>

          {selectedPatient && (
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Selected Patient:</h4>
              <div className="text-sm text-gray-600">
                <p><strong>Name:</strong> {selectedPatient.first_name} {selectedPatient.last_name}</p>
                <p><strong>ID:</strong> {selectedPatient.patient_ref}</p>
                <p><strong>Age:</strong> {selectedPatient.dob ? Math.floor((new Date().getTime() - new Date(selectedPatient.dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : 'N/A'}</p>
                <p><strong>Sex:</strong> {selectedPatient.sex}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Location and Date */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <MapPinIcon className="h-5 w-5 mr-2" />
          Visit Details
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="location_id" className="block text-sm font-medium text-gray-700">
              Location *
            </label>
            <select
              id="location_id"
              {...register('location_id')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select location...</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
            {errors.location_id && (
              <p className="mt-1 text-sm text-red-600">{errors.location_id.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Visit Date
            </label>
            <div className="mt-1 flex items-center px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
              <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-gray-900">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <StethoscopeIcon className="h-5 w-5 mr-2" />
          Services *
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {services.map((service) => (
            <label key={service.id} className="flex items-center">
              <input
                type="checkbox"
                checked={watchServices.includes(service.id)}
                onChange={() => handleServiceToggle(service.id)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">
                {service.name}
                {service.category && (
                  <span className="text-xs text-gray-500 ml-1">({service.category})</span>
                )}
              </span>
            </label>
          ))}
        </div>
        
        {errors.services && (
          <p className="mt-2 text-sm text-red-600">{errors.services.message}</p>
        )}
        
        {watchServices.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-md">
            <p className="text-sm text-blue-800">
              <strong>Selected services:</strong> {watchServices.length} service(s)
            </p>
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Additional Notes
        </h3>
        
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
            Notes
          </label>
          <textarea
            id="notes"
            rows={4}
            {...register('notes')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Add any additional notes about this visit..."
          />
          {errors.notes && (
            <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Creating Visit...' : 'Create Visit'}
        </button>
      </div>
    </form>
  )
}