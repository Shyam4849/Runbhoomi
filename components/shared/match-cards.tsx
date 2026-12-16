'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Award,
  Calendar,
  Clock,
  MapPin,
  Radio,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import type { Match, MatchResultDetails, ScoringType, Team } from '@/lib/types';
import {
  cn,
  formatDateOnly,
  formatDateTime,
  formatScoreValue,
  formatTimeOnly,
  SCORING_TYPE_LABELS,
} from '@/lib/utils';

export type MatchCardVariant = 'classic' | 'live-hub';

export function getSportEmoji(category?: string | null): string {
  if (!category) return '🏆';
  const c = category.toLowerCase();
  if (c.includes('basket')) return '🏀';
  if (c.includes('foot') || c.includes('soccer')) return '⚽';
  if (c.includes('volley')) return '🏐';
  if (c.includes('cricket')) return '🏏';
  if (c.includes('badminton') || c.includes('tennis')) return '🏸';
  if (c.includes('kabaddi')) return '🤼';
  if (c.includes('race') || c.includes('run') || c.includes('athletic') || c.includes('jump')) {
    return '🏃';
  }
  if (c.includes('tug')) return '🪢';
  return '🏆';
}

export function getTeamMonogram(team: Team | null, fallback: string): string {
  if (team?.short_code) return team.short_code.slice(0, 4).toUpperCase();
  if (!team?.name) return fallback;
  const words = team.name.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return team.name.slice(0, 3).toUpperCase();
}

export function formatMatchSideDisplay(
  score: number,
  scoringType: ScoringType,
  side: 'A' | 'B',
  details?: MatchResultDetails | null
): string {
  if (scoringType === 'TIME_BASED') {
    const rawTime = side === 'A' ? details?.timeA : details?.timeB;
    if (score > 0) return formatScoreValue(score, scoringType);
    return rawTime?.trim() ? rawTime.trim() : '--';
  }
  if (scoringType === 'DISTANCE_BASED') {
    const best = side === 'A' ? details?.bestDistanceA : details?.bestDistanceB;
    const val = score > 0 ? score : (best ?? 0);
    if (val > 0) {
      const unit = details?.unit?.trim() || 'm';
      return `${Number(val).toFixed(2)}${unit}`;
    }
    return '--';
  }
  return formatScoreValue(score, scoringType);
}

export function TeamCrest({
  team,
  fallback,
  tone = 'dark',
  size = 'md',
}: {
  team: Team | null;
  fallback: string;
  tone?: 'dark' | 'lime' | 'winner' | 'cream' | 'cream-winner';
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-mono font-extrabold tracking-tight',
        size === 'sm' && 'h-9 w-9 text-[11px]',
        size === 'md' && 'h-11 w-11 text-xs sm:h-12 sm:w-12',
        size === 'lg' && 'h-14 w-14 text-sm sm:h-16 sm:w-16',
        tone === 'lime' && 'bg-[#0B0D0A] text-[#CCFF00] shadow-inner ring-2 ring-[#0B0D0A]/15',
        tone === 'winner' && 'bg-[#CCFF00] text-[#0B0D0A] shadow-inner ring-2 ring-[#CCFF00]/40',
        tone === 'dark' && 'bg-[#252A22] text-white shadow-inner ring-1 ring-white/15',
        tone === 'cream' &&
          'bg-white text-[#1E1F16] shadow-[0_2px_10px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05]',
        tone === 'cream-winner' &&
          'bg-white text-[#1E1F16] shadow-[0_2px_12px_rgba(30,31,22,0.12)] ring-2 ring-[#1E1F16]'
      )}
    >
      {getTeamMonogram(team, fallback)}
    </div>
  );
}

