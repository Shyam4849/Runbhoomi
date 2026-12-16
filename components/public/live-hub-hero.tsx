'use client';

import Link from 'next/link';
import { ArrowUpRight, MapPin, Megaphone, Radio } from 'lucide-react';
import {
  formatMatchSideDisplay,
  getSportEmoji,
  TeamCrest,
} from '@/components/shared/match-cards';
import type { Announcement, Match, SportsDaySettings } from '@/lib/types';
import { cn, formatTimeOnly, SCORING_TYPE_LABELS } from '@/lib/utils';

export type StatusFilter = 'ALL' | 'LIVE' | 'UPCOMING' | 'COMPLETED';

interface LiveHubHeroProps {
  settings?: SportsDaySettings;
  announcements: Announcement[];
  featuredMatch?: Match;
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  counts: {
    live: number;
    upcoming: number;
    completed: number;
  };
}

export function LiveHubHero({
  settings,
  announcements,
  featuredMatch,
  statusFilter,
  onStatusChange,
  counts,
}: LiveHubHeroProps) {
  const tabs: Array<{ id: StatusFilter; label: string; count?: number }> = [
    { id: 'ALL', label: 'Overview' },
    { id: 'LIVE', label: 'Live', count: counts.live },
    { id: 'UPCOMING', label: 'Upcoming', count: counts.upcoming },
    { id: 'COMPLETED', label: 'Final', count: counts.completed },
  ];

  return (
    <section className="space-y-4">
      {/* Reference-Matched Minimalist Ivory Hero Card */}
      <div className="overflow-hidden rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-4 text-[#1E1F16] shadow-[0_8px_28px_-10px_rgba(30,31,22,0.08)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#F1EEE0] px-3 py-1 text-[11px] font-semibold text-[#3C3D32]">
            <Radio className="h-3 w-3 shrink-0 animate-pulse text-[#1E1F16]" />
            <span className="truncate">
              {settings?.college_name ?? 'College Sports Complex'}
            </span>
          </div>

          {featuredMatch ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1E1F16] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FAF9F3]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
              Live · {featuredMatch.round_name}
            </span>
          ) : (
            <span className="rounded-full bg-[#F1EEE0] px-2.5 py-1 text-[11px] font-semibold text-[#6E6D61]">
              {settings?.edition_year ? `Edition ${settings.edition_year}` : 'Live Hub'}
            </span>
          )}
        </div>

        {featuredMatch ? (
          <FeaturedLiveShowcase
            match={featuredMatch}
            counts={counts}
            onStatusChange={onStatusChange}
          />
        ) : (
          <div className="mt-4 space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1E1F16] sm:text-3xl">
                {settings?.sports_day_name ?? 'Runbhoomi'} Live Scores
              </h1>
              <p className="mt-1 max-w-2xl text-xs font-medium text-[#6E6D61] sm:text-sm">
                {settings?.tagline ??
                  'Real-time scores, fixtures, venues, and official tournament results'}
              </p>
            </div>

            {/* 3 Clean White Stat Tiles matching Reference Screen 3 */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onStatusChange('LIVE')}
                className="cursor-pointer rounded-2xl border border-[#EAE6D5] bg-white px-2.5 py-3 text-center shadow-[0_2px_10px_rgba(30,31,22,0.04)] transition hover:border-[#1E1F16]/30"
              >
                <p className="text-[11px] font-medium text-[#6E6D61]">Live</p>
                <p className="mt-0.5 font-mono text-xl font-black tabular-nums text-[#1E1F16] sm:text-2xl">
                  {counts.live}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onStatusChange('UPCOMING')}
                className="cursor-pointer rounded-2xl border border-[#EAE6D5] bg-white px-2.5 py-3 text-center shadow-[0_2px_10px_rgba(30,31,22,0.04)] transition hover:border-[#1E1F16]/30"
              >
                <p className="text-[11px] font-medium text-[#6E6D61]">Upcoming</p>
                <p className="mt-0.5 font-mono text-xl font-black tabular-nums text-[#1E1F16] sm:text-2xl">
                  {counts.upcoming}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onStatusChange('COMPLETED')}
                className="cursor-pointer rounded-2xl border border-[#EAE6D5] bg-white px-2.5 py-3 text-center shadow-[0_2px_10px_rgba(30,31,22,0.04)] transition hover:border-[#1E1F16]/30"
              >
                <p className="text-[11px] font-medium text-[#6E6D61]">Final</p>
                <p className="mt-0.5 font-mono text-xl font-black tabular-nums text-[#1E1F16] sm:text-2xl">
                  {counts.completed}
                </p>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reference-Matched Pill Status Tabs (Screen 2: Home | Replays | ...) */}
      <div
        role="tablist"
        aria-label="Match status filter"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5"
      >
        {tabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onStatusChange(tab.id)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
                active
                  ? 'bg-[#1E1F16] text-[#FAF9F3] shadow-sm'
                  : 'border border-[#E6E3D4] bg-[#FAF9F3] text-[#4C4D41] hover:bg-white hover:text-[#1E1F16]'
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' ? (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none',
                    active
                      ? 'bg-white/20 text-[#FAF9F3]'
                      : 'bg-[#ECE9DA] text-[#3C3D32]'
                  )}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Active Announcements Banner */}
      {announcements.length > 0 ? (
        <div className="space-y-2">
          {announcements.slice(0, 2).map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 rounded-2xl border border-[#EAE6D5] bg-[#FAF9F3] px-3.5 py-2.5 text-xs text-[#1E1F16] shadow-xs sm:px-4 sm:text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFECE0] text-[#1E1F16]">
                <Megaphone className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <span className="font-bold text-[#1E1F16]">{item.title}: </span>
                <span className="text-[#6E6D61]">{item.message}</span>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function FeaturedLiveShowcase({
  match,
  counts,
  onStatusChange,
}: {
  match: Match;
  counts: { live: number; upcoming: number; completed: number };
  onStatusChange: (status: StatusFilter) => void;
}) {
  const scoringType = match.event?.scoring_type ?? 'POINTS_BASED';
  const details = match.match_result?.details;
  const sets = details?.sets ?? [];
  const scoreA = formatMatchSideDisplay(match.score_a, scoringType, 'A', details);
  const scoreB = formatMatchSideDisplay(match.score_b, scoringType, 'B', details);
  const isScoreCompact = scoreA.length > 4 || scoreB.length > 4;

  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6E6D61]">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <span>{getSportEmoji(match.event?.category)}</span>
          <span className="truncate">
            {match.event?.category ?? 'Sport'} · {match.event?.name ?? 'Live Match'}
          </span>
        </span>
        <span className="shrink-0 font-mono text-[11px]">
          {formatTimeOnly(match.started_at ?? match.scheduled_at)}
        </span>
      </div>

      {/* Reference 3-Column Scoreboard inside Hero */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 py-1 sm:gap-4">
        <div className="flex min-w-0 flex-col items-center text-center">
          <TeamCrest team={match.team_a} fallback="TA" tone="cream" size="lg" />
          <p className="mt-2.5 line-clamp-2 w-full text-xs font-medium leading-snug text-[#1E1F16] sm:text-sm">
            {match.team_a?.name ?? 'TBD'}
          </p>
          {match.team_a?.department_or_house ? (
            <p className="mt-0.5 w-full truncate text-[10px] text-[#6E6D61]">
              {match.team_a.department_or_house}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col items-center justify-center px-1 pt-2.5 text-center sm:pt-3.5">
          <div
            className={cn(
              'flex items-baseline justify-center font-extrabold leading-none tracking-tight tabular-nums text-[#161612]',
              isScoreCompact ? 'text-2xl sm:text-3xl' : 'text-[32px] sm:text-[42px]'
            )}
          >
            <span>{scoreA}</span>
            <span className="mx-0.5 text-[#161612]">-</span>
            <span>{scoreB}</span>
          </div>
          <p className="mt-3.5 font-mono text-[11px] font-medium tabular-nums text-[#6E6D61]">
            {formatTimeOnly(match.started_at ?? match.scheduled_at)}
          </p>
          {scoringType !== 'POINTS_BASED' ? (
            <p className="mt-0.5 text-[10px] font-medium text-[#6E6D61]">
              {SCORING_TYPE_LABELS[scoringType].split(' (')[0]}
            </p>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col items-center text-center">
          <TeamCrest team={match.team_b} fallback="TB" tone="cream" size="lg" />
          <p className="mt-2.5 line-clamp-2 w-full text-xs font-medium leading-snug text-[#1E1F16] sm:text-sm">
            {match.team_b?.name ?? 'TBD'}
          </p>
          {match.team_b?.department_or_house ? (
            <p className="mt-0.5 w-full truncate text-[10px] text-[#6E6D61]">
              {match.team_b.department_or_house}
            </p>
          ) : null}
        </div>
      </div>

      {scoringType === 'SETS_BASED' && sets.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-1.5">
          {sets.map((s) => (
            <span
              key={s.setNumber}
              className="rounded-full bg-[#F1EEE0] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1E1F16] ring-1 ring-[#E6E3D4]"
            >
              S{s.setNumber}: {s.scoreA}-{s.scoreB}
            </span>
          ))}
        </div>
      ) : null}

      {/* 3 Clean White Stat/Action Tiles */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => onStatusChange('LIVE')}
          className="cursor-pointer rounded-2xl border border-[#EAE6D5] bg-white px-2 py-2.5 text-center transition hover:border-[#1E1F16]/30"
        >
          <p className="text-[10px] font-medium text-[#6E6D61]">Live Now</p>
          <p className="font-mono text-base font-black tabular-nums text-[#1E1F16] sm:text-lg">
            {counts.live}
          </p>
        </button>
        <button
          type="button"
          onClick={() => onStatusChange('UPCOMING')}
          className="cursor-pointer rounded-2xl border border-[#EAE6D5] bg-white px-2 py-2.5 text-center transition hover:border-[#1E1F16]/30"
        >
          <p className="text-[10px] font-medium text-[#6E6D61]">Upcoming</p>
          <p className="font-mono text-base font-black tabular-nums text-[#1E1F16] sm:text-lg">
            {counts.upcoming}
          </p>
        </button>
        <Link
          href={`/events/${match.event_id}`}
          className="group flex flex-col items-center justify-center rounded-2xl border border-[#EAE6D5] bg-white px-2 py-2.5 text-center transition hover:border-[#1E1F16] hover:bg-[#1E1F16] hover:text-[#FAF9F3]"
        >
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#6E6D61] group-hover:text-[#CFCFC4]">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            Venue
          </span>
          <span className="mt-0.5 inline-flex max-w-full items-center gap-0.5 truncate text-xs font-bold text-[#1E1F16] group-hover:text-[#FAF9F3]">
            <span className="truncate">{match.venue}</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </span>
        </Link>
      </div>
    </div>
  );
}
