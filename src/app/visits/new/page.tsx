// Mankind Foundation Ghana Patient Registration System
// New Visit Page

import VisitForm from '@/components/VisitForm'
import { ArrowLeftIcon, CalendarPlusIcon } from 'lucide-react'
import Link from 'next/link'

export default function NewVisitPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href="/visits"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Visits
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <CalendarPlusIcon className="h-6 w-6 text-blue-600 mr-3" />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Create New Visit
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Record a new patient visit with services and notes.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <VisitForm />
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
              Visit Registration Guidelines
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Select the correct patient from the dropdown list</li>
                <li>Choose the appropriate location where services are being provided</li>
                <li>Select all services that will be provided during this visit</li>
                <li>Add any relevant notes about the patient's condition or treatment</li>
                <li>Check-out time will be recorded when the visit is completed</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}