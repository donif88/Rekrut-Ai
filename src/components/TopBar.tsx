import React from 'react';
import { NavTab } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  activeAgentCount: number;
  credits: number;
  onSelectTab: (tab: NavTab) => void;
}

const HEADER_META: Record<NavTab, { title: string; subtitle: string }> = {
  katalog: {
    title: 'Katalog Template Karyawan AI',
    subtitle: 'Pilih karyawan AI sesuai keahlian lalu hubungkan ke aplikasi bisnis Anda.',
  },
  dashboard: {
    title: 'Dashboard Agen AI Aktif',
    subtitle: 'Pantau performa tugas, jalankan eksekusi instan, dan kelola SOP tim AI Anda.',
  },
  integrasi: {
    title: 'Integrasi Aplikasi Bisnis',
    subtitle: 'Hubungkan akun operasional perusahaan agar karyawan AI dapat bekerja otomatis.',
  },
  kredit: {
    title: 'Paket & Saldo Kredit',
    subtitle: 'Kelola kuota kredit eksekusi tugas dan pantau riwayat pembelian perusahaan.',
  },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  activeAgentCount,
  credits,
  onSelectTab,
}) => {
  const meta = HEADER_META[activeTab];

  return (
    <header className="bg-light-surface-container-lowest border-b border-neutral-border px-xl py-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md">
      <div className="min-w-0">
        <h1 className="font-headline text-headline-md font-bold text-light-on-surface text-balance">
          {meta.title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {meta.subtitle}
        </p>
      </div>
      <div className="flex items-center gap-md shrink-0">
        <button
          type="button"
          onClick={() => onSelectTab(activeTab === 'dashboard' ? 'kredit' : 'dashboard')}
          className="px-md py-xs rounded-full bg-light-surface-container-low border border-neutral-border text-light-on-surface hover:bg-light-surface-container font-mono text-label-md font-semibold tabular-nums whitespace-nowrap transition-colors duration-100 inline-flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          title="Lihat status agen aktif dan saldo kredit"
        >
          <span className="text-success font-bold">{activeAgentCount} Agen Aktif</span>
          <span aria-hidden="true" className="text-light-outline">•</span>
          <span className="text-[#B45309] font-bold">{credits.toLocaleString('id-ID')} Kredit</span>
        </button>
      </div>
    </header>
  );
};
