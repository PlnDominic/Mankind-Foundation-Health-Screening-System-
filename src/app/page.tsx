// Mankind Foundation Ghana - Dedicated Landing Page
// Clean Hero Section with Focused CTAs

import Link from 'next/link'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0b1423] relative overflow-hidden text-white">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#08101b] to-[#0b1423]"></div>
      </div>

      {/* Header */}
  <header className="relative z-10 px-6 py-4">
    <div className="max-w-7xl mx-auto flex items-center justify-center">
      <div className="flex items-center space-x-4">
        <Image src="/logo.jpg" alt="Mankind Foundation Ghana" width={56} height={56} className="shadow" priority />
        <div className="text-center">
          <p className="text-[10px] tracking-widest text-slate-300/70">Patient Registration Platform</p>
          <h1 className="text-lg font-bold text-white">Mankind Foundation Ghana</h1>
        </div>
      </div>
    </div>
  </header>

      <main className="relative z-10 px-6 pt-10 pb-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="relative h-[420px] md:h-[520px] w-full rounded-2xl overflow-hidden border border-primary/30">
            <Image src="/hero.jpg" alt="Hero" fill className="object-cover opacity-80" priority />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0b1423]/40"></div>
            <div className="absolute -top-2 left-6 text-primary text-xs">7:04<span className="ml-1 text-[10px] text-primary/70">SLEEP</span></div>
            <div className="absolute top-16 left-8 text-primary text-xs">114</div>
          </div>
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white">
              Premium Health Screening System
            </h2>
            <p className="mt-4 text-slate-300 max-w-md">
              Conduct comprehensive health screenings that quickly evaluate patients, streamline intake, and guide safer, data‑driven care decisions.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Link href="/login" className="px-5 py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/80 transition-colors">
                Sign In
              </Link>
              <Link href="/login?mode=signup" className="px-5 py-3 rounded-full border border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-colors">
                Create Account
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-16 md:mt-20 text-center">
          <p className="text-slate-200">
            2025 Copyright. All Right Reserve | Developed by
            <a
              href="https://wa.me/233542855399"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 text-primary font-semibold hover:opacity-80"
            >
              Ecstasy Geospatial Services
            </a>
            .
          </p>
        </div>
      </main>

      

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <ChevronDown className="w-6 h-6 text-slate-400/40" />
      </div>
    </div>
  )
}