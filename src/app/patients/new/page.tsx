// Mankind Foundation Ghana Patient Registration System
// New Patient Registration Page

import CollaborativePatientForm from '@/components/CollaborativePatientForm'
import { ArrowLeftIcon, UserPlusIcon } from 'lucide-react'
import Link from 'next/link'

export default function NewPatientPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href="/patients"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Patients
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <UserPlusIcon className="h-6 w-6 text-blue-600 mr-3" />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Register New Patient
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Enter patient information to create a new record in the system.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <CollaborativePatientForm />
        </div>
      </div>

      {/* Information Card */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Patient Consent Required
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Patient consent is mandatory for registration. Ensure the patient understands 
                how their information will be used and stored in accordance with data protection 
                regulations and Mankind Foundation Ghana policies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}