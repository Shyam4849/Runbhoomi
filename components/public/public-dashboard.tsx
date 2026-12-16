'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  ClipboardCheck,
  Clock,
  Flame,
  Home,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { LiveHubHero, type StatusFilter } from '@/components/public/live-hub-hero';
import {
  CompletedMatchCard,
  getSportEmoji,
  LiveMatchCard,
  UpcomingMatchCard,
} from '@/components/shared/match-cards';
import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/feedback';
import { publicApi } from '@/lib/api';
import { useRealtimeSportsSync } from '@/lib/supabase-realtime';
import { cn, formatDateOnly, SCORING_TYPE_LABELS } from '@/lib/utils';

export function PublicDashboard() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const realtimeStatus = useRealtimeSportsSync(
    [['public', 'settings'], ['public', 'events'], ['public', 'matches']],
    'public-hub-live'
  );

  const settingsQuery = useQuery({
    queryKey: ['public', 'settings'],
    queryFn: () => publicApi.getSettings(),
  });

  const eventsQuery = useQuery({
    queryKey: ['public', 'events'],
    queryFn: () => publicApi.getEvents(),
  });

  const matchesQuery = useQuery({
    queryKey: ['public', 'matches'],
    queryFn: () => publicApi.getMatches(),
  });

  const events = useMemo(() => eventsQuery.data?.events ?? [], [eventsQuery.data]);
  const allMatches = useMemo(() => matchesQuery.data?.matches ?? [], [matchesQuery.data]);
  const settings = settingsQuery.data?.settings;
  const announcements = settingsQuery.data?.announcements ?? [];

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const ev of events) {
      if (ev.category) set.add(ev.category);
    }
    return ['ALL', ...Array.from(set).sort()];
  }, [events]);

  const availableDates = useMemo(() => {
    const set = new Set<string>();
    for (const m of allMatches) {
      if (m.status !== 'CANCELLED' && m.scheduled_at) {
        set.add(m.scheduled_at.slice(0, 10));
      }
    }
    for (const ev of events) {
      if (ev.event_date) set.add(ev.event_date);
    }
    return Array.from(set).sort();
  }, [allMatches, events]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredMatches = useMemo(() => {
    return allMatches.filter((m) => {
      if (m.status === 'CANCELLED') return false;
      if (
        categoryFilter !== 'ALL' &&
        m.event?.category?.toLowerCase() !== categoryFilter.toLowerCase()
      ) {
        return false;
      }
      if (dateFilter !== 'ALL' && !m.scheduled_at.startsWith(dateFilter)) {
        return false;
      }
      if (normalizedSearch) {
        const hay = [
          m.event?.name,
          m.event?.category,
          m.team_a?.name,
          m.team_b?.name,
          m.venue,
          m.round_name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(normalizedSearch)) return false;
      }
      return true;
    });
  }, [allMatches, categoryFilter, dateFilter, normalizedSearch]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (statusFilter !== 'ALL' && ev.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && ev.category.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      if (dateFilter !== 'ALL' && ev.event_date !== dateFilter) {
        return false;
      }
      if (normalizedSearch) {
        const hay = `${ev.name} ${ev.category} ${ev.venue}`.toLowerCase();
        if (!hay.includes(normalizedSearch)) return false;
      }
      return true;
    });
  }, [events, statusFilter, categoryFilter, dateFilter, normalizedSearch]);

  const liveMatches = filteredMatches.filter((m) => m.status === 'LIVE');
  const upcomingMatches = filteredMatches.filter((m) => m.status === 'UPCOMING');
  const completedMatches = filteredMatches.filter((m) => m.status === 'COMPLETED');

  const totalLiveCount = allMatches.filter((m) => m.status === 'LIVE').length;
  const totalUpcomingCount = allMatches.filter((m) => m.status === 'UPCOMING').length;
  const totalCompletedCount = allMatches.filter((m) => m.status === 'COMPLETED').length;

  const hasFacetOrSearchFilters =
    categoryFilter !== 'ALL' || dateFilter !== 'ALL' || normalizedSearch.length > 0;
  const featuredLiveMatch = hasFacetOrSearchFilters
    ? liveMatches[0]
    : (liveMatches[0] ?? allMatches.find((m) => m.status === 'LIVE'));
  const hasActiveFilters = statusFilter !== 'ALL' || hasFacetOrSearchFilters;

  const resetFilters = () => {
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setDateFilter('ALL');
    setSearchQuery('');
  };

  const isLoading = eventsQuery.isLoading || matchesQuery.isLoading;
  const hasError = eventsQuery.isError || matchesQuery.isError;

  const showLive = statusFilter === 'ALL' || statusFilter === 'LIVE';
  const showUpcoming = statusFilter === 'ALL' || statusFilter === 'UPCOMING';
  const showCompleted = statusFilter === 'ALL' || statusFilter === 'COMPLETED';

  return (
    <div className="live-hub-canvas min-h-screen pb-24 text-[#1E1F16] md:pb-10">
      <Navbar
        variant="live-hub"
        realtimeStatus={realtimeStatus}
        sportsDayName={settings?.sports_day_name}
      />

      <main className="relative mx-auto max-w-6xl space-y-6 px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8">
        {/* Reference-Styled Ivory Hero + Pill Status Tabs + Announcements */}
        <LiveHubHero
          settings={settings}
          announcements={announcements}
          featuredMatch={featuredLiveMatch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          counts={{
            live: totalLiveCount,
            upcoming: totalUpcomingCount,
            completed: totalCompletedCount,
          }}
        />

        {/* Circular Sports Strip */}
        <section aria-label="Filter by sport" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
              Sports &amp; Disciplines
            </h2>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E6E3D4] bg-[#FAF9F3] px-3 py-1 text-[11px] font-semibold text-[#1E1F16] transition hover:bg-[#1E1F16] hover:text-[#FAF9F3]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            ) : null}
          </div>

          <div className="no-scrollbar flex items-start gap-3 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              const label = cat === 'ALL' ? 'All Sports' : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(cat)}
                  className="group flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1.5 text-center"
                >
                  <span
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-full text-lg transition-all',
                      active
                        ? 'bg-[#1E1F16] text-[#FAF9F3] shadow-sm ring-2 ring-[#1E1F16] ring-offset-2 ring-offset-[#F4F2E6]'
                        : 'bg-white text-[#1E1F16] shadow-[0_2px_10px_rgba(30,31,22,0.06)] ring-1 ring-black/[0.05] group-hover:ring-[#1E1F16]/30'
                    )}
                  >
                    {cat === 'ALL' ? '⚡' : getSportEmoji(cat)}
                  </span>
                  <span
                    className={cn(
                      'w-full truncate text-[11px] font-semibold',
                      active ? 'font-bold text-[#1E1F16]' : 'text-[#6E6D61] group-hover:text-[#1E1F16]'
                    )}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Date Selector & Search */}
        <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {availableDates.length > 0 ? (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setDateFilter('ALL')}
                className={cn(
                  'shrink-0 cursor-pointer rounded-2xl px-3.5 py-2 text-center text-xs font-bold transition-all',
                  dateFilter === 'ALL'
                    ? 'bg-[#1E1F16] text-[#FAF9F3] shadow-xs'
                    : 'bg-[#FAF9F3] text-[#6E6D61] ring-1 ring-[#EAE6D5] hover:bg-white hover:text-[#1E1F16]'
                )}
              >
                <span className="block text-[9px] uppercase opacity-75">All</span>
                <span>Dates</span>
              </button>

              {availableDates.map((dateStr) => {
                const d = new Date(`${dateStr}T00:00:00`);
                const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
                const dayNum = d.getDate();
                const active = dateFilter === dateStr;
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setDateFilter(dateStr)}
                    className={cn(
                      'min-w-[52px] shrink-0 cursor-pointer rounded-2xl px-3 py-2 text-center transition-all',
                      active
                        ? 'bg-[#1E1F16] text-[#FAF9F3] shadow-xs'
                        : 'bg-[#FAF9F3] text-[#6E6D61] ring-1 ring-[#EAE6D5] hover:bg-white hover:text-[#1E1F16]'
                    )}
                  >
                    <span className="block text-[9px] font-semibold uppercase opacity-80">
                      {weekday}
                    </span>
                    <span className="font-mono text-sm font-black">{dayNum}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {/* Soft Ivory Search Pill */}
          <div className="relative w-full md:w-72 md:shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#6E6D61]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team, sport, venue..."
              aria-label="Search matches and events"
              className="h-9 w-full rounded-full border border-[#EAE6D5] bg-[#FAF9F3] pl-9 pr-9 text-sm text-[#1E1F16] shadow-xs placeholder:text-[#6E6D61] focus:border-[#1E1F16] focus:bg-white focus:outline-none sm:h-10"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 cursor-pointer rounded-full p-1 text-[#6E6D61] hover:bg-[#ECE9DA] hover:text-[#1E1F16] sm:top-2.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </section>

        {hasError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            <span>Unable to load live sports data from the API server.</span>
            <Button
              size="sm"
              variant="outline"
              className="border-rose-300 bg-white text-rose-900 hover:bg-rose-100"
              onClick={() => {
                eventsQuery.refetch();
                matchesQuery.refetch();
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48 rounded-[28px] bg-[#ECE8D4]" />
            <Skeleton className="h-48 rounded-[28px] bg-[#ECE8D4]" />
            <Skeleton className="h-48 rounded-[28px] bg-[#ECE8D4]" />
          </div>
        ) : null}

        {/* LIVE MATCHES SECTION */}
        {!isLoading && showLive ? (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                  Live Matches
                </h2>
                <span className="rounded-full bg-[#1E1F16] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FAF9F3]">
                  {liveMatches.length}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#6E6D61]">Real-time scoreboard</span>
            </div>

            {liveMatches.length === 0 ? (
              <EmptySectionCard
                message="No matches are live right now for these filters."
                onReset={hasActiveFilters ? resetFilters : undefined}
              />
            ) : (
              <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                {liveMatches.map((match, idx) => (
                  <LiveMatchCard
                    key={match.id}
                    match={match}
                    featured={idx === 0}
                    variant="live-hub"
                  />
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* UPCOMING MATCHES SECTION */}
        {!isLoading && showUpcoming ? (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#1E1F16]" />
                <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                  Upcoming Games
                </h2>
                <span className="rounded-full bg-[#ECE9DA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1E1F16]">
                  {upcomingMatches.length}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#6E6D61]">Scheduled fixtures</span>
            </div>

            {upcomingMatches.length === 0 ? (
              <EmptySectionCard
                message="No upcoming matches scheduled under these filters."
                onReset={hasActiveFilters ? resetFilters : undefined}
              />
            ) : (
              <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                {upcomingMatches.map((match) => (
                  <UpcomingMatchCard key={match.id} match={match} variant="live-hub" />
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* COMPLETED MATCHES & WINNERS */}
        {!isLoading && showCompleted ? (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#1E1F16]" />
                <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                  Completed Results
                </h2>
                <span className="rounded-full bg-[#ECE9DA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1E1F16]">
                  {completedMatches.length}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#6E6D61]">Official winners</span>
            </div>

            {completedMatches.length === 0 ? (
              <EmptySectionCard
                message="No completed results yet. Final scores will appear here automatically."
                onReset={hasActiveFilters ? resetFilters : undefined}
              />
            ) : (
              <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                {completedMatches.map((match) => (
                  <CompletedMatchCard key={match.id} match={match} variant="live-hub" />
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* SPORTS EVENTS & VENUES DIRECTORY */}
        {!isLoading ? (
          <section className="space-y-3.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold tracking-tight text-[#1E1F16] sm:text-xl">
                Sports Events &amp; Venues
              </h2>
              <span className="text-[11px] font-medium text-[#6E6D61]">
                Tap event for full bracket
              </span>
            </div>

            {filteredEvents.length === 0 ? (
              <EmptySectionCard
                message="No published events match the selected filters."
                onReset={hasActiveFilters ? resetFilters : undefined}
              />
            ) : (
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((ev) => (
                  <Link key={ev.id} href={`/events/${ev.id}`} className="group block">
                    <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-5 shadow-[0_8px_24px_-10px_rgba(30,31,22,0.08)] transition-all group-hover:-translate-y-0.5 group-hover:border-[#CFCAB4] group-hover:bg-white">
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#1E1F16] shadow-xs ring-1 ring-black/[0.05]">
                            <span>{getSportEmoji(ev.category)}</span>
                            {ev.category}
                          </span>
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                              ev.status === 'LIVE' &&
                                'bg-[#1E1F16] text-[#FAF9F3]',
                              ev.status === 'COMPLETED' &&
                                'bg-[#EBE8D6] text-[#1E1F16]',
                              ev.status === 'UPCOMING' &&
                                'bg-[#F1EEE0] text-[#6E6D61]',
                              ev.status === 'CANCELLED' && 'bg-[#F1EEE0]/70 text-[#6E6D61]'
                            )}
                          >
                            {ev.status}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#1E1F16] transition-colors group-hover:underline sm:text-lg">
                          {ev.name}
                        </h3>
                        {ev.description ? (
                          <p className="mt-1 line-clamp-2 text-xs text-[#6E6D61]">
                            {ev.description}
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-4 space-y-2 pt-3 text-xs text-[#6E6D61]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7C7B6E]" />
                            <span className="truncate">{ev.venue}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#7C7B6E]" />
                            {ev.team_count ?? 0} teams
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#7C7B6E]" />
                            {formatDateOnly(ev.event_date)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#1E1F16]">
                            {SCORING_TYPE_LABELS[ev.scoring_type].split(' (')[0]}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </main>

      {/* Mobile Floating Pill Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-3 md:hidden"
      >
        <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#E6E3D4] bg-[#FAF9F3]/95 p-1.5 shadow-[0_12px_32px_rgba(30,31,22,0.14)] backdrop-blur-xl">
          {(
            [
              { id: 'ALL', label: 'All', icon: Home },
              { id: 'LIVE', label: 'Live', icon: Flame },
              { id: 'UPCOMING', label: 'Soon', icon: Clock },
              { id: 'COMPLETED', label: 'Final', icon: Trophy },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-pressed={active}
                onClick={() => setStatusFilter(item.id)}
                className={cn(
                  'relative flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-bold transition-all min-[375px]:h-9 min-[375px]:gap-1.5 min-[375px]:px-3 min-[375px]:text-xs',
                  active
                    ? 'bg-[#1E1F16] text-[#FAF9F3] shadow-sm'
                    : 'text-[#6E6D61] hover:bg-[#ECE9DA] hover:text-[#1E1F16]'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'LIVE' && totalLiveCount > 0 && !active ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                ) : null}
              </button>
            );
          })}
          <Link
            href="/referee"
            aria-label="Referee Panel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ECE9DA] text-[#1E1F16] ring-1 ring-[#E6E3D4] transition hover:bg-[#1E1F16] hover:text-[#FAF9F3] min-[375px]:h-9 min-[375px]:w-9"
          >
            <ClipboardCheck className="h-3.5 w-3.5 min-[375px]:h-4 min-[375px]:w-4" />
          </Link>
        </div>
      </nav>
    </div>
  );
}

function EmptySectionCard({
  message,
  onReset,
}: {
  message: string;
  onReset?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-[28px] border border-[#EAE6D5] bg-[#FAF9F3]/95 p-6 text-center text-sm text-[#6E6D61]">
      <p>{message}</p>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1E1F16] px-3.5 py-1.5 text-xs font-bold text-[#FAF9F3] transition hover:opacity-90"
        >
          <RotateCcw className="h-3 w-3" />
          Clear all filters
        </button>
      ) : null}
    </div>
  );
}
