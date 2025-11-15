// Mankind Foundation Ghana Patient Registration System
// Offline Sync Manager

import Dexie from 'dexie'
import { useState, useEffect } from 'react'

export interface SyncQueueItem {
  id?: number
  table: string
  operation: 'insert' | 'update' | 'delete'
  data: any
  timestamp: Date
  synced: boolean
}

export class NetworkStatus {
  private isOnline: boolean = true
  private listeners: Array<(online: boolean) => void> = []

  constructor() {
    this.updateOnlineStatus()
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.updateOnlineStatus())
      window.addEventListener('offline', () => this.updateOnlineStatus())
    }
  }

  private updateOnlineStatus() {
    const wasOnline = this.isOnline
    this.isOnline = navigator.onLine
    
    if (wasOnline !== this.isOnline) {
      this.listeners.forEach(listener => listener(this.isOnline))
    }
  }

  onStatusChange(listener: (online: boolean) => void) {
    this.listeners.push(listener)
    return () => {
      const index = this.listeners.indexOf(listener)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  getStatus() {
    return this.isOnline
  }
}

export class SyncManager {
  private isSyncing: boolean = false
  private syncInterval: NodeJS.Timeout | null = null
  private db: Dexie

  constructor() {
    this.db = new Dexie('MankindFoundationSync')
    this.db.version(1).stores({
      syncQueue: '++id, table, operation, data, timestamp, synced',
      patients: 'id, first_name, last_name, dob, sex, phone, address, location_id, created_at, updated_at',
      visits: 'id, patient_id, visit_date, check_in_time, check_out_time, services, notes, created_at, updated_at'
    })
  }

  async addToSyncQueue(table: string, operation: 'insert' | 'update' | 'delete', data: any) {
    await (this.db as any).syncQueue.add({
      table,
      operation,
      data,
      timestamp: new Date(),
      synced: false
    })
  }

  async syncAll(): Promise<void> {
    if (this.isSyncing || !navigator.onLine) return

    this.isSyncing = true
    try {
      const unsyncedItems = await (this.db as any).syncQueue.where('synced').equals(false).toArray()
      
      for (const item of unsyncedItems) {
        try {
          // Simulate sync operation
          await this.syncItem(item)
          await (this.db as any).syncQueue.update(item.id, { synced: true })
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error)
        }
      }
    } finally {
      this.isSyncing = false
    }
  }

  private async syncItem(item: SyncQueueItem): Promise<void> {
    // This is a placeholder for actual sync logic
    // In a real implementation, this would make API calls to Supabase
    console.log(`Syncing ${item.operation} operation for ${item.table} table`)
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  startAutoSync(intervalMs: number = 30000) {
    this.stopAutoSync()
    this.syncInterval = setInterval(() => {
      this.syncAll()
    }, intervalMs)
  }

  stopAutoSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }

  async getOfflinePatients() {
    return await (this.db as any).patients.toArray()
  }

  async getOfflineVisits() {
    return await (this.db as any).visits.toArray()
  }

  async saveOfflinePatient(patient: any) {
    await (this.db as any).patients.put(patient)
  }

  async saveOfflineVisit(visit: any) {
    await (this.db as any).visits.put(visit)
  }

  async getSyncStatus() {
    const total = await (this.db as any).syncQueue.count()
    const pending = await (this.db as any).syncQueue.where('synced').equals(false).count()
    const completed = await (this.db as any).syncQueue.where('synced').equals(true).count()

    return {
      total,
      pending,
      failed: 0, // Simple implementation - no failed tracking
      completed,
      isOnline: navigator.onLine
    }
  }
}

// Create singleton instances
export const networkStatus = new NetworkStatus()

// Hook for using offline sync in React components
export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(networkStatus.getStatus())
  const [syncStatus, setSyncStatus] = useState({
    total: 0,
    pending: 0,
    failed: 0,
    completed: 0
  })

  useEffect(() => {
    // Listen for network status changes
    const unsubscribe = networkStatus.onStatusChange((online) => {
      setIsOnline(online)
    })

    // Update sync status periodically
    const interval = setInterval(async () => {
      try {
        const syncManager = new SyncManager()
        const status = await syncManager.getSyncStatus()
        setSyncStatus(status)
      } catch (error) {
        console.error('Error getting sync status:', error)
      }
    }, 5000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])

  const forceSync = async () => {
    if (networkStatus.getStatus()) {
      try {
        const syncManager = new SyncManager()
        await syncManager.syncAll()
      } catch (error) {
        console.error('Error forcing sync:', error)
      }
    }
  }

  const savePatientOffline = async (patient: any) => {
    try {
      const syncManager = new SyncManager()
      await syncManager.saveOfflinePatient(patient)
    } catch (error) {
      console.error('Error saving patient offline:', error)
    }
  }

  const saveVisitOffline = async (visit: any) => {
    try {
      const syncManager = new SyncManager()
      await syncManager.saveOfflineVisit(visit)
    } catch (error) {
      console.error('Error saving visit offline:', error)
    }
  }

  const getOfflinePatients = async () => {
    try {
      const syncManager = new SyncManager()
      return await syncManager.getOfflinePatients()
    } catch (error) {
      console.error('Error getting offline patients:', error)
      return []
    }
  }

  const getOfflineVisits = async () => {
    try {
      const syncManager = new SyncManager()
      return await syncManager.getOfflineVisits()
    } catch (error) {
      console.error('Error getting offline visits:', error)
      return []
    }
  }

  return {
    isOnline,
    syncStatus,
    forceSync,
    savePatientOffline,
    saveVisitOffline,
    getOfflinePatients,
    getOfflineVisits
  }
}