function MultiSportDetailsStrip({
  match,
  tone = 'dark',
}: {
  match: Match;
  tone?: 'dark' | 'cream';
}) {
  const scoringType = match.event?.scoring_type ?? 'POINTS_BASED';
  const details = match.match_result?.details;
  const sets = details?.sets ?? [];

  if (scoringType === 'SETS_BASED' && sets.length > 0) {
    return (
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {sets.map((s) => (
          <span
            key={s.setNumber}
            className={cn(
              'rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold',
              tone === 'cream'
                ? 'bg-[#EBE8D2] text-[#202116] ring-1 ring-[#E5E2CC]'
                : 'bg-[#163020]/70 text-[#DCEAD8] ring-1 ring-white/10'
            )}
          >
            S{s.setNumber}: {s.scoreA}-{s.scoreB}
          </span>
        ))}
      </div>
    );
  }

  if (scoringType === 'WINNER_BASED' && details?.selectedWinnerSide) {
    const label =
      details.selectedWinnerSide === 'TIE'
        ? 'Tie Decision'
        : `Winner: ${
            details.selectedWinnerSide === 'A'
              ? match.team_a?.name ?? 'Team A'
              : match.team_b?.name ?? 'Team B'
          }`;
    return (
      <div className="mt-2.5 flex justify-center">
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
            tone === 'cream'
              ? 'bg-[#F1EEE0] text-[#1E1F16] ring-1 ring-[#E6E3D4]'
              : 'bg-[#163020]/60 text-[#D2EE77] ring-1 ring-[#D2EE77]/25'
          )}
        >
          {label}
        </span>
      </div>
    );
  }

  return null;
}

/**
 * High-contrast dark & volt-lime scoreboard card inspired by modern live sports apps.
 * Supports `featured` mode (vibrant #CCFF00 volt-lime card) and dark broadcast card mode.
 */
