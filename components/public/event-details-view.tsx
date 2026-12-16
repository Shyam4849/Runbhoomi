'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin, Trophy, Users } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';
import {
  CompletedMatchCard,
  getSportEmoji,
  LiveMatchCard,
  UpcomingMatchCard,
} from '@/components/shared/match-cards';
import { Skeleton } from '@/components/ui/feedback';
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
    <div className="live-hub-canvas min-h-screen text-[#1E1F16]">
      <Navbar variant="live-hub" realtimeStatus={realtimeStatus} />

      <main className="relative mx-auto max-w-6xl space-y-6 px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6D5] bg-[#FAF9F3] px-3.5 py-1.5 text-xs font-semibold text-[#1E1F16] shadow-xs transition hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Live Scores
        </Link>

        {eventQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-44 rounded-[28px] bg-[#ECE8D4]" />
            <Skeleton className="h-64 rounded-[28px] bg-[#ECE8D4]" />
          </div>
        ) : eventQuery.isError || !data ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            {(eventQuery.error as Error)?.message ?? 'Unable to load event details.'}
          </div>
        ) : (
          <>
            {/* Event Banner */}
            <div className="rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-5 shadow-[0_8px_28px_-10px_rgba(30,31,22,0.08)] sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1E1F16] shadow-xs ring-1 ring-black/[0.05]">
                  <span>{getSportEmoji(data.event.category)}</span>
                  {data.event.category}
                </span>
                <span className="rounded-full bg-[#F1EEE0] px-3 py-1 text-xs font-semibold text-[#5C5B4F]">
                  {data.event.tournament_format.replace('_', ' ')}
                </span>
                <span className="rounded-full bg-[#F1EEE0] px-3 py-1 text-xs font-semibold text-[#5C5B4F]">
                  {SCORING_TYPE_LABELS[data.event.scoring_type]}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider',
                    data.event.status === 'LIVE' && 'bg-[#1E1F16] text-[#FAF9F3]',
                    data.event.status === 'COMPLETED' && 'bg-[#EBE8D6] text-[#1E1F16]',
                    data.event.status === 'UPCOMING' && 'bg-[#F1EEE0] text-[#6E6D61]',
                    data.event.status === 'CANCELLED' && 'bg-[#F1EEE0]/70 text-[#6E6D61]'
                  )}
                >
                  {data.event.status === 'LIVE' ? (
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                  ) : null}
                  {data.event.status}
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1E1F16] sm:text-4xl">
                {data.event.name}
              </h1>
              {data.event.description ? (
                <p className="mt-2 max-w-3xl text-sm text-[#6E6D61]">{data.event.description}</p>
              ) : null}

              {/* 3 Clean White Info Tiles matching Reference Stat Cards */}
              <div className="mt-5 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                <div className="flex items-center gap-3 rounded-2xl border border-[#EAE6D5] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(30,31,22,0.04)]">
                  <Calendar className="h-4 w-4 shrink-0 text-[#6E6D61]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6D61]">
                      Date
                    </p>
                    <p className="truncate text-xs font-bold text-[#1E1F16] sm:text-sm">
                      {formatDateOnly(data.event.event_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-[#EAE6D5] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(30,31,22,0.04)]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#6E6D61]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6D61]">
                      Venue
                    </p>
                    <p className="truncate text-xs font-bold text-[#1E1F16] sm:text-sm">
                      {data.event.venue}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-[#EAE6D5] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(30,31,22,0.04)]">
                  <Users className="h-4 w-4 shrink-0 text-[#6E6D61]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6D61]">
                      Teams
                    </p>
                    <p className="truncate text-xs font-bold text-[#1E1F16] sm:text-sm">
                      {data.teams.length} Participating
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Participating Teams */}
            <section className="space-y-3.5">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                  Participating Teams
                </h2>
                <span className="rounded-full bg-[#ECE9DA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1E1F16]">
                  {data.teams.length}
                </span>
              </div>
              {data.teams.length === 0 ? (
                <div className="rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-6 text-sm text-[#6E6D61]">
                  No teams registered for this event yet.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                  {data.teams.map((team, idx) => (
                    <div
                      key={team.id}
                      className="flex items-center gap-3 rounded-[22px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-3.5 shadow-[0_6px_20px_-10px_rgba(30,31,22,0.07)]"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-mono text-xs font-extrabold text-[#1E1F16] shadow-[0_2px_8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05]">
                        {team.short_code ?? `#${team.seed_number ?? idx + 1}`}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#1E1F16]">{team.name}</p>
                        {team.department_or_house ? (
                          <p className="truncate text-xs text-[#6E6D61]">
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
              <section className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                  <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                    Live Matches
                  </h2>
                  <span className="rounded-full bg-[#1E1F16] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FAF9F3]">
                    {data.liveMatches.length}
                  </span>
                </div>
                <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                  {data.liveMatches.map((m, idx) => (
                    <LiveMatchCard
                      key={m.id}
                      match={m}
                      featured={idx === 0}
                      variant="live-hub"
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {/* Upcoming Schedule */}
            <section className="space-y-3.5">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                  Upcoming Schedule
                </h2>
                <span className="rounded-full bg-[#ECE9DA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1E1F16]">
                  {data.upcomingMatches.length}
                </span>
              </div>
              {data.upcomingMatches.length === 0 ? (
                <div className="rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-6 text-sm text-[#6E6D61]">
                  No upcoming fixtures remaining for this event.
                </div>
              ) : (
                <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                  {data.upcomingMatches.map((m) => (
                    <UpcomingMatchCard key={m.id} match={m} variant="live-hub" />
                  ))}
                </div>
              )}
            </section>

            {/* Completed Results & Winners */}
            <section className="space-y-3.5 pb-10">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#1E1F16]" />
                <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                  Results &amp; Winners
                </h2>
                <span className="rounded-full bg-[#ECE9DA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1E1F16]">
                  {data.completedMatches.length}
                </span>
              </div>
              {data.completedMatches.length === 0 ? (
                <div className="rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-6 text-sm text-[#6E6D61]">
                  No completed matches yet.
                </div>
              ) : (
                <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                  {data.completedMatches.map((m) => (
                    <CompletedMatchCard key={m.id} match={m} variant="live-hub" />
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
