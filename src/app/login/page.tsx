'use client'

import { Suspense, useState } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn, signUp, signInWithGoogle } from '@/lib/auth'
import { validateSignUpForm, formatPhoneNumber } from '@/lib/auth-validations'
import { Toaster, toast } from 'sonner'
import { Eye, EyeOff, User, Mail, Phone, Lock, UserPlus } from 'lucide-react'

function AuthContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Check for mode parameter to determine if we should show signup
  const mode = searchParams.get('mode')
  const [isLogin, setIsLogin] = useState(mode !== 'signup')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  // Form states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (isLogin) {
        await signIn(email, password)
        toast.success('Welcome back! Redirecting...')
        // Use window.location for full page reload to ensure server components get updated auth
        window.location.href = '/dashboard'
      } else {
        // Enhanced validation for sign-up
        const formData = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          confirmPassword
        }

        const validationErrors = validateSignUpForm(formData)
        if (validationErrors.length > 0) {
          validationErrors.forEach(error => {
            toast.error(error.message)
          })
          setIsLoading(false)
          return
        }

        // Format phone number
        const formattedPhone = phone ? formatPhoneNumber(phone) : undefined

        await signUp(email, password, {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: formattedPhone,
          role: 'data_entry', // Default role for new users
        })
        
        toast.success('Account created successfully! Please check your email for verification.')
        // Stay on the same page but switch to login mode
        setIsLogin(true)
        // Clear password fields
        setPassword('')
        setConfirmPassword('')
      }
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true)
    try {
      await signInWithGoogle()
    } catch (error: any) {
      toast.error(error.message || 'Google sign-in failed')
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <Toaster position="top-right" />
      
      {/* Elevated Container */}
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl ring-1 ring-gray-200/50 backdrop-blur-sm">
        {/* Logo Section */}
        <div className="mb-3 text-center">
          <div className="mb-2 flex justify-center">
            <Image src="/logo.jpg" alt="Logo" width={40} height={40} className="h-10 w-10 object-contain" priority />
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-3 text-center">
          <h1 className="mb-1 text-base font-bold text-gray-900">
            Access your account
          </h1>
          <p className="text-xs text-gray-600 leading-relaxed">
            Sign in to continue or create an account
          </p>
        </div>

        {/* Auth Toggle */}
        <div className="mb-3 flex items-center justify-center gap-1 rounded-full border border-gray-200 bg-gray-50/80 p-0.5 backdrop-blur-sm">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-all ${
              isLogin
                ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            type="button"
          >
            Sign in
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-all ${
              !isLogin
                ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            type="button"
          >
            Sign up
          </button>
        </div>

        {/* Google Sign In */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || isLoading}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 bg-white/80 py-2 text-xs font-medium text-gray-900 transition-all hover:bg-white hover:shadow-sm backdrop-blur-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <div className="flex h-4 w-4 items-center justify-center">
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          </div>
          {isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}
        </button>

        {/* Divider */}
        <div className="mb-3 flex items-center gap-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">USE YOUR EMAIL</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-2">
          {!isLogin && (
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-900">First name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-full border border-gray-200 bg-white/80 py-2 pl-3 pr-3 text-xs text-gray-900 placeholder-gray-500 transition-all hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-400/20 backdrop-blur-sm"
                    placeholder="Kadosh"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-900">Last name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-full border border-gray-200 bg-white/80 py-2 pl-3 pr-3 text-xs text-gray-900 placeholder-gray-500 transition-all hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-400/20 backdrop-blur-sm"
                    placeholder="Member"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-900">Email address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-full border border-gray-200 bg-white/80 py-2 pl-3 pr-3 text-xs text-gray-900 placeholder-gray-500 transition-all hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-400/20 backdrop-blur-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-900">Phone number (optional)</label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-full border border-gray-200 bg-white/80 py-2 pl-3 pr-3 text-xs text-gray-900 placeholder-gray-500 transition-all hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-400/20 backdrop-blur-sm"
                  placeholder="+233 20 123 4567"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-900">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-full border border-gray-200 bg-white/80 py-2 pl-3 pr-10 text-xs text-gray-900 transition-all hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-400/20 backdrop-blur-sm"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all hover:text-gray-700 hover:scale-110"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-900">Confirm password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-full border border-gray-200 bg-white/80 py-2 pl-3 pr-3 text-xs text-gray-900 transition-all hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-400/20 backdrop-blur-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          {isLogin && (
            <div className="text-right">
              <a href="#" className="text-xs text-gray-600 hover:text-gray-900 transition-all hover:underline">
                Forgot password?
              </a>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="group relative flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 py-2 text-xs font-semibold text-white transition-all duration-200 hover:from-gray-800 hover:via-gray-700 hover:to-gray-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {isLoading ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                <span>Processing</span>
              </>
            ) : (
              <>
                {isLogin ? (
                  <Lock className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
                ) : (
                  <UserPlus className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
                )}
                <span>{isLogin ? 'Sign in' : 'Create account'}</span>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-3 text-center text-xs text-gray-600">
          {isLogin ? (
            <>
              Don't have an account?{' '}
              <button
                onClick={() => setIsLogin(false)}
                className="font-medium text-gray-900 hover:text-gray-700 transition-all hover:underline"
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already registered?{' '}
              <button
                onClick={() => setIsLogin(true)}
                className="font-medium text-gray-900 hover:text-gray-700 transition-all hover:underline"
              >
                Sign in instead
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen w-full items-center justify-center">
        <p className="text-sm text-gray-600">Loading...</p>
      </div>
    }>
      <AuthContent />
    </Suspense>
  )
}