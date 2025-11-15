// Mankind Foundation Ghana Patient Registration System
// Edit Patient Page

import CollaborativePatientForm from '@/components/CollaborativePatientForm'
import { ArrowLeftIcon, UserIcon } from 'lucide-react'
import Link from 'next/link'

interface EditPatientPageProps {
  params: {
    id: string
  }
}

export default function EditPatientPage({ params }: EditPatientPageProps) {
  const { id } = params

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href={`/patients/${id}`}
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Patient
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <UserIcon className="h-6 w-6 text-blue-600 mr-3" />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Edit Patient Record
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Update patient information. Changes are synchronized in real-time with other users.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <CollaborativePatientForm 
            patientId={id}
            onSuccess={() => {
              // Redirect to patient detail page after successful edit
              window.location.href = `/patients/${id}`
            }}
          />
        </div>
      </div>

      {/* Real-time Collaboration Info */}
      <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">
              Real-time Collaboration Active
            </h3>
            <div className="mt-2 text-sm text-green-700">
              <p>
                This patient record supports real-time collaborative editing. 
                Multiple team members can view and edit simultaneously with automatic conflict detection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}