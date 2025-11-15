'use client'

import { useOfflineSync } from '../hooks/useOfflineSync'
import { WifiIcon, WifiOffIcon, RefreshCwIcon, DatabaseIcon, AlertCircleIcon } from 'lucide-react'
import { useState } from 'react'

export default function OfflineStatus() {
  const { isOnline, syncStatus, forceSync } = useOfflineSync()
  const [isSyncing, setIsSyncing] = useState(false)

  const handleForceSync = async () => {
    setIsSyncing(true)
    try {
      await forceSync()
    } catch (error) {
      console.error('Force sync failed:', error)
    } finally {
      setIsSyncing(false)
    }
  }

  const hasPendingSync = syncStatus.pending > 0 || syncStatus.failed > 0

  if (!hasPendingSync && isOnline) {
    return null // Don't show if everything is synced and online
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 rounded-lg shadow-lg border p-4 max-w-sm ${
      isOnline ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
    }`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {isOnline ? (
            <WifiIcon className="h-5 w-5 text-green-600" />
          ) : (
            <WifiOffIcon className="h-5 w-5 text-red-600" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className={`text-sm font-medium ${
              isOnline ? 'text-green-800' : 'text-red-800'
            }`}>
              {isOnline ? 'Online' : 'Offline Mode'}
            </p>
            
            {hasPendingSync && isOnline && (
              <button
                onClick={handleForceSync}
                disabled={isSyncing}
                className="ml-2 p-1 rounded-md hover:bg-white hover:bg-opacity-50 transition-colors"
                title="Force sync now"
              >
                <RefreshCwIcon className={`h-4 w-4 ${
                  isOnline ? 'text-green-600' : 'text-red-600'
                } ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
          
          <div className="mt-1 text-xs space-y-1">
            {!isOnline && (
              <p className="text-red-700">
                Changes will be saved locally and synced when connection is restored.
              </p>
            )}
            
            {syncStatus.pending > 0 && (
              <div className="flex items-center space-x-2">
                <DatabaseIcon className="h-3 w-3" />
                <span>{syncStatus.pending} pending sync</span>
              </div>
            )}
            
            {syncStatus.failed > 0 && (
              <div className="flex items-center space-x-2">
                <AlertCircleIcon className="h-3 w-3" />
                <span>{syncStatus.failed} failed sync</span>
              </div>
            )}
            
            {syncStatus.completed > 0 && isOnline && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>{syncStatus.completed} synced</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Progress indicator for syncing */}
      {isSyncing && (
        <div className="mt-3">
          <div className="bg-white bg-opacity-50 rounded-full h-1">
            <div className="bg-blue-500 h-1 rounded-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
          <p className="text-xs text-gray-600 mt-1">Syncing data...</p>
        </div>
      )}
    </div>
  )
}