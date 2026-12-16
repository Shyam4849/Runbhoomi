'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin, Trophy, Users } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';
import {
  CompletedMatchCard,
  LiveMatchCard,
  UpcomingMatchCard,
} from '@/components/shared/match-cards';
import { Alert, Skeleton } from '@/components/ui/feedback';
import { publicApi } from '@/lib/api';
import { useRealtimeSportsSync } from '@/lib/supabase-realtime';
import { cn, formatDateOnly, SCORING_TYPE_LABELS } from '@/lib/utils';

export function EventDetailsView({ eventId }: { eventId: string }) {
  const realtimeStatus = useRealtimeSportsSync(
    [['public', 'event', eventId]],
    `event-detail-${eventId}`
  );

  const eventQuery = useQuery({
    queryKey: ['public', 'event', eventId],
    queryFn: () => publicApi.getEventDetails(eventId),
  });

  const data = eventQuery.data;

  return (
    <div className="min-h-screen bg-[#0B0D0A] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(204,255,0,0.14),transparent_68%)]"
      />
      <Navbar variant="broadcast" realtimeStatus={realtimeStatus} />

      <main className="relative mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#171A15] px-3.5 py-1.5 text-xs font-semibold text-zinc-300 ring-1 ring-white/10 hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Live Scores
        </Link>

        {eventQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-44 rounded-[28px] bg-white/10" />
            <Skeleton className="h-64 rounded-[28px] bg-white/10" />
          </div>
        ) : eventQuery.isError || !data ? (
          <Alert variant="error">
            {(eventQuery.error as Error)?.message ?? 'Unable to load event details.'}
          </Alert>
        ) : (
          <>
            {/* Event Banner */}
            <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#171B14] to-[#1E2712] p-6 shadow-2xl sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#CCFF00] px-3 py-1 text-xs font-extrabold text-[#0B0D0A]">
                  {data.event.category}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-200">
                  {data.event.tournament_format.replace('_', ' ')}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-200">
                  {SCORING_TYPE_LABELS[data.event.scoring_type]}
                </span>
                <span
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold',
                    data.event.status === 'LIVE' && 'bg-rose-500/20 text-rose-400',
                    data.event.status === 'COMPLETED' && 'bg-emerald-500/20 text-emerald-300',
                    data.event.status === 'UPCOMING' && 'bg-amber-400/20 text-amber-300'
                  )}
                >
                  {data.event.status}
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-4xl">
                {data.event.name}
              </h1>
              {data.event.description ? (
                <p className="mt-2 max-w-3xl text-sm text-zinc-300">{data.event.description}</p>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-6 text-sm text-zinc-200">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#CCFF00]" />
                  {formatDateOnly(data.event.event_date)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#CCFF00]" />
                  {data.event.venue}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#CCFF00]" />
                  {data.teams.length} Participating Teams
                </span>
              </div>
            </div>

            {/* Participating Teams */}
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-white">Participating Teams</h2>
              {data.teams.length === 0 ? (
                <div className="rounded-[24px] border border-white/10 bg-[#171A15] p-6 text-sm text-zinc-400">
                  No teams registered for this event yet.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                  {data.teams.map((team, idx) => (
                    <div
                      key={team.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#171A15] p-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#252A22] font-mono text-xs font-extrabold text-[#CCFF00]">
                        {team.short_code ?? `#${team.seed_number ?? idx + 1}`}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{team.name}</p>
                        {team.department_or_house ? (
                          <p className="truncate text-xs text-zinc-400">
                            {team.department_or_house}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Live Matches */}
            {data.liveMatches.length > 0 ? (
              <section className="space-y-3">
                <h2 className="text-lg font-extrabold text-white">
                  Live Matches ({data.liveMatches.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {data.liveMatches.map((m, idx) => (
                    <LiveMatchCard key={m.id} match={m} featured={idx === 0} />
                  ))}
                </div>
              </section>
            ) : null}

            {/* Upcoming Schedule */}
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-white">
                Upcoming Schedule ({data.upcomingMatches.length})
              </h2>
              {data.upcomingMatches.length === 0 ? (
                <div className="rounded-[24px] border border-white/10 bg-[#171A15] p-6 text-sm text-zinc-400">
                  No upcoming fixtures remaining for this event.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {data.upcomingMatches.map((m) => (
                    <UpcomingMatchCard key={m.id} match={m} />
                  ))}
                </div>
              )}
            </section>

            {/* Completed Results & Winners */}
            <section className="space-y-3 pb-10">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#CCFF00]" />
                <h2 className="text-lg font-extrabold text-white">
                  Results & Winners ({data.completedMatches.length})
                </h2>
              </div>
              {data.completedMatches.length === 0 ? (
                <div className="rounded-[24px] border border-white/10 bg-[#171A15] p-6 text-sm text-zinc-400">
                  No completed matches yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {data.completedMatches.map((m) => (
                    <CompletedMatchCard key={m.id} match={m} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
