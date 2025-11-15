// Mankind Foundation Ghana Patient Registration System
// Authentication Utilities

import { supabase } from '@/lib/supabase'
import { Staff, AuthUser } from '@/types/database'

export async function signUp(email: string, password: string, userData: {
  firstName: string
  lastName: string
  role: string
  phone?: string
}) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: userData.firstName,
        last_name: userData.lastName,
        role: userData.role,
        phone: userData.phone,
      }
    }
  })

  if (error) throw error
  
  // Create staff record if user was created successfully
  if (data.user) {
    const { error: staffError } = await supabase
      .from('staff')
      .insert({
        auth_uid: data.user.id,
        email: email,
        first_name: userData.firstName,
        last_name: userData.lastName,
        role: userData.role,
        phone: userData.phone,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

    if (staffError) {
      // If staff creation fails, we should probably clean up the auth user
      console.error('Failed to create staff record:', staffError)
      throw new Error('Account created but staff profile setup failed. Please contact support.')
    }
  }

  return data
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) return null

  // Get staff information
  const { data: staff, error: staffError } = await supabase
    .from('staff')
    .select('*')
    .eq('auth_uid', user.id)
    .single()

  if (staffError || !staff) {
    console.error('Staff record not found for user:', user.id)
    return null
  }

  return {
    id: user.id,
    email: user.email!,
    staff: staff as Staff,
  }
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  return { session, error }
}

export async function updatePassword(newPassword: string) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (error) throw error
  return data
}

export function getAuthRedirectPath(userRole: string): string {
  switch (userRole) {
    case 'admin':
      return '/admin/dashboard'
    case 'supervisor':
      return '/supervisor/dashboard'
    case 'clinician':
      return '/clinician/dashboard'
    case 'data_entry':
      return '/data-entry/dashboard'
    default:
      return '/dashboard'
  }
}

export function hasPermission(userRole: string, requiredRole: string): boolean {
  const roleHierarchy = {
    'data_entry': 1,
    'clinician': 2,
    'supervisor': 3,
    'admin': 4,
  }

  const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0
  const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0

  return userLevel >= requiredLevel
}