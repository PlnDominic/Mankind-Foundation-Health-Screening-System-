// Mankind Foundation Ghana Patient Registration System
// Export Utilities

import { Patient, Visit, Service } from '@/types/database'
import Papa from 'papaparse'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

// CSV Export Functions
export function exportPatientsToCSV(patients: Patient[], filename: string = 'patients.csv') {
  const csv = Papa.unparse(patients.map(patient => ({
    'Patient ID': patient.patient_ref,
    'First Name': patient.first_name,
    'Last Name': patient.last_name,
    'Date of Birth': patient.dob,
    'Age': calculateAge(patient.dob),
    'Sex': patient.sex,
    'Phone': patient.phone || '',
    'Address': patient.address || '',
    'Consent Given': patient.consent_given ? 'Yes' : 'No',
    'Emergency Contact': patient.emergency_contact_name || '',
    'Emergency Phone': patient.emergency_contact_phone || '',
    'Registered Date': new Date(patient.created_at).toLocaleDateString(),
  })))

  downloadFile(csv, filename, 'text/csv')
}

export function exportVisitsToCSV(visits: any[], filename: string = 'visits.csv') {
  const csv = Papa.unparse(visits.map(visit => {
    const patient = visit.patient || visit.patients
    const location = visit.location || visit.locations
    const registeredByStaff = visit.registered_by_staff || visit.staff

    return {
      'Visit ID': visit.id,
      'Patient ID': patient?.patient_ref || '',
      'Patient Name': `${patient?.first_name || ''} ${patient?.last_name || ''}`.trim(),
      'Visit Date': visit.visit_date,
      'Location': location?.name || '',
      'Check-in Time': visit.check_in_time ? new Date(visit.check_in_time).toLocaleString() : '',
      'Check-out Time': visit.check_out_time ? new Date(visit.check_out_time).toLocaleString() : '',
      'Services': Array.isArray(visit.services) ? visit.services.length : 0,
      'Status': visit.check_out_time ? 'Completed' : 'Active',
      'Registered By': registeredByStaff?.name || '',
      'Notes': visit.notes || '',
    }
  }))

  downloadFile(csv, filename, 'text/csv')
}

export function exportServicesToCSV(services: Service[], filename: string = 'services.csv') {
  const csv = Papa.unparse(services.map(service => ({
    'Service Name': service.name,
    'Category': service.category || '',
    'Description': service.description || '',
    'Status': service.is_active ? 'Active' : 'Inactive',
    'Created Date': new Date(service.created_at).toLocaleDateString(),
  })))

  downloadFile(csv, filename, 'text/csv')
}

// PDF Export Functions
export function exportPatientsToPDF(patients: Patient[], filename: string = 'patients.pdf') {
  const doc = new jsPDF()
  
  // Title
  doc.setFontSize(20)
  doc.text('Mankind Foundation Ghana', 105, 20, { align: 'center' })
  doc.setFontSize(16)
  doc.text('Patient Registration Report', 105, 30, { align: 'center' })
  doc.setFontSize(10)
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 40, { align: 'center' })

  // Table data
  const tableData = patients.map((patient) => [
    patient.patient_ref,
    `${patient.first_name} ${patient.last_name}`,
    patient.dob,
    `${calculateAge(patient.dob)}y`,
    patient.sex.charAt(0).toUpperCase(),
    patient.phone || '',
    patient.consent_given ? 'Yes' : 'No',
    new Date(patient.created_at).toLocaleDateString(),
  ]) as (string | number)[][]

  // Table
  (doc as any).autoTable({
    head: [['Patient ID', 'Name', 'DOB', 'Age', 'Sex', 'Phone', 'Consent', 'Registered']],
    body: tableData,
    startY: 50,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [59, 130, 246] }, // Blue color
  })

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.text(`Page ${i} of ${pageCount}`, 105, 285, { align: 'center' })
    doc.text('Mankind Foundation Ghana - Confidential', 105, 292, { align: 'center' })
  }

  doc.save(filename)
}

export function exportVisitsToPDF(visits: any[], filename: string = 'visits.pdf') {
  const doc = new jsPDF()
  
  // Title
  doc.setFontSize(20)
  doc.text('Mankind Foundation Ghana', 105, 20, { align: 'center' })
  doc.setFontSize(16)
  doc.text('Visit Report', 105, 30, { align: 'center' })
  doc.setFontSize(10)
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 40, { align: 'center' })

  // Table data
  const tableData = visits.map((visit) => {
    const patient = visit.patient || visit.patients
    const location = visit.location || visit.locations

    return [
      patient?.patient_ref || '',
      `${patient?.first_name || ''} ${patient?.last_name || ''}`.trim(),
      visit.visit_date,
      location?.name || '',
      visit.check_in_time ? new Date(visit.check_in_time).toLocaleTimeString() : '',
      visit.check_out_time ? new Date(visit.check_out_time).toLocaleTimeString() : 'Active',
      Array.isArray(visit.services) ? visit.services.length : 0,
    ]
  }) as (string | number)[][]

  // Table
  (doc as any).autoTable({
    head: [['Patient ID', 'Patient Name', 'Visit Date', 'Location', 'Check-in', 'Check-out', 'Services']],
    body: tableData,
    startY: 50,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [59, 130, 246] }, // Blue color
  })

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.text(`Page ${i} of ${pageCount}`, 105, 285, { align: 'center' })
    doc.text('Mankind Foundation Ghana - Confidential', 105, 292, { align: 'center' })
  }

  doc.save(filename)
}

// Helper Functions
function downloadFile(content: string, filename: string, contentType: string) {
  const blob = new Blob([content], { type: contentType })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

function calculateAge(dob: string): number {
  const birthDate = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}

// Report Generation Functions
export function generateMonthlyReport(patients: Patient[], visits: any[], month: string) {
  const monthlyPatients = patients.filter(p => {
    const createdAt = p.created_at ?? ''
    return typeof createdAt === 'string' && createdAt.startsWith(month)
  })
  const monthlyVisits = visits.filter(v => {
    const visitDate = v.visit_date ?? ''
    return typeof visitDate === 'string' && visitDate.startsWith(month)
  })
  
  return {
    month,
    newPatients: monthlyPatients.length,
    totalVisits: monthlyVisits.length,
    patientsBySex: {
      male: monthlyPatients.filter(p => p.sex === 'male').length,
      female: monthlyPatients.filter(p => p.sex === 'female').length,
      other: monthlyPatients.filter(p => p.sex === 'other').length,
    },
    visitsByLocation: monthlyVisits.reduce((acc, visit) => {
      const joinedLocation = visit.location || visit.locations
      const location = joinedLocation?.name || 'Unknown'
      acc[location] = (acc[location] || 0) + 1
      return acc
    }, {} as Record<string, number>),
  }
}

export function generateServiceUtilizationReport(visits: any[]) {
  const serviceCounts = visits.reduce((acc, visit) => {
    if (Array.isArray(visit.services)) {
      visit.services.forEach((serviceId: string) => {
        acc[serviceId] = (acc[serviceId] || 0) + 1
      })
    }
    return acc
  }, {} as Record<string, number>)

  return (Object.entries(serviceCounts) as [string, number][]) 
    .map(([serviceId, count]) => ({
      serviceId,
      count,
      serviceName: 'Service Name', // This would need to be fetched from services table
    }))
    .sort((a, b) => b.count - a.count)
}