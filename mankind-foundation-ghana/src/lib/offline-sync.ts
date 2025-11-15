import Dexie, { Table } from 'dexie'
import { supabase } from './supabase-client'
import { useState, useEffect } from 'react'

// Define the offline database schema
export interface OfflinePatient {
  id?: number
  patient_ref?: string
  first_name: string
  last_name: string
  other_names?: string
  dob: string
  sex: 'male' | 'female' | 'other'
  phone?: string
  address?: string
  location_id: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  emergency_contact_relationship?: string
  consent_given: boolean
  screening_category?: string
  metadata?: any
  sync_status: 'pending' | 'synced' | 'error'
  created_at: string
  updated_at: string
  sync_error?: string
}

export interface OfflineVisit {
  id?: number
  patient_id: string
  visit_date: string
  check_in_time: string
  check_out_time?: string
  services: string[]
  notes?: string
  location_id: string
  staff_notes?: string
  sync_status: 'pending' | 'synced' | 'error'
  created_at: string
  updated_at: string
  sync_error?: string
}

export interface SyncQueueItem {
  id?: number
  type: 'patient' | 'visit' | 'patient_update' | 'visit_update'
  data: any
  status: 'pending' | 'processing' | 'completed' | 'failed'
  retry_count: number
  max_retries: number
  created_at: string
  last_attempt?: string
  error_message?: string
}

class OfflineDatabase extends Dexie {
  patients!: Table<OfflinePatient>
  visits!: Table<OfflineVisit>
  sync_queue!: Table<SyncQueueItem>

  constructor() {
    super('MankindFoundationOfflineDB')
    this.version(1).stores({
      patients: '++id, patient_ref, first_name, last_name, sync_status, created_at',
      visits: '++id, patient_id, visit_date, sync_status, created_at',
      sync_queue: '++id, type, status, created_at, last_attempt'
    })
  }
}

// Create singleton instance
export const offlineDB = new OfflineDatabase()

// Network status monitoring
export class NetworkStatus {
  private isOnline: boolean = true
  private listeners: Array<(online: boolean) => void> = []

  constructor() {
    this.updateOnlineStatus()
    window.addEventListener('online', () => this.updateOnlineStatus())
    window.addEventListener('offline', () => this.updateOnlineStatus())
  }

