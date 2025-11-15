// Mankind Foundation Ghana Patient Registration System
// Patient Registration Form Schema

import { z } from 'zod'
import { PatientSex } from '@/types/database'

export const patientRegistrationSchema = z.object({
  first_name: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes'),
  
  last_name: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes'),
  
  dob: z.string()
    .min(1, 'Date of birth is required')
    .refine((date) => {
      const birthDate = new Date(date)
      const today = new Date()
      const age = today.getFullYear() - birthDate.getFullYear()
      return age >= 0 && age <= 120
    }, 'Please enter a valid date of birth'),
  
  sex: z.enum(['male', 'female', 'other'], {
    errorMap: () => ({ message: 'Please select a sex' })
  }),
  
  phone: z.string()
    .optional()
    .refine((phone) => {
      if (!phone) return true
      return /^\+?[0-9\s-()]{10,}$/.test(phone)
    }, 'Please enter a valid phone number'),
  
  address: z.string()
    .optional()
    .max(200, 'Address must be less than 200 characters'),
  
  consent_given: z.boolean()
    .refine((consent) => consent === true, {
      message: 'Patient consent is required for registration'
    }),
  
  consent_timestamp: z.string().optional(),
  
  emergency_contact_name: z.string()
    .optional()
    .max(100, 'Emergency contact name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Emergency contact name can only contain letters, spaces, hyphens, and apostrophes'),
  
  emergency_contact_phone: z.string()
    .optional()
    .refine((phone) => {
      if (!phone) return true
      return /^\+?[0-9\s-()]{10,}$/.test(phone)
    }, 'Please enter a valid emergency contact phone number'),
  
  metadata: z.object({}).passthrough().optional(),
})

export type PatientRegistrationFormData = z.infer<typeof patientRegistrationSchema>

// Helper function to calculate age from date of birth
export function calculateAge(dob: string): number {
  const birthDate = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}

// Helper function to format phone number
export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '')
  
  // Format as +233 XXX XXX XXXX for Ghana numbers
  if (cleaned.length === 12 && cleaned.startsWith('233')) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`
  }
  
  // Format as 0XX XXX XXXX for local Ghana numbers
  if (cleaned.length === 10 && cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`
  }
  
  return phone
}