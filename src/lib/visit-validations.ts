// Mankind Foundation Ghana Patient Registration System
// Visit Form Validation Schema

import { z } from 'zod'

export const visitFormSchema = z.object({
  patient_id: z.string().min(1, 'Patient selection is required'),
  location_id: z.string().min(1, 'Location selection is required'),
  services: z.array(z.string()).min(1, 'At least one service must be selected'),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
})

export type VisitFormData = z.infer<typeof visitFormSchema>

// Schema for checking out a patient
export const visitCheckoutSchema = z.object({
  visit_id: z.string().min(1, 'Visit ID is required'),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
})

export type VisitCheckoutData = z.infer<typeof visitCheckoutSchema>