  private updateOnlineStatus() {
    const wasOnline = this.isOnline
    this.isOnline = navigator.onLine
    
    if (wasOnline !== this.isOnline) {
      this.listeners.forEach(listener => listener(this.isOnline))
      
      if (this.isOnline) {
        // Trigger sync when coming back online
        this.triggerSync()
      }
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

  getStatus(): boolean {
    return this.isOnline
  }

  private async triggerSync() {
    console.log('Network restored - triggering sync')
    await syncManager.processSyncQueue()
  }
}

// Sync manager
export class SyncManager {
  private isSyncing: boolean = false
  private syncInterval: NodeJS.Timeout | null = null
  private readonly SYNC_INTERVAL_MS = 30000 // 30 seconds
  private readonly MAX_RETRY_COUNT = 3

  constructor() {
    this.startPeriodicSync()
  }

  private startPeriodicSync() {
    this.syncInterval = setInterval(async () => {
      if (networkStatus.getStatus() && !this.isSyncing) {
        await this.processSyncQueue()
      }
    }, this.SYNC_INTERVAL_MS)
  }

  async processSyncQueue() {
    if (this.isSyncing) return
    
    this.isSyncing = true
    console.log('Processing sync queue...')

    try {
      // Get pending items ordered by creation date
      const pendingItems = await offlineDB.sync_queue
        .where('status')
        .equals('pending')
        .or('status')
        .equals('failed')
        .and(item => item.retry_count < this.MAX_RETRY_COUNT)
        .toArray()

      console.log(`Found ${pendingItems.length} items to sync`)

      for (const item of pendingItems) {
        await this.processSyncItem(item)
      }
    } catch (error) {
      console.error('Error processing sync queue:', error)
    } finally {
      this.isSyncing = false
    }
  }

  private async processSyncItem(item: SyncQueueItem) {
    try {
      // Mark as processing
      await offlineDB.sync_queue.update(item.id!, {
        status: 'processing',
        last_attempt: new Date().toISOString()
      })

      let result: any

      switch (item.type) {
        case 'patient':
          result = await this.syncPatient(item.data)
          break
        case 'visit':
          result = await this.syncVisit(item.data)
          break
        case 'patient_update':
          result = await this.syncPatientUpdate(item.data)
          break
        case 'visit_update':
          result = await this.syncVisitUpdate(item.data)
          break
        default:
          throw new Error(`Unknown sync type: ${item.type}`)
      }

      if (result.error) {
        throw new Error(result.error.message)
      }

      // Mark as completed
      await offlineDB.sync_queue.update(item.id!, {
        status: 'completed',
        last_attempt: new Date().toISOString()
      })

      console.log(`Successfully synced ${item.type} ${item.id}`)

    } catch (error) {
      console.error(`Error syncing ${item.type} ${item.id}:`, error)
      
      // Update retry count and mark as failed
      await offlineDB.sync_queue.update(item.id!, {
        status: 'failed',
        retry_count: item.retry_count + 1,
        last_attempt: new Date().toISOString(),
        error_message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }

  private async syncPatient(patientData: any) {
    // Generate patient reference if not exists
    if (!patientData.patient_ref) {
      const { data: refData } = await supabase.rpc('generate_patient_reference')
      patientData.patient_ref = refData
    }

    return await supabase.from('patients').insert(patientData).select().single()
  }

  private async syncVisit(visitData: any) {
    return await supabase.from('visits').insert(visitData).select().single()
  }

  private async syncPatientUpdate(updateData: any) {
    const { id, ...updateFields } = updateData
    return await supabase.from('patients').update(updateFields).eq('id', id).select().single()
  }

  private async syncVisitUpdate(updateData: any) {
    const { id, ...updateFields } = updateData
    return await supabase.from('visits').update(updateFields).eq('id', id).select().single()
  }

  async addToSyncQueue(type: SyncQueueItem['type'], data: any) {
    const queueItem: SyncQueueItem = {
      type,
      data,
      status: 'pending',
      retry_count: 0,
      max_retries: this.MAX_RETRY_COUNT,
      created_at: new Date().toISOString()
    }

    await offlineDB.sync_queue.add(queueItem)
    console.log(`Added ${type} to sync queue`)

    // Try to sync immediately if online
    if (networkStatus.getStatus()) {
      this.processSyncQueue()
    }
  }

  async getSyncStatus() {
    const total = await offlineDB.sync_queue.count()
    const pending = await offlineDB.sync_queue.where('status').equals('pending').count()
    const failed = await offlineDB.sync_queue.where('status').equals('failed').count()
    const completed = await offlineDB.sync_queue.where('status').equals('completed').count()

    return {
      total,
      pending,
      failed,
      completed,
      isOnline: networkStatus.getStatus()
    }
  }

  destroy() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
    }
  }
}

// Offline data manager
export class OfflineDataManager {
  async savePatient(patientData: any, syncImmediately: boolean = true) {
    const offlinePatient: OfflinePatient = {
      ...patientData,
      sync_status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    const id = await offlineDB.patients.add(offlinePatient)
    console.log('Patient saved offline:', id)

    if (syncImmediately && networkStatus.getStatus()) {
      await syncManager.addToSyncQueue('patient', patientData)
    }

    return id
  }

  async saveVisit(visitData: any, syncImmediately: boolean = true) {
    const offlineVisit: OfflineVisit = {
      ...visitData,
      sync_status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    const id = await offlineDB.visits.add(offlineVisit)
    console.log('Visit saved offline:', id)

    if (syncImmediately && networkStatus.getStatus()) {
      await syncManager.addToSyncQueue('visit', visitData)
    }

    return id
  }

  async getOfflinePatients() {
    return await offlineDB.patients.toArray()
  }

  async getOfflineVisits() {
    return await offlineDB.visits.toArray()
  }

  async getUnsyncedPatients() {
    return await offlineDB.patients.where('sync_status').equals('pending').toArray()
  }

  async getUnsyncedVisits() {
    return await offlineDB.visits.where('sync_status').equals('pending').toArray()
  }

  async clearSyncedData() {
    await offlineDB.patients.where('sync_status').equals('synced').delete()
    await offlineDB.visits.where('sync_status').equals('synced').delete()
    await offlineDB.sync_queue.where('status').equals('completed').delete()
    console.log('Cleared synced offline data')
  }
}

// Create singleton instances
export const networkStatus = new NetworkStatus()
export const syncManager = new SyncManager()
export const offlineDataManager = new OfflineDataManager()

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
      const status = await syncManager.getSyncStatus()
      setSyncStatus(status)
    }, 5000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])

  const forceSync = async () => {
    if (networkStatus.getStatus()) {
      await syncManager.processSyncQueue()
    }
  }

  const clearSyncedData = async () => {
    await offlineDataManager.clearSyncedData()
  }

  return {
    isOnline,
    syncStatus,
    forceSync,
    clearSyncedData,
    savePatientOffline: offlineDataManager.savePatient.bind(offlineDataManager),
    saveVisitOffline: offlineDataManager.saveVisit.bind(offlineDataManager),
    getOfflinePatients: offlineDataManager.getOfflinePatients.bind(offlineDataManager),
    getOfflineVisits: offlineDataManager.getOfflineVisits.bind(offlineDataManager)
  }
}

export default {
  offlineDB,
  networkStatus,
  syncManager,
  offlineDataManager,
  useOfflineSync
}