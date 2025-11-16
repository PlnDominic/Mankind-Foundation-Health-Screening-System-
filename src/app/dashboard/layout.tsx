// Mankind Foundation Ghana Patient Registration System
// Dashboard Layout

import { createServerSupabaseClient } from '../../lib/supabase-server'
import { redirect } from 'next/navigation'
import Navigation from '../../components/Navigation'
import { Toaster } from 'sonner'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get staff information
  const { data: staff, error: staffError } = await supabase
    .from('staff')
    .select('*')
    .eq('auth_uid', user.id)
    .single()

  if (staffError || !staff) {
    console.error('Staff record not found:', staffError)
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <div className="flex h-screen">
        <Navigation userRole={staff.role} userName={staff.name} />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}