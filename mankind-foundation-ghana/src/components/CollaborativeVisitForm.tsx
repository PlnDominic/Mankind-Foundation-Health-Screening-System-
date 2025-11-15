'use client'

import { useState, useEffect } from 'react'
import VisitForm from '@/components/VisitForm'
import CollaborativeEditor from './CollaborativeEditor'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Visit } from '@/types/database'
import { toast } from 'sonner'

interface CollaborativeVisitFormProps {
  visitId?: string
  patientId?: string
  onSuccess?: () => void
}

export default function CollaborativeVisitForm({ 
  visitId, 
  patientId,
  onSuccess 
}: CollaborativeVisitFormProps) {
  const { user } = useAuth()
  const [existingVisit, setExistingVisit] = useState<Visit | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showConflictWarning, setShowConflictWarning] = useState(false)
  const [lastModified, setLastModified] = useState<Date | null>(null)

  // Load existing visit data if editing
  useEffect(() => {
    if (visitId) {
      loadVisitData()
    }
  }, [visitId])

  const loadVisitData = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('visits')
        .select(`
          *,
          patients!inner(first_name, last_name, patient_ref)
        `)
        .eq('id', visitId)
        .single()

      if (error) {
        toast.error('Failed to load visit data')
        console.error('Error loading visit:', error)
        return
      }

      if (data) {
        setExistingVisit(data)
        setLastModified(new Date(data.updated_at))
      }
    } catch (error) {
      toast.error('Error loading visit data')
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUserJoin = (user: any) => {
    toast.info(`${user.name} has joined the visit editor`, {
      duration: 3000,
      position: 'top-right'
    })
  }

  const handleUserLeave = (user: any) => {
    toast.info(`${user.name} has left the visit editor`, {
      duration: 3000,
      position: 'top-right'
    })
  }

  const handleDataChange = (change: any) => {
    if (change.type === 'visit' && change.data.id === visitId) {
      const newModifiedDate = new Date(change.data.updated_at)
      
      // Check if data was modified by another user
      if (lastModified && newModifiedDate > lastModified) {
        setShowConflictWarning(true)
        toast.warning('Visit data was modified by another user. Refresh to see changes.', {
          duration: 5000,
          action: {
            label: 'Refresh',
            onClick: () => loadVisitData()
          }
        })
      }
      
      setLastModified(newModifiedDate)
    }
  }

  const handleSuccess = () => {
    toast.success(visitId ? 'Visit updated successfully' : 'Visit created successfully')
    onSuccess?.()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading visit data...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Collaborative Editor Panel */}
      <CollaborativeEditor
        visitId={visitId}
        onUserJoin={handleUserJoin}
        onUserLeave={handleUserLeave}
        onDataChange={handleDataChange}
      />

      {/* Conflict Warning Banner */}
      {showConflictWarning && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Data Conflict Detected</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  This visit record has been modified by another user. 
                  Please refresh the page to see the latest changes before making edits.
                </p>
              </div>
              <div className="mt-4">
                <button
                  onClick={loadVisitData}
                  className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-md hover:bg-yellow-200 transition-colors"
                >
                  Refresh Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visit Form */}
      <div className={`${showConflictWarning ? 'opacity-50 pointer-events-none' : ''}`}>
        <VisitForm
          preSelectedPatient={patientId}
          onSuccess={handleSuccess}
        />
      </div>

      {/* Real-time Activity Feed */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Visit Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Real-time collaboration active</span>
          </div>
          {lastModified && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span>Last modified: {lastModified.toLocaleString()}</span>
            </div>
          )}
          {existingVisit && (
            <>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span>Visit date: {new Date(existingVisit.visit_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                <span>Status: {existingVisit.check_out_time ? 'Completed' : 'Active'}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}