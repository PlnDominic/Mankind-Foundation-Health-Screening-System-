'use client'

import { useState, useEffect } from 'react'
import { useRealtime } from '../hooks/useRealtime'
import { useAuth } from '../hooks/useAuth'
import { User } from 'lucide-react'

interface CollaborativeEditorProps {
  patientId?: string
  visitId?: string
  onUserJoin?: (user: any) => void
  onUserLeave?: (user: any) => void
  onDataChange?: (data: any) => void
}

interface OnlineUser {
  user_id: string
  name: string
  role: string
  online_at: string
  editing?: boolean
}

export default function CollaborativeEditor({
  patientId,
  visitId,
  onUserJoin,
  onUserLeave,
  onDataChange
}: CollaborativeEditorProps) {
  const { user } = useAuth()
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
  const [isEditing, setIsEditing] = useState(false)
  
  const channelName = patientId ? `patient:${patientId}` : visitId ? `visit:${visitId}` : 'general'
  
  const realtime = useRealtime({
    onPatientUpdate: (patient) => {
      if (patientId && patient.id === patientId) {
        onDataChange?.({ type: 'patient', data: patient })
      }
    },
    onVisitUpdate: (visit) => {
      if (visitId && visit.id === visitId) {
        onDataChange?.({ type: 'visit', data: visit })
      }
    }
  })

  useEffect(() => {
    if (!user) return

    // Subscribe to presence for collaborative awareness
    const presenceChannel = realtime.subscribeToPresence(
      channelName,
      user.id,
      {
        name: user.email?.split('@')[0] || 'Unknown User',
        role: user.user_metadata?.role || 'user',
        editing: isEditing
      }
    )

    // Subscribe to patient or visit changes
    if (patientId) {
      realtime.subscribeToPatient(patientId)
    }

    // Set up presence event handlers
    presenceChannel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
      const newUsers = newPresences.map((presence: any) => ({
        user_id: presence.user_id,
        name: presence.name,
        role: presence.role,
        online_at: presence.online_at,
        editing: presence.editing || false
      }))
      
      setOnlineUsers(prev => {
        const updated = [...prev]
        newUsers.forEach((newUser: OnlineUser) => {
          if (!updated.find(u => u.user_id === newUser.user_id)) {
            updated.push(newUser)
            onUserJoin?.(newUser)
          }
        })
        return updated
      })
    })

    presenceChannel.on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
      const leftUserIds = leftPresences.map((presence: any) => presence.user_id)
      
      setOnlineUsers(prev => {
        const remaining = prev.filter(user => !leftUserIds.includes(user.user_id))
        leftUserIds.forEach((userId: string) => {
          const leftUser = prev.find(u => u.user_id === userId)
          if (leftUser) {
            onUserLeave?.(leftUser)
          }
        })
        return remaining
      })
    })

    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState()
      const users: OnlineUser[] = []
      
      Object.values(state).forEach((presences: any) => {
        presences.forEach((presence: any) => {
          if (presence.user_id !== user.id) {
            users.push({
              user_id: presence.user_id,
              name: presence.name,
              role: presence.role,
              online_at: presence.online_at,
              editing: presence.editing || false
            })
          }
        })
      })
      
      setOnlineUsers(users)
    })

    return () => {
      realtime.unsubscribe(channelName)
      realtime.unsubscribe(`presence:${channelName}`)
      if (patientId) {
        realtime.unsubscribe(`patient:${patientId}`)
      }
    }
  }, [user, patientId, visitId, channelName, isEditing])

  const handleStartEditing = () => {
    setIsEditing(true)
    // Broadcast editing status to other users
    realtime.broadcastChange(channelName, 'user_editing', {
      user_id: user?.id,
      editing: true,
      timestamp: new Date().toISOString()
    })
  }

  const handleStopEditing = () => {
    setIsEditing(false)
    // Broadcast editing status to other users
    realtime.broadcastChange(channelName, 'user_editing', {
      user_id: user?.id,
      editing: false,
      timestamp: new Date().toISOString()
    })
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800'
      case 'clinician':
        return 'bg-blue-100 text-blue-800'
      case 'data_entry':
        return 'bg-green-100 text-green-800'
      case 'supervisor':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (!user) return null

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Collaborative Editing</h3>
        <div className="flex items-center space-x-2">
          {isEditing ? (
            <button
              onClick={handleStopEditing}
              className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
            >
              Stop Editing
            </button>
          ) : (
            <button
              onClick={handleStartEditing}
              className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
            >
              Start Editing
            </button>
          )}
        </div>
      </div>

      {/* Online Users */}
      {onlineUsers.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Online Users ({onlineUsers.length})</h4>
          <div className="space-y-2">
            {onlineUsers.map((onlineUser) => (
              <div key={onlineUser.user_id} className="flex items-center space-x-2">
                <div className="relative">
                  <User className="h-4 w-4 text-gray-500" />
                  <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-green-400 rounded-full"></div>
                </div>
                <span className="text-sm text-gray-700">{onlineUser.name}</span>
                <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(onlineUser.role)}`}>
                  {onlineUser.role}
                </span>
                {onlineUser.editing && (
                  <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                    Editing
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collaboration Status */}
      <div className="border-t pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            {isEditing ? 'You are currently editing' : 'Viewing mode'}
          </span>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              onlineUsers.length > 0 ? 'bg-green-400' : 'bg-gray-300'
            }`}></div>
            <span className="text-xs text-gray-500">
              {onlineUsers.length > 0 ? 'Connected' : 'Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Conflict Warning */}
      {onlineUsers.filter(u => u.editing).length > 1 && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Potential Editing Conflict</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Multiple users are currently editing. Your changes may conflict with others.
                  Consider coordinating with your team.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}