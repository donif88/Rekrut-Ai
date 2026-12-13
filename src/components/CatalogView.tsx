import React, { useMemo, useState } from 'react';
import { AGENT_TEMPLATES, SKILL_CATEGORIES } from '../data/catalog';
import { AgentTemplate, AppIntegration, HiredAgent, SkillCategory } from '../types';

interface CatalogViewProps {
  hiredAgents: HiredAgent[];
  integrations: AppIntegration[];
  onRecruitClick: (template: AgentTemplate) => void;
  onInspectTemplate: (template: AgentTemplate) => void;
  onInspectApp: (appName: string) => void;
  onGoToIntegrations: () => void;
  onGoToDashboard: () => void;
}

const AgentBannerImage: React.FC<{ template: AgentTemplate }> = ({ template }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-light-surface-container via-light-surface-container-high to-light-surface-variant flex items-center justify-between px-xl">
        <div className="flex items-center gap-md">
          <div className={`w-12 h-12 rounded-md ${template.iconBgClass} ${template.iconTextClass} flex items-center justify-center`}>
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
              {template.icon}
            </span>
          </div>
          <div>
            <p className="font-headline text-title-md font-bold text-light-on-surface">
              {template.name} — {template.categoryBadge}
            </p>
            <p className="font-body text-label-md text-light-on-surface-variant">
              {template.apps.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={template.bannerUrl}
      alt={template.bannerAlt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className="w-full h-full object-cover"
    />
  );
};

export const CatalogView: React.FC<CatalogViewProps> = ({
  hiredAgents,
  integrations,
  onRecruitClick,
  onInspectTemplate,
  onInspectApp,
  onGoToIntegrations,
  onGoToDashboard,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory>('Semua Keahlian');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AGENT_TEMPLATES.filter((template) => {
      const matchesCategory =
        selectedCategory === 'Semua Keahlian' || template.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        template.name.toLowerCase().includes(q) ||
        template.role.toLowerCase().includes(q) ||
        template.description.toLowerCase().includes(q) ||
        template.category.toLowerCase().includes(q) ||
        template.apps.some((app) => app.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="p-xl flex flex-col gap-xl max-w-6xl w-full">
      {/* Editorial Navy-Teal-Amber Spotlight Banner */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F766E] text-white rounded-md p-xl flex flex-col md:flex-row md:items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs max-w-prose">
          <span className="font-label text-label-md font-bold text-[#FCD34D] tracking-wide">
            PAKET KARYAWAN SIAP PAKAI
          </span>
          <h2 className="font-headline text-headline-md font-bold text-white text-balance">
            Rekrut Sekali, Hubungkan ke Banyak Aplikasi
          </h2>
          <p className="font-body text-body-md text-slate-100">
            Setiap template sudah terlatih dengan SOP industri dan langsung terintegrasi ke WhatsApp, Shopee, Gmail, Xero, hingga HubSpot.
          </p>
        </div>
        <div className="flex items-center gap-sm shrink-0">
          <button
            type="button"
            onClick={onGoToIntegrations}
            className="px-md py-sm rounded-sm bg-[#F59E0B] hover:bg-[#FBBF24] font-mono text-mono-md font-bold text-[#0F172A] tabular-nums whitespace-nowrap transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            15+ Konektor Resmi
          </button>
        </div>
      </section>

      {/* Search & Skill Filter Bar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-sm" role="group" aria-label="Filter keahlian">
          {SKILL_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-md py-xs rounded-full font-label text-label-md font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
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
            placeholder="Cari skil atau aplikasi target..."
            aria-label="Cari skil atau aplikasi target"
            className="w-full pl-10 pr-md py-xs rounded-sm bg-light-surface-container-lowest border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
      </section>

      {/* AI Employee Template Grid */}
      {filteredTemplates.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
          <div className="w-12 h-12 rounded-sm bg-light-surface-container text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
              search_off
            </span>
          </div>
          <div className="flex flex-col gap-xs max-w-md">
            <h3 className="font-headline text-title-lg font-bold text-light-on-surface">
              Tidak ada template yang cocok
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Coba kata kunci aplikasi lain seperti WhatsApp, Xero, HubSpot, atau reset filter keahlian.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua Keahlian');
              setSearchQuery('');
            }}
            className="px-lg py-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg font-bold hover:opacity-95 transition-opacity"
          >
            Tampilkan Semua Keahlian
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
          {filteredTemplates.map((template) => {
            const hiredInstances = hiredAgents.filter(
              (agent) => agent.templateId === template.id
            );
            const isFullWidth =
              Boolean(template.fullWidth) &&
              selectedCategory === 'Semua Keahlian' &&
              searchQuery.trim() === '';

            return (
              <article
                key={template.id}
                className={`bg-light-surface-container-lowest border border-neutral-border rounded-md overflow-hidden flex flex-col justify-between ${
                  isFullWidth ? 'md:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onInspectTemplate(template)}
                  aria-label={`Lihat detail keahlian ${template.name}`}
                  className={`${
                    isFullWidth ? 'h-48' : 'h-40'
                  } w-full overflow-hidden bg-light-surface-container-low border-b border-neutral-border shrink-0 block text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary`}
                >
                  <div className="w-full h-full transition-transform duration-200 group-hover:scale-[1.02]">
                    <AgentBannerImage template={template} />
                  </div>
                </button>

                <div className="p-xl flex-1 flex flex-col justify-between gap-lg">
                  <div className="flex flex-col gap-md">
                    <header className="flex items-start justify-between gap-md">
                      <div className="flex items-center gap-md min-w-0">
                        <div
                          className={`w-10 h-10 rounded-sm ${template.iconBgClass} ${template.iconTextClass} flex items-center justify-center shrink-0`}
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            {template.icon}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-sm flex-wrap">
                            <button
                              type="button"
                              onClick={() => onInspectTemplate(template)}
                              className="font-headline text-title-lg font-bold text-light-on-surface hover:underline text-left"
                            >
                              {template.name}
                            </button>
                            {hiredInstances.length > 0 && (
                              <button
                                type="button"
                                onClick={onGoToDashboard}
                                className="text-label-md font-label font-semibold text-success hover:underline tabular-nums whitespace-nowrap"
                              >
                                · {hiredInstances.length} Aktif di Tim
                              </button>
                            )}
                          </div>
                          <p className={`font-label text-label-md font-semibold ${template.iconTextClass}`}>
                            {template.role}
                          </p>
                          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                            {template.creditUnit}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedCategory(template.category)}
                        title={`Filter kategori ${template.category}`}
                        className={`px-sm py-xs rounded-full font-label text-label-md font-semibold shrink-0 whitespace-nowrap transition-opacity hover:opacity-90 ${template.badgeClass}`}
                      >
                        {template.categoryBadge}
                      </button>
                    </header>

                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {template.description}
                    </p>

                    <div className="flex flex-wrap gap-xs">
                      {template.apps.map((app) => {
                        const isAppConnected = integrations.some(
                          (item) => item.name === app && item.connected
                        );
                        return (
                          <button
                            key={app}
                            type="button"
                            onClick={() => onInspectApp(app)}
                            title={
                              isAppConnected
                                ? `${app} sudah terhubung — klik untuk kelola akun`
                                : `Klik untuk menghubungkan ${app}`
                            }
                            className="px-sm py-xs rounded-sm bg-light-surface-container-low hover:bg-light-surface-container border border-neutral-border font-label text-label-md font-semibold text-light-on-surface whitespace-nowrap inline-flex items-center gap-xs transition-colors"
                          >
                            <span>{app}</span>
                            {isAppConnected && (
                              <span
                                className="material-symbols-outlined text-xs text-success"
                                aria-hidden="true"
                              >
                                check_circle
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <footer className="pt-md border-t border-neutral-border flex flex-wrap items-center justify-between gap-sm">
                    <button
                      type="button"
                      onClick={onGoToIntegrations}
                      className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary hover:underline"
                    >
                      {template.appCountLabel}
                    </button>
                    <div className="flex items-center gap-sm shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectTemplate(template)}
                        className="px-md py-sm rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold whitespace-nowrap transition-colors"
                      >
                        Detail Skil
                      </button>
                      <button
                        type="button"
                        onClick={() => onRecruitClick(template)}
                        className={`shrink-0 px-lg py-sm rounded-sm font-label text-label-lg font-bold transition-all duration-100 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${template.buttonClass}`}
                      >
                        Rekrut {template.name}
                      </button>
                    </div>
                  </footer>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
