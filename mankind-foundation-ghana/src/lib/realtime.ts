import { supabase } from './supabase'
import { Database } from '@/types/database'
import { useState, useEffect } from 'react'

type Patient = Database['public']['Tables']['patients']['Row']
type Visit = Database['public']['Tables']['visits']['Row']

export interface RealtimeConfig {
  onPatientUpdate?: (patient: Patient) => void
  onPatientDelete?: (patientId: string) => void
  onVisitUpdate?: (visit: Visit) => void
  onVisitDelete?: (visitId: string) => void
  onError?: (error: Error) => void
}

export class RealtimeManager {
  private subscriptions: Map<string, any> = new Map()
  private config: RealtimeConfig

  constructor(config: RealtimeConfig = {}) {
    this.config = config
  }

  // Subscribe to patient changes
  subscribeToPatients(locationId?: string) {
    const channelName = locationId ? `patients:location:${locationId}` : 'patients:all'
    
    if (this.subscriptions.has(channelName)) {
      return this.subscriptions.get(channelName)
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'patients',
          ...(locationId && { filter: `location_id=eq.${locationId}` })
        },
        (payload) => {
          switch (payload.eventType) {
            case 'UPDATE':
              this.config.onPatientUpdate?.(payload.new as Patient)
              break
            case 'DELETE':
              this.config.onPatientDelete?.(payload.old.id)
              break
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`Subscribed to patient changes: ${channelName}`)
        }
      })

    this.subscriptions.set(channelName, channel)
    return channel
  }

  // Subscribe to visit changes
  subscribeToVisits(locationId?: string) {
    const channelName = locationId ? `visits:location:${locationId}` : 'visits:all'
    
    if (this.subscriptions.has(channelName)) {
      return this.subscriptions.get(channelName)
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visits',
          ...(locationId && { filter: `location_id=eq.${locationId}` })
        },
        (payload) => {
          switch (payload.eventType) {
            case 'UPDATE':
              this.config.onVisitUpdate?.(payload.new as Visit)
              break
            case 'DELETE':
              this.config.onVisitDelete?.(payload.old.id)
              break
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`Subscribed to visit changes: ${channelName}`)
        }
      })

    this.subscriptions.set(channelName, channel)
    return channel
  }

  // Subscribe to specific patient for collaborative editing
  subscribeToPatient(patientId: string) {
    const channelName = `patient:${patientId}`
    
    if (this.subscriptions.has(channelName)) {
      return this.subscriptions.get(channelName)
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'patients',
          filter: `id=eq.${patientId}`
        },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            this.config.onPatientUpdate?.(payload.new as Patient)
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`Subscribed to patient: ${patientId}`)
        }
      })

    this.subscriptions.set(channelName, channel)
    return channel
  }

  // Subscribe to presence for collaborative editing awareness
  subscribeToPresence(channelName: string, userId: string, userInfo: any) {
    const presenceChannel = supabase.channel(`presence:${channelName}`)
    
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState()
        console.log('Presence sync:', state)
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences)
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            user_id: userId,
            ...userInfo,
            online_at: new Date().toISOString()
          })
        }
      })

    this.subscriptions.set(`presence:${channelName}`, presenceChannel)
    return presenceChannel
  }

  // Broadcast changes to other users
  broadcastChange(channelName: string, changeType: string, data: any) {
    const channel = supabase.channel(`broadcast:${channelName}`)
    
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        channel.send({
          type: 'broadcast',
          event: changeType,
          payload: {
            ...data,
            timestamp: new Date().toISOString()
          }
        })
      }
    })
  }

  // Unsubscribe from a specific channel
  unsubscribe(channelName: string) {
    const channel = this.subscriptions.get(channelName)
    if (channel) {
      supabase.removeChannel(channel)
      this.subscriptions.delete(channelName)
      console.log(`Unsubscribed from: ${channelName}`)
    }
  }

  // Unsubscribe from all channels
  unsubscribeAll() {
    this.subscriptions.forEach((channel, name) => {
      supabase.removeChannel(channel)
      console.log(`Unsubscribed from: ${name}`)
    })
    this.subscriptions.clear()
  }

  // Get current online users for a channel
  async getOnlineUsers(channelName: string) {
    const presenceChannel = this.subscriptions.get(`presence:${channelName}`)
    if (presenceChannel) {
      return presenceChannel.presenceState()
    }
    return {}
  }
}

// Hook for using realtime in React components
export function useRealtime(config: RealtimeConfig = {}) {
  const [manager] = useState(() => new RealtimeManager(config))
  
  useEffect(() => {
    return () => {
      manager.unsubscribeAll()
    }
  }, [manager])
  
  return manager
}

// Export singleton instance
export const realtimeManager = new RealtimeManager()

export default RealtimeManager