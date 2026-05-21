'use client'

import { Link } from '@/i18n/navigation'
import { useAuth } from '@/contexts/AuthContext'
import GlassCard from '@/components/ui/GlassCard'
import { BracketFork } from '@/components/predict/BracketFork'

export default function BracketForkPanel() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <GlassCard className="p-6 md:p-8">
        <div className="h-6 w-40 rounded bg-white/[0.08] animate-pulse mb-5" />
        <div className="h-72 rounded-lg bg-white/[0.04] animate-pulse" />
      </GlassCard>
    )
  }

  if (!user) {
    return (
      <GlassCard className="p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="font-label text-xs font-bold uppercase tracking-widest text-primary mb-2">
              Bracket Fork
            </p>
            <h2 className="font-headline text-2xl md:text-3xl uppercase tracking-wide text-on-surface mb-3">
              Build and share your knockout path
            </h2>
            <p className="text-sm md:text-base text-on-surface-variant leading-relaxed">
              Sign in to fork the model bracket, override winners round by round, and save a shareable path to the final.
            </p>
          </div>
          <Link
            href="/auth/login"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-7 py-3 font-label text-sm font-bold uppercase tracking-widest text-on-primary transition-opacity hover:opacity-90"
          >
            Sign in to fork
          </Link>
        </div>
      </GlassCard>
    )
  }

  return <BracketFork userId={user.id} />
}
