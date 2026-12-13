import React, { useMemo, useState } from 'react';
import { AGENT_TEMPLATES } from '../data/catalog';
import { AppIntegration, IntegrationCategory } from '../types';

interface IntegrationsViewProps {
  integrations: AppIntegration[];
  onOpenConnectModal: (integration: AppIntegration) => void;
  onDisconnect: (integrationId: string) => void;
  onSync: (integrationId: string, name: string) => void;
}

const CATEGORIES: IntegrationCategory[] = [
  'Semua',
  'Pesan & Dukungan',
  'Keuangan & Data',
  'Penjualan & CRM',
  'Operasional',
  'Sosial Media',
];

export const IntegrationsView: React.FC<IntegrationsViewProps> = ({
  integrations,
  onOpenConnectModal,
  onDisconnect,
  onSync,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<IntegrationCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const connectedCount = useMemo(
    () => integrations.filter((item) => item.connected).length,
    [integrations]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return integrations.filter((item) => {
      const catOk = selectedCategory === 'Semua' || item.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [integrations, selectedCategory, searchQuery]);

  return (
    <div className="p-xl flex flex-col gap-xl max-w-6xl w-full">
      {/* Summary Banner */}
      <section className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 className="font-headline text-title-lg font-bold text-light-on-surface">
            Konektor Aplikasi Bisnis
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Setiap integrasi yang aktif dapat langsung digunakan oleh seluruh karyawan AI di ruang kerja PT Nusantara Niaga.
          </p>
        </div>
        <div className="px-lg py-sm rounded-sm bg-light-surface-container-low border border-neutral-border shrink-0">
          <span className="font-mono text-title-md font-bold text-light-primary tabular-nums">
            {connectedCount} dari {integrations.length} Terhubung
          </span>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-sm" role="group" aria-label="Filter kategori integrasi">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-md py-xs rounded-full font-label text-label-md font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-light-surface-container-lowest border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-72 relative flex items-center shrink-0">
          <span
            className="material-symbols-outlined absolute left-md text-title-md text-light-on-surface-variant pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari aplikasi bisnis..."
            aria-label="Cari aplikasi bisnis"
            className="w-full pl-10 pr-md py-xs rounded-sm bg-light-surface-container-lowest border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
      </section>

      {/* Integrations Grid */}
      {filtered.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Tidak ada konektor aplikasi yang sesuai dengan pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="px-lg py-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-md font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {filtered.map((item) => {
            const supportedAgents = AGENT_TEMPLATES.filter((t) =>
              t.apps.includes(item.name)
            ).map((t) => t.name);

            return (
              <article
                key={item.id}
                className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-xl flex flex-col justify-between gap-lg"
              >
                <div className="flex flex-col gap-md">
                  <div className="flex items-start justify-between gap-sm">
                    <div className="flex items-center gap-md min-w-0">
                      <div className="w-10 h-10 rounded-sm bg-light-surface-container text-light-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                          {item.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-headline text-title-md font-bold text-light-on-surface truncate">
                          {item.name}
                        </h3>
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-xs font-label text-label-md font-semibold shrink-0 whitespace-nowrap ${
                        item.connected ? 'text-success' : 'text-light-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        {item.connected ? 'check_circle' : 'link_off'}
                      </span>
                      {item.connected ? 'Terhubung' : 'Belum Aktif'}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {item.description}
                  </p>

                  {item.connected && item.accountLabel && (
                    <div className="px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border flex items-center justify-between gap-sm">
                      <div className="min-w-0">
                        <span className="block font-label text-label-sm text-light-on-surface-variant">
                          Akun Terkoneksi {item.lastSyncedAt ? `· ${item.lastSyncedAt}` : ''}
                        </span>
                        <span className="block font-mono text-label-md text-light-on-surface truncate">
                          {item.accountLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSync(item.id, item.name)}
                        title="Sinkronkan ulang koneksi"
                        className="px-sm py-xs rounded-sm bg-white border border-neutral-border hover:bg-light-surface-container text-light-on-surface font-label text-label-sm font-semibold shrink-0"
                      >
                        Sinkronkan
                      </button>
                    </div>
                  )}

                  {supportedAgents.length > 0 && (
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Digunakan oleh: <strong className="text-light-on-surface">{supportedAgents.join(', ')}</strong>
                    </span>
                  )}
                </div>

                <div className="pt-md border-t border-neutral-border flex items-center justify-between gap-sm">
                  {item.connected ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onDisconnect(item.id)}
                        className="px-md py-xs rounded-sm border border-neutral-border text-light-error hover:bg-light-error-container/40 font-label text-label-md font-semibold transition-colors whitespace-nowrap"
                      >
                        Putuskan
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenConnectModal(item)}
                        className="px-md py-xs rounded-sm bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high font-label text-label-md font-bold transition-colors whitespace-nowrap"
                      >
                        Ubah Akun
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenConnectModal(item)}
                      className="w-full px-lg py-xs rounded-sm bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-label text-label-md font-bold transition-colors whitespace-nowrap"
                    >
                      Hubungkan {item.name}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