export function LiveMatchCard({
  match,
  featured = false,
  variant = 'classic',
}: {
  match: Match;
  featured?: boolean;
  variant?: MatchCardVariant;
}) {
  const scoringType = match.event?.scoring_type ?? 'POINTS_BASED';
  const sets = match.match_result?.details?.sets ?? [];
  const details = match.match_result?.details;

  if (variant === 'live-hub') {
    const scoreA = formatMatchSideDisplay(match.score_a, scoringType, 'A', details);
    const scoreB = formatMatchSideDisplay(match.score_b, scoringType, 'B', details);
    const isScoreCompact = scoreA.length > 4 || scoreB.length > 4;

    return (
      <Link
        href={`/events/${match.event_id}`}
        className="group flex h-full flex-col justify-between rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-5 text-[#1E1F16] shadow-[0_8px_24px_-10px_rgba(30,31,22,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCAB4] hover:bg-white"
      >
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[#6E6D61]">
              <span className="shrink-0">{getSportEmoji(match.event?.category)}</span>
              <span className="truncate">
                {match.event?.name ?? 'Live Event'} · {match.round_name}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1E1F16] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#FAF9F3]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
              Live
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 sm:gap-3">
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
                  isScoreCompact ? 'text-xl sm:text-2xl' : 'text-[28px] sm:text-[34px]'
                )}
              >
                <span>{scoreA}</span>
                <span className="mx-0.5 text-[#161612]">-</span>
                <span>{scoreB}</span>
              </div>
              <span className="mt-4 font-mono text-[11px] font-medium tabular-nums text-[#6E6D61]">
                {formatTimeOnly(match.started_at ?? match.scheduled_at)}
              </span>
              {scoringType !== 'POINTS_BASED' ? (
                <span className="mt-1 text-[10px] font-medium text-[#6E6D61]">
                  {SCORING_TYPE_LABELS[scoringType].split(' (')[0]}
                </span>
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

          <MultiSportDetailsStrip match={match} tone="cream" />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-2 text-[11px] text-[#6E6D61]">
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-[#7C7B6E]" />
            <span className="truncate">{match.venue}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#1E1F16] group-hover:underline">
            Event
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </Link>
    );
  }

  if (featured) {
    return (
      <div className="group relative overflow-hidden rounded-[28px] bg-[#CCFF00] p-5 text-[#0B0D0A] shadow-[0_20px_50px_-15px_rgba(204,255,0,0.35)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-xs font-extrabold uppercase tracking-wider text-[#0B0D0A]/80">
              {match.event?.name ?? 'Live Match'}
            </span>
            <span className="rounded-full bg-[#0B0D0A]/10 px-2.5 py-0.5 text-[11px] font-bold">
              {match.round_name}
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0B0D0A] px-3 py-1 text-[11px] font-bold text-white">
            <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
            Live
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
          <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
            <TeamCrest team={match.team_a} fallback="TA" tone="lime" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold sm:text-base">
                {match.team_a?.name ?? 'TBD'}
              </p>
              {match.team_a?.department_or_house ? (
                <p className="truncate text-[11px] font-medium text-[#0B0D0A]/65">
                  {match.team_a.department_or_house}
                </p>
              ) : null}
            </div>
          </div>

          <div className="px-2 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B0D0A]/65">
              Started {formatTimeOnly(match.started_at ?? match.scheduled_at)}
            </p>
            <div className="mt-0.5 flex items-center justify-center gap-2 font-mono text-3xl font-black tabular-nums tracking-tight sm:text-5xl">
              <span>{formatScoreValue(match.score_a, scoringType)}</span>
              <span className="text-xl opacity-45">:</span>
              <span>{formatScoreValue(match.score_b, scoringType)}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 text-center sm:flex-row-reverse sm:text-right">
            <TeamCrest team={match.team_b} fallback="TB" tone="lime" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold sm:text-base">
                {match.team_b?.name ?? 'TBD'}
              </p>
              {match.team_b?.department_or_house ? (
                <p className="truncate text-[11px] font-medium text-[#0B0D0A]/65">
                  {match.team_b.department_or_house}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {scoringType === 'SETS_BASED' && sets.length > 0 ? (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {sets.map((s) => (
              <span
                key={s.setNumber}
                className="rounded-full bg-[#0B0D0A]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold"
              >
                S{s.setNumber}: {s.scoreA}-{s.scoreB}
              </span>
            ))}
          </div>
        ) : null}

        <Link
          href={`/events/${match.event_id}`}
          className="mt-4 flex items-center justify-between rounded-2xl bg-[#0B0D0A]/10 px-4 py-2.5 text-xs font-bold transition-colors hover:bg-[#0B0D0A]/15"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {match.venue} · {match.event?.category ?? 'Sports'}
          </span>
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0B0D0A] text-[#CCFF00]">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="group rounded-[26px] border border-white/10 bg-[#171A15] p-5 text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CCFF00]/40">
      {/* Top row: Team A name | Live Indicator | Team B name */}
      <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs font-bold uppercase tracking-wider">
        <span className="truncate text-zinc-300">{match.team_a?.name ?? 'TBD'}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold normal-case text-rose-400 ring-1 ring-rose-500/30">
          <Radio className="h-3 w-3 animate-pulse" />
          Live
        </span>
        <span className="truncate text-right text-zinc-300">{match.team_b?.name ?? 'TBD'}</span>
      </div>

      {/* Main 3-column Scoreboard Row (matches Screen 3 SCORES card) */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-1">
        <div className="flex items-center gap-3">
          <TeamCrest team={match.team_a} fallback="TA" tone="dark" />
          <span className="font-mono text-3xl font-black tabular-nums tracking-tight text-white sm:text-4xl">
            {formatScoreValue(match.score_a, scoringType)}
          </span>
        </div>

        <div className="mx-auto flex flex-col items-center justify-center rounded-2xl bg-[#22261F] px-3 py-1.5 text-center ring-1 ring-white/5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#CCFF00]">
            {match.round_name}
          </span>
          <span className="font-mono text-[11px] font-semibold text-zinc-400">
            {formatTimeOnly(match.started_at ?? match.scheduled_at)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-3xl font-black tabular-nums tracking-tight text-white sm:text-4xl">
            {formatScoreValue(match.score_b, scoringType)}
          </span>
          <TeamCrest team={match.team_b} fallback="TB" tone="dark" />
        </div>
      </div>

      {scoringType === 'SETS_BASED' && sets.length > 0 ? (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {sets.map((s) => (
            <span
              key={s.setNumber}
              className="rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
            >
              S{s.setNumber}: {s.scoreA}-{s.scoreB}
            </span>
          ))}
        </div>
      ) : null}

      {/* Bottom Event / Key Match Link Strip */}
      <Link
        href={`/events/${match.event_id}`}
        className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-[#10130E] px-3.5 py-2.5 text-xs text-zinc-300 ring-1 ring-white/5 transition-colors hover:ring-[#CCFF00]/40"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#CCFF00] text-[#0B0D0A]">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <span className="truncate font-medium">
            <strong className="text-white">{match.event?.name ?? 'Event'}</strong> · {match.venue}
          </span>
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-[#CCFF00] group-hover:text-[#0B0D0A]">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}

export function UpcomingMatchCard({
  match,
  variant = 'classic',
}: {
  match: Match;
  variant?: MatchCardVariant;
}) {
  if (variant === 'live-hub') {
    return (
      <Link
        href={`/events/${match.event_id}`}
        className="group flex h-full flex-col justify-between rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-5 text-[#1E1F16] shadow-[0_8px_24px_-10px_rgba(30,31,22,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCAB4] hover:bg-white"
      >
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[#6E6D61]">
              <span className="shrink-0">{getSportEmoji(match.event?.category)}</span>
              <span className="truncate">
                {match.event?.name ?? 'Sport Event'} · {match.round_name}
              </span>
            </span>
            <span className="shrink-0 rounded-full bg-[#F1EEE0] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5C5B4F]">
              Upcoming
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 sm:gap-3">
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

            <div className="flex flex-col items-center justify-center px-1 pt-3 text-center sm:pt-4">
              <span className="font-mono text-lg font-extrabold tracking-tight text-[#161612] sm:text-xl">
                {formatTimeOnly(match.scheduled_at)}
              </span>
              <span className="mt-4 text-[11px] font-medium text-[#6E6D61]">VS</span>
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
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-2 text-[11px] text-[#6E6D61]">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3 text-[#7C7B6E]" />
            {formatDateOnly(match.scheduled_at)}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-[#7C7B6E]" />
            <span className="truncate">{match.venue}</span>
          </span>
        </div>
      </Link>
    );
  }

  return (
    <div className="group rounded-[24px] border border-white/10 bg-[#171A15] p-5 text-white transition-all hover:border-white/25">
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          href={`/events/${match.event_id}`}
          className="truncate text-xs font-extrabold uppercase tracking-wider text-[#CCFF00] hover:underline"
        >
          {match.event?.name ?? 'Sport Event'}
        </Link>
        <span className="shrink-0 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/25">
          {match.round_name}
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <TeamCrest team={match.team_a} fallback="TA" tone="dark" />
          <p className="truncate text-sm font-bold text-white">{match.team_a?.name ?? 'TBD'}</p>
        </div>

        <span className="rounded-full bg-[#22261F] px-3 py-1 font-mono text-[11px] font-extrabold text-zinc-400 ring-1 ring-white/10">
          VS
        </span>

        <div className="flex items-center justify-end gap-2.5 min-w-0">
          <p className="truncate text-right text-sm font-bold text-white">
            {match.team_b?.name ?? 'TBD'}
          </p>
          <TeamCrest team={match.team_b} fallback="TB" tone="dark" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[#CCFF00]" />
          {formatDateOnly(match.scheduled_at)} · {formatTimeOnly(match.scheduled_at)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-zinc-500" />
          {match.venue}
        </span>
      </div>
    </div>
  );
}

export function CompletedMatchCard({
  match,
  variant = 'classic',
}: {
  match: Match;
  variant?: MatchCardVariant;
}) {
  const scoringType = match.event?.scoring_type ?? 'POINTS_BASED';
  const details = match.match_result?.details;
  const aWon = Boolean(match.winner_team_id && match.winner_team_id === match.team_a_id);
  const bWon = Boolean(match.winner_team_id && match.winner_team_id === match.team_b_id);

  if (variant === 'live-hub') {
    const scoreA = formatMatchSideDisplay(match.score_a, scoringType, 'A', details);
    const scoreB = formatMatchSideDisplay(match.score_b, scoringType, 'B', details);
    const isScoreCompact = scoreA.length > 4 || scoreB.length > 4;

    return (
      <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-5 text-[#1E1F16] shadow-[0_8px_24px_-10px_rgba(30,31,22,0.08)] transition-all hover:border-[#CFCAB4]">
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-2 text-[11px]">
            <Link
              href={`/events/${match.event_id}`}
              className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[#6E6D61] hover:text-[#1E1F16]"
            >
              <span className="shrink-0">{getSportEmoji(match.event?.category)}</span>
              <span className="truncate">
                {match.event?.name ?? 'Sport Event'} · {match.round_name}
              </span>
            </Link>
            <span className="shrink-0 rounded-full bg-[#1E1F16] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#FAF9F3]">
              FINAL
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 sm:gap-3">
            <div className="flex min-w-0 flex-col items-center text-center">
              <TeamCrest
                team={match.team_a}
                fallback="TA"
                tone={aWon ? 'cream-winner' : 'cream'}
                size="lg"
              />
              <p
                className={cn(
                  'mt-2.5 line-clamp-2 w-full text-xs leading-snug sm:text-sm',
                  aWon ? 'font-bold text-[#1E1F16]' : 'font-medium text-[#5A5A4E]'
                )}
              >
                {match.team_a?.name ?? 'Team A'}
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
                  isScoreCompact ? 'text-xl sm:text-2xl' : 'text-[28px] sm:text-[34px]'
                )}
              >
                <span>{scoreA}</span>
                <span className="mx-0.5 text-[#161612]">-</span>
                <span>{scoreB}</span>
              </div>
              <span className="mt-4 font-mono text-[11px] font-medium tabular-nums text-[#6E6D61]">
                {formatTimeOnly(match.completed_at ?? match.scheduled_at)}
              </span>
            </div>

            <div className="flex min-w-0 flex-col items-center text-center">
              <TeamCrest
                team={match.team_b}
                fallback="TB"
                tone={bWon ? 'cream-winner' : 'cream'}
                size="lg"
              />
              <p
                className={cn(
                  'mt-2.5 line-clamp-2 w-full text-xs leading-snug sm:text-sm',
                  bWon ? 'font-bold text-[#1E1F16]' : 'font-medium text-[#5A5A4E]'
                )}
              >
                {match.team_b?.name ?? 'Team B'}
              </p>
              {match.team_b?.department_or_house ? (
                <p className="mt-0.5 w-full truncate text-[10px] text-[#6E6D61]">
                  {match.team_b.department_or_house}
                </p>
              ) : null}
            </div>
          </div>

          <MultiSportDetailsStrip match={match} tone="cream" />
        </div>

        <div className="mt-4 space-y-1.5 pt-2 text-xs">
          {match.is_tie ? (
            <div className="flex items-center gap-1.5 font-semibold text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {match.winning_margin ?? 'Match tied — official decision pending'}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#EFECE0] px-2.5 py-0.5 font-bold text-[#1E1F16]">
                <Trophy className="h-3 w-3 shrink-0 text-[#1E1F16]" />
                <span className="truncate">{match.winner_team?.name ?? 'Winner Declared'}</span>
              </span>
              {match.winning_margin ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E6D61]">
                  <Award className="h-3 w-3 shrink-0" />
                  {match.winning_margin}
                </span>
              ) : null}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E6D61]">
            <span className="truncate">
              {match.runner_up_team ? `Runner-up: ${match.runner_up_team.name}` : match.venue}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDateTime(match.completed_at)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] border border-white/10 bg-[#171A15] p-5 text-white transition-all hover:border-white/25">
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          href={`/events/${match.event_id}`}
          className="truncate text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-[#CCFF00]"
        >
          {match.event?.name ?? 'Sport Event'} · {match.round_name}
        </Link>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-500/30">
          FINAL
        </span>
      </div>

      <div className="space-y-2.5 rounded-2xl bg-[#10130E] p-3.5 ring-1 ring-white/5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <TeamCrest team={match.team_a} fallback="TA" tone={aWon ? 'winner' : 'dark'} />
            <span
              className={cn(
                'truncate text-sm font-bold',
                aWon ? 'text-[#CCFF00]' : 'text-zinc-300'
              )}
            >
              {match.team_a?.name ?? 'Team A'}
            </span>
          </div>
          <span
            className={cn(
              'font-mono text-xl font-black tabular-nums',
              aWon ? 'text-[#CCFF00]' : 'text-white'
            )}
          >
            {formatScoreValue(match.score_a, scoringType)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <TeamCrest team={match.team_b} fallback="TB" tone={bWon ? 'winner' : 'dark'} />
            <span
              className={cn(
                'truncate text-sm font-bold',
                bWon ? 'text-[#CCFF00]' : 'text-zinc-300'
              )}
            >
              {match.team_b?.name ?? 'Team B'}
            </span>
          </div>
          <span
            className={cn(
              'font-mono text-xl font-black tabular-nums',
              bWon ? 'text-[#CCFF00]' : 'text-white'
            )}
          >
            {formatScoreValue(match.score_b, scoringType)}
          </span>
        </div>
      </div>

      <div className="mt-3.5 space-y-1.5 text-xs">
        {match.is_tie ? (
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{match.winning_margin ?? 'Match tied — official decision pending'}</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#CCFF00]">
              <Trophy className="h-3.5 w-3.5" />
              {match.winner_team?.name ?? 'Winner Declared'}
            </span>
            {match.winning_margin ? (
              <span className="inline-flex items-center gap-1 text-zinc-400">
                <Award className="h-3.5 w-3.5" />
                {match.winning_margin}
              </span>
            ) : null}
          </div>
        )}

        <div className="flex items-center justify-between text-zinc-500">
          <span>
            {match.runner_up_team ? `Runner-up: ${match.runner_up_team.name}` : match.venue}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDateTime(match.completed_at)}
          </span>
        </div>
      </div>
    </div>
  );
}
