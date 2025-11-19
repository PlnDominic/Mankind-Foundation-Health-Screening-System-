import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { formatDate } from '@/lib/date-utils'
import { Download } from 'lucide-react'
import PrintPageButton from '@/components/PrintPageButton'

export default async function VisitReportPage({ params }: { params: { id?: string } }) {
    const resolvedParams = await params
    const id = typeof resolvedParams?.id === 'string' ? resolvedParams.id : ''
    if (!id) {
        return notFound();
    }

    const supabase = await createServerSupabaseClient()

    // Fetch visit data
    const { data: basicVisit, error: basicError } = await supabase
        .from('visits')
        .select(`
      *, 
      patient:patients(first_name, last_name, patient_ref, date_of_birth, gender), 
      location:locations(name, address)
    `)
        .eq('id', id)
        .maybeSingle()

    if (basicError || !basicVisit) {
        return notFound();
    }

    // Fetch screening data
    let generalScreening = null;
    let cervicalScreening = null;

    try {
        if (basicVisit.screening_type === 'general') {
            const { data: screening } = await supabase
                .from('general_health_screenings')
                .select('*')
                .eq('visit_id', id)
                .maybeSingle();
            if (screening) generalScreening = screening;
        }

        if (basicVisit.screening_type === 'cervical') {
            const { data: screening } = await supabase
                .from('cervical_cancer_screenings')
                .select('*')
                .eq('visit_id', id)
                .maybeSingle();
            if (screening) cervicalScreening = screening;
        }
    } catch {
        // optional screening data failures are ignored
    }

    const visit = {
        ...basicVisit,
        general_health_screening: generalScreening ? [generalScreening] : [],
        cervical_cancer_screening: cervicalScreening ? [cervicalScreening] : []
    };

    type VisitMetadata = {
        vitals?: Record<string, number | string | null>;
        [key: string]: unknown;
    };

    const meta = (visit.metadata as VisitMetadata | null) ?? {}
    const vitals = (meta.vitals ?? {}) as Record<string, number | string | null>

    // Helper functions
    const displayName = [visit.patient?.first_name, visit.patient?.last_name].filter(Boolean).join(' ') || 'Patient';
    const patientReference = visit.patient?.patient_ref ?? 'Not assigned';
    const formatScreeningType = visit.screening_type ? `${visit.screening_type.slice(0, 1).toUpperCase()}${visit.screening_type.slice(1)} Screening` : 'General Screening';

    // Calculate age from date_of_birth
    const calculateAge = (dob: string | null) => {
        if (!dob) return 'Unknown';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const patientAge = calculateAge(visit.patient?.date_of_birth ?? null);
    const patientGender = visit.patient?.gender ?? 'Unknown';
    const sexAge = `${patientGender}/${patientAge} Year(s)`;

    const formatTime = (timestamp: string | null) => {
        if (!timestamp) return '—';
        return new Date(timestamp).toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const reportGenerated = new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    return (
        <div className="min-h-screen bg-white py-8 print:py-0">
            <div className="mx-auto max-w-[210mm] px-8 print:px-12">
                {/* Header */}
                <div className="mb-8 flex items-start justify-between border-b-2 border-black pb-4 print:mb-6">
                    <div className="border-2 border-black px-4 py-2">
                        <h1 className="text-lg font-bold tracking-wide">MEDICAL SCREENING REPORT</h1>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                            <div className="text-xl font-bold">Mankind Foundation</div>
                            <div className="text-sm text-gray-600">Health Screening Services</div>
                        </div>
                        <PrintPageButton />
                    </div>
                </div>

                {/* Patient Information */}
                <div className="mb-8 grid grid-cols-2 gap-x-16 gap-y-3 text-sm print:mb-6">
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">NAME</span>
                        <span>:</span>
                        <span className="flex-1 font-semibold">{displayName}</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">REFERRING DOCTOR</span>
                        <span>:</span>
                        <span className="flex-1">{visit.referred_by || '—'}</span>
                    </div>

                    <div className="flex gap-4">
                        <span className="w-40 font-medium">SEX/AGE</span>
                        <span>:</span>
                        <span className="flex-1 font-semibold">{sexAge}</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">SCREENING TYPE</span>
                        <span>:</span>
                        <span className="flex-1">{formatScreeningType}</span>
                    </div>

                    <div className="flex gap-4">
                        <span className="w-40 font-medium">PATIENT REF</span>
                        <span>:</span>
                        <span className="flex-1">{patientReference}</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">LOCATION</span>
                        <span>:</span>
                        <span className="flex-1">{visit.location?.name ?? 'Not specified'}</span>
                    </div>

                    <div className="flex gap-4">
                        <span className="w-40 font-medium">VISIT ID</span>
                        <span>:</span>
                        <span className="flex-1">{id}</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">LOCATION ADDRESS</span>
                        <span>:</span>
                        <span className="flex-1">{visit.location?.address ?? '—'}</span>
                    </div>

                    <div className="flex gap-4">
                        <span className="w-40 font-medium">VISIT DATE</span>
                        <span>:</span>
                        <span className="flex-1">{formatDate(visit.visit_date)}</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">REPORT PRINTED</span>
                        <span>:</span>
                        <span className="flex-1">{reportGenerated}</span>
                    </div>

                    <div className="flex gap-4">
                        <span className="w-40 font-medium">CHECK-IN TIME</span>
                        <span>:</span>
                        <span className="flex-1">{formatTime(visit.check_in_time)}</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="w-40 font-medium">CHECK-OUT TIME</span>
                        <span>:</span>
                        <span className="flex-1">{formatTime(visit.check_out_time)}</span>
                    </div>
                </div>

                {/* Results Table */}
                <div className="mb-8">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="border-b-2 border-t-2 border-black bg-gray-100">
                                <th className="px-3 py-2 text-left font-bold">ANALYTES</th>
                                <th className="px-3 py-2 text-left font-bold">RESULTS</th>
                                <th className="px-3 py-2 text-left font-bold">UNITS</th>
                                <th className="px-3 py-2 text-left font-bold">REF. RANGES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Vital Signs Section */}
                            {generalScreening && (
                                <>
                                    <tr className="bg-gray-50">
                                        <td colSpan={4} className="px-3 py-2 font-bold">Vital Signs</td>
                                    </tr>
                                    {generalScreening.temperature_celsius != null && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Temperature</td>
                                            <td className="px-3 py-2">{generalScreening.temperature_celsius}</td>
                                            <td className="px-3 py-2">°C</td>
                                            <td className="px-3 py-2">36.1-37.2</td>
                                        </tr>
                                    )}
                                    {generalScreening.blood_pressure_systolic && generalScreening.blood_pressure_diastolic && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Blood Pressure</td>
                                            <td className="px-3 py-2">
                                                {generalScreening.elevated_blood_pressure && '* '}
                                                {generalScreening.blood_pressure_systolic}/{generalScreening.blood_pressure_diastolic}
                                            </td>
                                            <td className="px-3 py-2">mmHg</td>
                                            <td className="px-3 py-2">90-120/60-80</td>
                                        </tr>
                                    )}
                                    {generalScreening.heart_rate_bpm != null && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Heart Rate</td>
                                            <td className="px-3 py-2">{generalScreening.heart_rate_bpm}</td>
                                            <td className="px-3 py-2">bpm</td>
                                            <td className="px-3 py-2">60-100</td>
                                        </tr>
                                    )}
                                    {generalScreening.weight_kg != null && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Weight</td>
                                            <td className="px-3 py-2">{generalScreening.weight_kg}</td>
                                            <td className="px-3 py-2">kg</td>
                                            <td className="px-3 py-2">—</td>
                                        </tr>
                                    )}
                                    {generalScreening.height_cm != null && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Height</td>
                                            <td className="px-3 py-2">{generalScreening.height_cm}</td>
                                            <td className="px-3 py-2">cm</td>
                                            <td className="px-3 py-2">—</td>
                                        </tr>
                                    )}
                                    {generalScreening.bmi != null && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">BMI</td>
                                            <td className="px-3 py-2">{generalScreening.bmi}</td>
                                            <td className="px-3 py-2">kg/m²</td>
                                            <td className="px-3 py-2">18.5-24.9</td>
                                        </tr>
                                    )}
                                </>
                            )}

                            {/* General Screening Section */}
                            {generalScreening && (
                                <>
                                    <tr className="bg-gray-50">
                                        <td colSpan={4} className="px-3 py-2 pt-4 font-bold">Clinical Assessment</td>
                                    </tr>
                                    {generalScreening.chief_complaint && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Chief Complaint</td>
                                            <td colSpan={3} className="px-3 py-2">{generalScreening.chief_complaint}</td>
                                        </tr>
                                    )}
                                    {generalScreening.diagnosis && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Diagnosis</td>
                                            <td colSpan={3} className="px-3 py-2">{generalScreening.diagnosis}</td>
                                        </tr>
                                    )}
                                    {generalScreening.treatment_plan && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Treatment Plan</td>
                                            <td colSpan={3} className="px-3 py-2">{generalScreening.treatment_plan}</td>
                                        </tr>
                                    )}
                                    {generalScreening.medications_prescribed && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Medications Prescribed</td>
                                            <td colSpan={3} className="px-3 py-2">{generalScreening.medications_prescribed}</td>
                                        </tr>
                                    )}
                                    {generalScreening.lab_tests_ordered && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Lab Tests Ordered</td>
                                            <td colSpan={3} className="px-3 py-2">{generalScreening.lab_tests_ordered}</td>
                                        </tr>
                                    )}
                                    {generalScreening.consultant_notes && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Consultant Notes</td>
                                            <td colSpan={3} className="px-3 py-2 whitespace-pre-wrap">{generalScreening.consultant_notes}</td>
                                        </tr>
                                    )}
                                </>
                            )}

                            {/* Cervical Screening Section */}
                            {cervicalScreening && (
                                <>
                                    <tr className="bg-gray-50">
                                        <td colSpan={4} className="px-3 py-2 font-bold">Cervical Cancer Screening</td>
                                    </tr>
                                    {cervicalScreening.via_result && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">VIA Result</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.via_result}</td>
                                        </tr>
                                    )}
                                    {cervicalScreening.vili_result && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">VILI Result</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.vili_result}</td>
                                        </tr>
                                    )}
                                    {cervicalScreening.pap_smear_result && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Pap Smear Result</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.pap_smear_result}</td>
                                        </tr>
                                    )}
                                    {cervicalScreening.hpv_test_result && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">HPV Test Result</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.hpv_test_result}</td>
                                        </tr>
                                    )}
                                    {cervicalScreening.clinical_findings && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Clinical Findings</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.clinical_findings}</td>
                                        </tr>
                                    )}
                                    {cervicalScreening.recommendations && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Recommendations</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.recommendations}</td>
                                        </tr>
                                    )}
                                    {cervicalScreening.treatment_given && (
                                        <tr className="border-b border-gray-200">
                                            <td className="px-3 py-2">Treatment Given</td>
                                            <td colSpan={3} className="px-3 py-2">{cervicalScreening.treatment_given}</td>
                                        </tr>
                                    )}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Notes */}
                <div className="mt-8 border-t border-gray-300 pt-4 text-xs text-gray-600">
                    <p className="mb-2">* Values outside of reference ranges are marked with an asterisk.</p>
                    <p>This report has been generated electronically and is valid without a signature.</p>
                </div>
            </div>
        </div>
    )
}
