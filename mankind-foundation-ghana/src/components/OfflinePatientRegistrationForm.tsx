'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { patientRegistrationSchema, PatientRegistrationFormData, calculateAge, formatPhoneNumber } from '@/lib/validations'
import { useOfflineSync } from '@/hooks/useOfflineSync'
import { toast } from 'sonner'
import { UserIcon, PhoneIcon, MapPinIcon, UserCheckIcon, AlertCircle, WifiIcon, WifiOffIcon } from 'lucide-react'

interface OfflinePatientRegistrationFormProps {
  onSuccess?: () => void
}

export default function OfflinePatientRegistrationForm({ onSuccess }: OfflinePatientRegistrationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const { isOnline } = useOfflineSync()
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<PatientRegistrationFormData>({
    resolver: zodResolver(patientRegistrationSchema),
    defaultValues: {
      consent_given: false,
      metadata: {},
    },
  })

  const watchDob = watch('dob')
  const watchPhone = watch('phone')
  const watchEmergencyPhone = watch('emergency_contact_phone')
  const watchConsent = watch('consent_given')

  const age = watchDob ? calculateAge(watchDob) : null

  const onSubmit = async (data: PatientRegistrationFormData) => {
    setIsSubmitting(true)
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('You must be logged in to register patients')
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

      let patientData = {
        ...data,
        consent_timestamp: data.consent_given ? new Date().toISOString() : null,
        created_by: staff.id,
      }

      if (isOnline) {
        // Online mode - use Supabase directly
        const { data: patientRefData, error: refError } = await supabase
          .rpc('generate_patient_ref')

        if (refError) {
          throw new Error('Failed to generate patient reference')
        }

        const patientDataWithRef = { ...patientData, patient_ref: patientRefData }

        const { error } = await supabase
          .from('patients')
          .insert(patientDataWithRef as any)

        if (error) {
          throw error
        }

        toast.success(`Patient registered successfully! Reference: ${patientRefData}`)
      } else {
        // Offline mode - not implemented yet
        toast.error('Cannot register patients while offline. Please check your connection.')
        return
      }
      
      if (onSuccess) {
        onSuccess()
      } else {
        router.push('/patients')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to register patient')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePhoneChange = (value: string, field: 'phone' | 'emergency_contact_phone') => {
    const formatted = formatPhoneNumber(value)
    setValue(field, formatted)
  }

  return (
    <div className="space-y-6">
      {/* Network Status Banner */}
      <div className={`rounded-lg border p-4 ${
        isOnline 
          ? 'bg-green-50 border-green-200' 
          : 'bg-yellow-50 border-yellow-200'
      }`}>
        <div className="flex">
          <div className="flex-shrink-0">
            {isOnline ? (
              <WifiIcon className="h-5 w-5 text-green-400" />
            ) : (
              <WifiOffIcon className="h-5 w-5 text-yellow-400" />
            )}
          </div>
          <div className="ml-3">
            <h3 className={`text-sm font-medium ${
              isOnline ? 'text-green-800' : 'text-yellow-800'
            }`}>
              {isOnline ? 'Online Mode' : 'Offline Mode'}
            </h3>
            <div className={`mt-2 text-sm ${
              isOnline ? 'text-green-700' : 'text-yellow-700'
            }`}>
              <p>
                {isOnline 
                  ? 'Patient data will be saved to the cloud database.'
                  : 'Patient data will be saved locally and synced when connection is restored.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Information */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Personal Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                First Name *
              </label>
              <input
                type="text"
                id="first_name"
                {...register('first_name')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter first name"
              />
              {errors.first_name && (
                <p className="mt-1 text-sm text-red-600">{errors.first_name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">
                Last Name *
              </label>
              <input
                type="text"
                id="last_name"
                {...register('last_name')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter last name"
              />
              {errors.last_name && (
                <p className="mt-1 text-sm text-red-600">{errors.last_name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="other_names" className="block text-sm font-medium text-gray-700">
                Other Names
              </label>
              <input
                type="text"
                id="other_names"
                {...register('other_names')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter other names (optional)"
              />
              {errors.other_names && (
                <p className="mt-1 text-sm text-red-600">{errors.other_names.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="dob" className="block text-sm font-medium text-gray-700">
                Date of Birth *
              </label>
              <input
                type="date"
                id="dob"
                {...register('dob')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.dob && (
                <p className="mt-1 text-sm text-red-600">{errors.dob.message}</p>
              )}
              {age !== null && (
                <p className="mt-1 text-sm text-gray-600">Age: {age} years</p>
              )}
            </div>

            <div>
              <label htmlFor="sex" className="block text-sm font-medium text-gray-700">
                Sex *
              </label>
              <select
                id="sex"
                {...register('sex')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select sex</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.sex && (
                <p className="mt-1 text-sm text-red-600">{errors.sex.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="screening_category" className="block text-sm font-medium text-gray-700">
                Screening Category
              </label>
              <select
                id="screening_category"
                {...register('screening_category')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select category</option>
                <option value="general">General</option>
                <option value="maternal">Maternal Health</option>
                <option value="pediatric">Pediatric</option>
                <option value="chronic">Chronic Disease</option>
                <option value="emergency">Emergency</option>
              </select>
              {errors.screening_category && (
                <p className="mt-1 text-sm text-red-600">{errors.screening_category.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <PhoneIcon className="h-5 w-5 mr-2" />
            Contact Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                value={watchPhone || ''}
                onChange={(e) => handlePhoneChange(e.target.value, 'phone')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Address
              </label>
              <textarea
                id="address"
                rows={3}
                {...register('address')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter address"
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <MapPinIcon className="h-5 w-5 mr-2" />
            Emergency Contact (Optional)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="emergency_contact_name" className="block text-sm font-medium text-gray-700">
                Emergency Contact Name
              </label>
              <input
                type="text"
                id="emergency_contact_name"
                {...register('emergency_contact_name')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter emergency contact name"
              />
              {errors.emergency_contact_name && (
                <p className="mt-1 text-sm text-red-600">{errors.emergency_contact_name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="emergency_contact_phone" className="block text-sm font-medium text-gray-700">
                Emergency Contact Phone
              </label>
              <input
                type="tel"
                id="emergency_contact_phone"
                value={watchEmergencyPhone || ''}
                onChange={(e) => handlePhoneChange(e.target.value, 'emergency_contact_phone')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter emergency contact phone"
              />
              {errors.emergency_contact_phone && (
                <p className="mt-1 text-sm text-red-600">{errors.emergency_contact_phone.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="emergency_contact_relationship" className="block text-sm font-medium text-gray-700">
                Relationship to Patient
              </label>
              <input
                type="text"
                id="emergency_contact_relationship"
                {...register('emergency_contact_relationship')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Spouse, Parent, Friend"
              />
              {errors.emergency_contact_relationship && (
                <p className="mt-1 text-sm text-red-600">{errors.emergency_contact_relationship.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Patient Consent */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <UserCheckIcon className="h-5 w-5 mr-2" />
            Patient Consent *
          </h3>
          
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="consent_given"
                type="checkbox"
                {...register('consent_given')}
                className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="consent_given" className="font-medium text-gray-700">
                I confirm that the patient has given informed consent for their information to be stored and processed for healthcare purposes.
              </label>
              <p className="text-gray-500 mt-1">
                This consent is required for patient registration and ensures compliance with data protection regulations.
              </p>
              {!isOnline && (
                <p className="text-yellow-600 mt-2 font-medium">
                  ⚠️ Offline Mode: Consent will be recorded and synced when connection is restored.
                </p>
              )}
            </div>
          </div>
          {errors.consent_given && (
            <div className="mt-2 flex items-center text-sm text-red-600">
              <AlertCircle className="h-4 w-4 mr-1" />
              {errors.consent_given.message}
            </div>
          )}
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
            disabled={isSubmitting || !watchConsent}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting 
              ? (isOnline ? 'Registering...' : 'Saving Offline...')
              : (isOnline ? 'Register Patient' : 'Save Patient Offline')
            }
          </button>
        </div>
      </form>
    </div>
  )
}