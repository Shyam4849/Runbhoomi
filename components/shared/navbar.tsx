'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Shield, Trophy, ClipboardCheck, Radio } from 'lucide-react';
import type { RealtimeStatus } from '@/lib/supabase-realtime';
import { cn } from '@/lib/utils';

export function Navbar({
  realtimeStatus,
  sportsDayName,
  variant = 'default',
}: {
  realtimeStatus?: RealtimeStatus;
  sportsDayName?: string;
  variant?: 'broadcast' | 'default' | 'live-hub';
}) {
  const pathname = usePathname();
  const isBroadcast = variant === 'broadcast';
  const isLiveHub = variant === 'live-hub';

  const navLinks = [
    {
      href: '/',
      label: 'Live Hub',
      icon: Activity,
      active: pathname === '/' || pathname.startsWith('/events'),
    },
    {
      href: '/referee',
      label: 'Referee Panel',
      icon: ClipboardCheck,
      active: pathname.startsWith('/referee'),
    },
    {
      href: '/admin',
      label: 'Admin Console',
      icon: Shield,
      active: pathname.startsWith('/admin'),
    },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b backdrop-blur-xl',
        isLiveHub
          ? 'border-[#E7E3D2]/80 bg-[#F6F4EA]/90 text-[#1E1F16]'
          : isBroadcast
            ? 'border-white/10 bg-[#0B0D0A]/85 text-white'
            : 'border-slate-200/80 bg-white/85 dark:border-slate-800 dark:bg-slate-950/85'
      )}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm sm:h-9 sm:w-9',
              isLiveHub
                ? 'bg-[#1E1F16] text-[#FAF9F3]'
                : isBroadcast
                  ? 'bg-[#CCFF00] text-[#0B0D0A]'
                  : 'rounded-xl bg-emerald-600 text-white'
            )}
          >
            <Trophy className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </div>
          <div className="min-w-0">
            <p
              className={cn(
                'truncate text-sm font-extrabold tracking-tight sm:text-base',
                isLiveHub
                  ? 'text-[#1E1F16]'
                  : isBroadcast
                    ? 'text-white'
                    : 'text-slate-900 dark:text-white'
              )}
            >
              {sportsDayName ?? 'Runbhoomi'}
            </p>
            <p
              className={cn(
                'hidden text-[11px] font-medium sm:block',
                isLiveHub
                  ? 'text-[#6E6D61]'
                  : isBroadcast
                    ? 'text-zinc-400'
                    : 'text-slate-500'
              )}
            >
              Live College Sports Hub
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-all sm:px-3.5 sm:py-1.5 sm:text-sm',
                  isLiveHub ? 'h-8 px-2 min-[420px]:h-auto min-[420px]:px-3 min-[420px]:py-1.5' : 'px-2.5 py-1.5',
                  isLiveHub
                    ? item.active
                      ? 'bg-[#1E1F16] text-[#FAF9F3] font-bold shadow-sm'
                      : 'text-[#59594E] hover:bg-[#FAF9F3] hover:text-[#1E1F16]'
                    : isBroadcast
                      ? item.active
                        ? 'bg-[#CCFF00] text-[#0B0D0A] shadow-sm'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                      : item.active
                        ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">{item.label}</span>
                <span
                  className={cn(
                    'md:hidden',
                    isLiveHub ? 'hidden min-[420px]:inline' : 'inline'
                  )}
                >
                  {item.label.split(' ')[0]}
                </span>
              </Link>
            );
          })}

          {realtimeStatus ? (
            <div
              title={
                realtimeStatus === 'connected'
                  ? 'Connected to Supabase Realtime'
                  : realtimeStatus === 'unconfigured'
                    ? 'Realtime awaiting Supabase anon key'
                    : 'Connecting to live stream'
              }
              className={cn(
                'ml-0.5 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold tracking-wide sm:ml-1 sm:gap-1.5 sm:px-3 sm:text-[11px]',
                isLiveHub
                  ? cn(
                      'inline-flex',
                      realtimeStatus === 'connected'
                        ? 'bg-[#1E1F16] text-[#FAF9F3]'
                        : 'bg-[#FAF9F3] text-[#6E6D61] ring-1 ring-[#E6E3D5]'
                    )
                  : isBroadcast
                    ? cn(
                        'hidden sm:inline-flex',
                        realtimeStatus === 'connected'
                          ? 'bg-[#CCFF00]/15 text-[#CCFF00] ring-1 ring-[#CCFF00]/35'
                          : 'bg-white/10 text-zinc-300 ring-1 ring-white/15'
                      )
                    : cn(
                        'hidden sm:inline-flex',
                        realtimeStatus === 'connected'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600'
                      )
              )}
            >
              <Radio
                className={cn(
                  'h-3 w-3 shrink-0',
                  realtimeStatus === 'connected' &&
                    (isLiveHub
                      ? 'animate-pulse text-emerald-400'
                      : isBroadcast
                        ? 'animate-pulse text-[#CCFF00]'
                        : 'animate-pulse text-emerald-600')
                )}
              />
              <span className="hidden sm:inline">
                {realtimeStatus === 'connected'
                  ? 'LIVE SYNC'
                  : realtimeStatus === 'unconfigured'
                    ? 'API MODE'
                    : 'SYNCING'}
              </span>
              <span className="sm:hidden">
                {realtimeStatus === 'connected'
                  ? 'LIVE'
                  : realtimeStatus === 'unconfigured'
                    ? 'API'
                    : 'SYNC'}
              </span>
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
