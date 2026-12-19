'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarClock,
  Compass,
  MapPin,
  Plus,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { useAfterClass } from './AfterClassProvider';

const NAV_ITEMS = [
  { href: '/discover', label: 'Discover', mobileLabel: 'Discover', icon: Compass },
  { href: '/map', label: 'Explore Map', mobileLabel: 'Map', icon: MapPin },
  { href: '/plans', label: 'Plans', mobileLabel: 'Plans', icon: CalendarClock },
  { href: '/people', label: 'People', mobileLabel: 'People', icon: Users },
  { href: '/profile', label: 'Profile', mobileLabel: 'Profile', icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, openCreatePlanModal } = useAfterClass();

  return (
    <>
      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#172033]/10 bg-[#F7F6F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="group flex items-center gap-2.5 focus:outline-none"
            >
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#172033] text-white shadow-sm transition-transform group-hover:scale-105">
                <span className="font-display text-sm font-bold tracking-tight">
                  AC
                </span>
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#F7F6F2] bg-[#D8F36A]" />
              </div>
              <div className="flex flex-col">
                <span className="font-display text-lg font-bold leading-none tracking-tight text-[#172033]">
                  AfterClass
                </span>
                <span className="mt-0.5 hidden text-[11px] font-medium text-[#5B6476] sm:block">
                  Jai Hind · Churchgate
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation: Discover | Explore Map | Plans | People | Profile */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-[#172033]/10 bg-white p-1.5 shadow-xs md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#172033] text-white shadow-xs'
                      : 'text-[#5B6476] hover:bg-[#F7F6F2] hover:text-[#172033]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openCreatePlanModal()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#234CE0] sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>New Plan</span>
            </button>

            <Link
              href="/profile"
              className="hidden items-center gap-2 rounded-full border border-[#172033]/12 bg-white py-1.5 pl-2 pr-3 text-xs font-semibold text-[#172033] transition hover:border-[#315EFB]/40 sm:inline-flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D8F36A] text-xs font-bold text-[#172033]">
                {currentUser.initials}
              </span>
              <span className="max-w-[96px] truncate">
                {currentUser.displayName.split(' ')[0]}
              </span>
              {currentUser.isCampusVerified && (
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#315EFB]"
                  aria-label="Campus verified"
                />
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation (5 icons) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#172033]/10 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-lg md:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold transition ${
                  isActive
                    ? 'bg-[#172033] text-white'
                    : 'text-[#5B6476] hover:text-[#172033]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? 'text-[#D8F36A]' : 'text-current'
                  }`}
                />
                <span>{item.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
