'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ShieldCheck, Sparkles } from 'lucide-react';

export function DataNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-2xl border border-[#172033]/10 bg-white/80 ${
        compact ? 'px-4 py-3' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5B6476]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#172033]">
          <ShieldCheck className="h-4 w-4 text-[#315EFB]" />
          Verified Campus & Local Landmarks:
          <span className="font-normal text-[#5B6476]">
            Jai Hind College, Churchgate venues & verification model
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#172033]">
          <Sparkles className="h-4 w-4 text-[#315EFB]" />
          Sample Demo Data:
          <span className="font-normal text-[#5B6476]">
            Student reviews, peer profiles, campus events & demo plans
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#172033]">
          <Lock className="h-4 w-4 text-[#172033]" />
          Privacy Default:
          <span className="font-normal text-[#5B6476]">
            Profiles private by default · No email or live location exposed
          </span>
        </span>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[#172033]/10 bg-white pb-24 pt-10 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#172033] font-display text-xs font-bold text-white">
                AC
              </div>
              <span className="font-display text-base font-bold text-[#172033]">
                AfterClass
              </span>
              <span className="rounded-full bg-[#D8F36A] px-2.5 py-0.5 text-[11px] font-bold text-[#172033]">
                Churchgate MVP
              </span>
            </div>
            <p className="mt-2 max-w-md text-sm text-[#5B6476]">
              Your campus. Your people. Your next plan. Built for college
              students around Jai Hind College, Churchgate, Mumbai.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-medium text-[#5B6476]">
            <Link href="/discover" className="hover:text-[#172033]">
              Discover
            </Link>
            <Link href="/map" className="hover:text-[#172033]">
              Explore Map
            </Link>
            <Link href="/plans" className="hover:text-[#172033]">
              Plans
            </Link>
            <Link href="/people" className="hover:text-[#172033]">
              People
            </Link>
            <Link href="/profile" className="hover:text-[#172033]">
              Privacy & Profile
            </Link>
          </div>
        </div>

        <div className="mt-6">
          <DataNotice compact />
        </div>
      </div>
    </footer>
  );
}
