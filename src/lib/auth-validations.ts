// Mankind Foundation Ghana Patient Registration System
// Authentication Form Validations

export interface SignUpFormData {
  firstName: string
  lastName: string
  email: string
  phone?: string
  password: string
  confirmPassword: string
}

export interface ValidationError {
  field: string
  message: string
}

export function validateSignUpForm(data: SignUpFormData): ValidationError[] {
  const errors: ValidationError[] = []

  // First Name validation
  if (!data.firstName.trim()) {
    errors.push({ field: 'firstName', message: 'First name is required' })
  } else if (data.firstName.trim().length < 2) {
    errors.push({ field: 'firstName', message: 'First name must be at least 2 characters' })
  } else if (!/^[a-zA-Z\s'-]+$/.test(data.firstName.trim())) {
    errors.push({ field: 'firstName', message: 'First name contains invalid characters' })
  }

  // Last Name validation
  if (!data.lastName.trim()) {
    errors.push({ field: 'lastName', message: 'Last name is required' })
  } else if (data.lastName.trim().length < 2) {
    errors.push({ field: 'lastName', message: 'Last name must be at least 2 characters' })
  } else if (!/^[a-zA-Z\s'-]+$/.test(data.lastName.trim())) {
    errors.push({ field: 'lastName', message: 'Last name contains invalid characters' })
  }

  // Email validation
  if (!data.email.trim()) {
    errors.push({ field: 'email', message: 'Email is required' })
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' })
  }

  // Phone validation (optional)
  if (data.phone && data.phone.trim()) {
    const phoneRegex = /^[+]?[\d\s\-\(\)]{10,}$/
    if (!phoneRegex.test(data.phone.trim())) {
      errors.push({ field: 'phone', message: 'Please enter a valid phone number' })
    }
  }



  // Password validation
  if (!data.password) {
    errors.push({ field: 'password', message: 'Password is required' })
  } else {
    if (data.password.length < 8) {
      errors.push({ field: 'password', message: 'Password must be at least 8 characters long' })
    }
    if (!/(?=.*[a-z])/.test(data.password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one lowercase letter' })
    }
    if (!/(?=.*[A-Z])/.test(data.password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one uppercase letter' })
    }
    if (!/(?=.*\d)/.test(data.password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one number' })
    }
    if (!/(?=.*[@$!%*?&])/.test(data.password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one special character (@$!%*?&)' })
    }
  }

  // Confirm Password validation
  if (!data.confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Please confirm your password' })
  } else if (data.password !== data.confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match' })
  }

  return errors
}

export function getPasswordStrength(password: string): {
  score: number
  label: string
  color: string
} {
  let score = 0
  
  if (password.length >= 8) score++
  if (/(?=.*[a-z])/.test(password)) score++
  if (/(?=.*[A-Z])/.test(password)) score++
  if (/(?=.*\d)/.test(password)) score++
  if (/(?=.*[@$!%*?&])/.test(password)) score++

  const strength = [
    { score: 0, label: 'Very Weak', color: 'text-red-500' },
    { score: 1, label: 'Weak', color: 'text-orange-500' },
    { score: 2, label: 'Fair', color: 'text-yellow-500' },
    { score: 3, label: 'Good', color: 'text-blue-500' },
    { score: 4, label: 'Strong', color: 'text-green-500' },
    { score: 5, label: 'Very Strong', color: 'text-green-600' }
  ]

  return strength[score] || strength[0]
}

export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '')
  
  // If it starts with 0 and has 10 digits, assume Ghana number
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return '+233' + cleaned.substring(1)
  }
  
  // If it starts with 233 and has 12 digits, add +
  if (cleaned.startsWith('233') && cleaned.length === 12) {
    return '+' + cleaned
  }
  
  return cleaned
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '')
}