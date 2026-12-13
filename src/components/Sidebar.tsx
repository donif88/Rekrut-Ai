import React from 'react';
import { NavTab } from '../types';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  credits: number;
  onOpenTopUp: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard Agen AI', icon: 'dashboard' },
  { id: 'katalog', label: 'Rekrut Karyawan AI', icon: 'group_add' },
  { id: 'integrasi', label: 'Integrasi Aplikasi', icon: 'hub' },
  { id: 'kredit', label: 'Paket & Kredit', icon: 'account_balance_wallet' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  credits,
  onOpenTopUp,
}) => {
  return (
    <aside className="w-full lg:w-60 shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-neutral-border p-lg flex flex-col justify-between gap-xl">
      <div className="flex flex-col gap-xl">
        <button
          type="button"
          onClick={() => onSelectTab('katalog')}
          className="flex items-center gap-sm px-sm text-left rounded-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <div className="w-8 h-8 rounded-sm bg-[#0F172A] text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg text-[#F59E0B]" aria-hidden="true">
              smart_toy
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md font-bold text-light-on-surface whitespace-nowrap">
              RekrutAI
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant truncate">
              PT Nusantara Niaga
            </span>
          </div>
        </button>

        <nav aria-label="Navigasi utama" className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-col gap-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-md px-md py-sm rounded-sm text-left cursor-pointer transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="font-label text-label-lg font-bold whitespace-nowrap truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F766E] text-white rounded-md p-md flex flex-col gap-sm">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md font-semibold text-slate-200">
            Saldo Kredit
          </span>
          <span className="material-symbols-outlined text-title-md text-[#FBBF24]" aria-hidden="true">
            bolt
          </span>
        </div>
        <span className="font-headline text-headline-md font-bold text-white tabular-nums">
          {credits.toLocaleString('id-ID')}
        </span>
        <button
          type="button"
          onClick={onOpenTopUp}
          className="w-full px-md py-xs rounded-sm bg-[#F59E0B] text-[#0F172A] hover:bg-[#FBBF24] font-label text-label-md font-bold cursor-pointer transition-colors duration-100 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Tambah Kredit
        </button>
      </div>
    </aside>
  );
};
