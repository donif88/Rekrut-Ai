import React, { useEffect, useState } from 'react';
import { CREDIT_PACKAGES } from '../data/catalog';
import {
  AgentTemplate,
  AppIntegration,
  CreditPackage,
  CreditTransaction,
  HiredAgent,
} from '../types';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, subtitle, onClose, children }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
    >
      <div className="bg-light-surface-container-lowest border border-neutral-border rounded-md w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-xl py-lg border-b border-neutral-border flex items-start justify-between gap-md">
          <div>
            <h2 id="modal-heading" className="font-headline text-title-lg font-bold text-light-on-surface">
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-body-md text-light-on-surface-variant mt-xs">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-8 h-8 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="p-xl overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

interface RecruitModalProps {
  template: AgentTemplate;
  integrations: AppIntegration[];
  onClose: () => void;
  onConfirm: (params: {
    templateId: string;
    customName: string;
    connectedApps: string[];
    schedule: HiredAgent['schedule'];
    tone: HiredAgent['tone'];
    sopNotes: string;
  }) => void;
}

export const RecruitAgentModal: React.FC<RecruitModalProps> = ({
  template,
  integrations,
  onClose,
  onConfirm,
}) => {
  const [customName, setCustomName] = useState(`${template.name} — Tim ${template.categoryBadge}`);
  const [selectedApps, setSelectedApps] = useState<string[]>(template.apps);
  const [schedule, setSchedule] = useState<HiredAgent['schedule']>('24/7 Otomatis');
  const [tone, setTone] = useState<HiredAgent['tone']>('Ramah & Profesional');
  const [sopNotes, setSopNotes] = useState(template.defaultSop);

  const toggleApp = (appName: string) => {
    setSelectedApps((prev) =>
      prev.includes(appName) ? prev.filter((a) => a !== appName) : [...prev, appName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedApps.length === 0) return;
    onConfirm({
      templateId: template.id,
      customName,
      connectedApps: selectedApps,
      schedule,
      tone,
      sopNotes,
    });
  };

  return (
    <ModalShell
      title={`Rekrut ${template.name}`}
      subtitle={`${template.role} · ${template.creditUnit}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
        <div>
          <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Nama Peran di Workspace
          </label>
          <input
            type="text"
            required
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />
        </div>

        <div>
          <span className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Hubungkan ke Aplikasi Bisnis (pilih minimal 1)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            {template.apps.map((app) => {
              const checked = selectedApps.includes(app);
              const existing = integrations.find((i) => i.name === app);
              return (
                <label
                  key={app}
                  className={`flex items-center justify-between gap-sm px-md py-sm rounded-sm border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-light-surface-container-low border-light-primary'
                      : 'bg-light-surface-container-lowest border-neutral-border'
                  }`}
                >
                  <div className="flex items-center gap-sm min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleApp(app)}
                      className="rounded text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-label text-label-md font-semibold text-light-on-surface truncate">
                      {app}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    {existing?.connected ? 'Siap' : 'Aktivasi'}
                  </span>
                </label>
              );
            })}
          </div>
          {selectedApps.length === 0 && (
            <p className="font-label text-label-md text-light-error mt-xs">
              Pilih minimal satu aplikasi agar agen dapat beroperasi.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div>
            <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
              Jadwal Operasi
            </label>
            <select
              value={schedule}
              onChange={(e) => setSchedule(e.target.value as HiredAgent['schedule'])}
              className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
            >
              <option value="24/7 Otomatis">24/7 Otomatis</option>
              <option value="Jam Kerja (08.00 - 17.00 WIB)">Jam Kerja (08.00 - 17.00 WIB)</option>
            </select>
          </div>
          <div>
            <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
              Gaya Komunikasi
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as HiredAgent['tone'])}
              className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
            >
              <option value="Ramah & Profesional">Ramah &amp; Profesional</option>
              <option value="Formal & Ringkas">Formal &amp; Ringkas</option>
              <option value="Persuasif & Hangat">Persuasif &amp; Hangat</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Instruksi SOP Khusus
          </label>
          <textarea
            rows={3}
            value={sopNotes}
            onChange={(e) => setSopNotes(e.target.value)}
            className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />
        </div>

        <div className="pt-md border-t border-neutral-border flex items-center justify-end gap-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-lg py-sm rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={selectedApps.length === 0}
            className="px-xl py-sm rounded-sm bg-gradient-to-r from-light-primary to-light-secondary text-light-on-primary font-label text-label-lg font-bold hover:opacity-95 disabled:opacity-50"
          >
            Aktifkan &amp; Rekrut {template.name}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

interface ConfigureAgentModalProps {
  agent: HiredAgent;
  availableApps: string[];
  onClose: () => void;
  onSave: (
    instanceId: string,
    updates: Partial<Pick<HiredAgent, 'customName' | 'connectedApps' | 'schedule' | 'tone' | 'sopNotes'>>
  ) => void;
  onRemove: (instanceId: string) => void;
}

export const ConfigureAgentModal: React.FC<ConfigureAgentModalProps> = ({
  agent,
  availableApps,
  onClose,
  onSave,
  onRemove,
}) => {
  const [customName, setCustomName] = useState(agent.customName);
  const [connectedApps, setConnectedApps] = useState<string[]>(agent.connectedApps);
  const [schedule, setSchedule] = useState<HiredAgent['schedule']>(agent.schedule);
  const [tone, setTone] = useState<HiredAgent['tone']>(agent.tone);
  const [sopNotes, setSopNotes] = useState(agent.sopNotes);

  const toggleApp = (app: string) => {
    setConnectedApps((prev) =>
      prev.includes(app) ? prev.filter((a) => a !== app) : [...prev, app]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (connectedApps.length === 0) return;
    onSave(agent.instanceId, {
      customName,
      connectedApps,
      schedule,
      tone,
      sopNotes,
    });
    onClose();
  };

  return (
    <ModalShell
      title={`Konfigurasi ${agent.customName}`}
      subtitle={`${agent.role} · Direkrut ${agent.hiredAt}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
        <div>
          <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Nama Tampilan Agen
          </label>
          <input
            type="text"
            required
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />
        </div>

        <div>
          <span className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Aplikasi Terhubung
          </span>
          <div className="flex flex-wrap gap-sm">
            {availableApps.map((app) => {
              const checked = connectedApps.includes(app);
              return (
                <label
                  key={app}
                  className={`flex items-center gap-xs px-md py-xs rounded-sm border cursor-pointer ${
                    checked
                      ? 'bg-light-surface-container-low border-light-primary text-light-on-surface'
                      : 'bg-light-surface-container-lowest border-neutral-border text-light-on-surface-variant'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleApp(app)}
                    className="rounded text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-label text-label-md font-semibold">{app}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div>
            <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
              Jadwal Operasi
            </label>
            <select
              value={schedule}
              onChange={(e) => setSchedule(e.target.value as HiredAgent['schedule'])}
              className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
            >
              <option value="24/7 Otomatis">24/7 Otomatis</option>
              <option value="Jam Kerja (08.00 - 17.00 WIB)">Jam Kerja (08.00 - 17.00 WIB)</option>
            </select>
          </div>
          <div>
            <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
              Gaya Komunikasi
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as HiredAgent['tone'])}
              className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
            >
              <option value="Ramah & Profesional">Ramah &amp; Profesional</option>
              <option value="Formal & Ringkas">Formal &amp; Ringkas</option>
              <option value="Persuasif & Hangat">Persuasif &amp; Hangat</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            SOP &amp; Aturan Eskalasi
          </label>
          <textarea
            rows={3}
            value={sopNotes}
            onChange={(e) => setSopNotes(e.target.value)}
            className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />
        </div>

        <div className="pt-md border-t border-neutral-border flex flex-wrap items-center justify-between gap-sm">
          <button
            type="button"
            onClick={() => {
              onRemove(agent.instanceId);
              onClose();
            }}
            className="px-md py-sm rounded-sm border border-light-error/40 text-light-error hover:bg-light-error-container/40 font-label text-label-md font-semibold"
          >
            Nonaktifkan &amp; Hapus Agen
          </button>
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-lg py-sm rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={connectedApps.length === 0}
              className="px-lg py-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-md font-bold hover:opacity-95 disabled:opacity-50"
            >
              Simpan Perubahan
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
};

interface IntegrationModalProps {
  integration: AppIntegration;
  onClose: () => void;
  onConnect: (integrationId: string, accountLabel: string) => void;
}

export const IntegrationModal: React.FC<IntegrationModalProps> = ({
  integration,
  onClose,
  onConnect,
}) => {
  const [accountLabel, setAccountLabel] = useState(
    integration.accountLabel || `PT Nusantara Niaga (${integration.name})`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountLabel.trim()) return;
    onConnect(integration.id, accountLabel.trim());
    onClose();
  };

  return (
    <ModalShell
      title={`Hubungkan ${integration.name}`}
      subtitle={integration.category}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {integration.description}
        </p>

        <div>
          <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Identitas Akun / Workspace
          </label>
          <input
            type="text"
            required
            value={accountLabel}
            onChange={(e) => setAccountLabel(e.target.value)}
            placeholder="Contoh: admin@nusantaraniaga.co.id"
            className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />
          <span className="block font-label text-label-sm text-light-on-surface-variant mt-xs">
            Izin akses hanya mencakup pembacaan dan eksekusi tugas sesuai SOP agen yang Anda setujui.
          </span>
        </div>

        <div className="pt-md border-t border-neutral-border flex items-center justify-end gap-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-lg py-sm rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-lg py-sm rounded-sm bg-gradient-to-r from-light-primary to-light-secondary text-light-on-primary font-label text-label-md font-bold hover:opacity-95"
          >
            Simpan &amp; Hubungkan
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

interface TopUpModalProps {
  initialPackage?: CreditPackage | null;
  onClose: () => void;
  onConfirmPurchase: (pkg: CreditPackage, method: CreditTransaction['method']) => void;
  onGoToCreditsPage?: () => void;
}

export const TopUpModal: React.FC<TopUpModalProps> = ({
  initialPackage,
  onClose,
  onConfirmPurchase,
  onGoToCreditsPage,
}) => {
  const [selectedPkgId, setSelectedPkgId] = useState(
    initialPackage?.id || CREDIT_PACKAGES[1].id
  );
  const [method, setMethod] = useState<CreditTransaction['method']>('QRIS');

  useEffect(() => {
    if (initialPackage?.id) {
      setSelectedPkgId(initialPackage.id);
    }
  }, [initialPackage]);

  const selectedPkg =
    CREDIT_PACKAGES.find((p) => p.id === selectedPkgId) || CREDIT_PACKAGES[1];

  const handleConfirm = () => {
    onConfirmPurchase(selectedPkg, method);
    onClose();
  };

  return (
    <ModalShell
      title="Tambah Saldo Kredit"
      subtitle="Kredit langsung aktif di workspace PT Nusantara Niaga setelah konfirmasi."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleConfirm();
        }}
        className="flex flex-col gap-lg"
      >
        <div>
          <span className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Pilih Paket Kredit
          </span>
          <div className="flex flex-col gap-sm">
            {CREDIT_PACKAGES.map((pkg) => {
              const selected = pkg.id === selectedPkgId;
              return (
                <label
                  key={pkg.id}
                  className={`flex items-center justify-between gap-md p-md rounded-sm border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-light-surface-container-low border-light-primary'
                      : 'bg-light-surface-container-lowest border-neutral-border'
                  }`}
                >
                  <div className="flex items-center gap-md">
                    <input
                      type="radio"
                      name="credit_package"
                      checked={selected}
                      onChange={() => setSelectedPkgId(pkg.id)}
                      className="text-light-primary focus:ring-light-primary"
                    />
                    <div>
                      <span className="font-headline text-title-md font-bold text-light-on-surface block">
                        {pkg.name}
                      </span>
                      <span className="font-mono text-label-md text-light-primary tabular-nums">
                        +{pkg.credits.toLocaleString('id-ID')} Kredit
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-title-md font-bold text-light-on-surface tabular-nums whitespace-nowrap">
                    Rp {pkg.priceIdr.toLocaleString('id-ID')}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Metode Pembayaran
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as CreditTransaction['method'])}
            className="w-full px-md py-sm rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          >
            <option value="QRIS">QRIS (Verifikasi Otomatis)</option>
            <option value="Virtual Account BCA">Virtual Account BCA</option>
            <option value="Kartu Korporat">Kartu Korporat Visa / Mastercard</option>
          </select>
        </div>

        <div className="p-md rounded-sm bg-light-surface-container-low border border-neutral-border flex items-center justify-between">
          <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
            Total Pembayaran
          </span>
          <span className="font-headline text-title-lg font-bold text-light-on-surface tabular-nums">
            Rp {selectedPkg.priceIdr.toLocaleString('id-ID')}
          </span>
        </div>

        <div className="pt-md border-t border-neutral-border flex flex-wrap items-center justify-between gap-sm">
          {onGoToCreditsPage ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToCreditsPage();
              }}
              className="font-label text-label-md font-semibold text-light-primary hover:underline cursor-pointer"
            >
              Lihat Halaman Paket &amp; Riwayat
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-lg py-sm rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-xl py-sm rounded-sm bg-[#0F172A] hover:bg-[#1E293B] text-white font-label text-label-md font-bold cursor-pointer"
            >
              Konfirmasi Pembayaran
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
};

interface AgentDetailModalProps {
  template: AgentTemplate;
  integrations: AppIntegration[];
  onClose: () => void;
  onRecruit: (template: AgentTemplate) => void;
  onConnectApp: (appName: string) => void;
}

export const AgentDetailModal: React.FC<AgentDetailModalProps> = ({
  template,
  integrations,
  onClose,
  onRecruit,
  onConnectApp,
}) => {
  return (
    <ModalShell
      title={`${template.name} — ${template.role}`}
      subtitle={`${template.category} · ${template.creditUnit}`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-lg">
        <div className="h-44 w-full rounded-sm overflow-hidden border border-neutral-border bg-light-surface-container-low">
          <img
            src={template.bannerUrl}
            alt={template.bannerAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <p className="font-body text-body-md text-light-on-surface">
          {template.description}
        </p>

        <div>
          <span className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Contoh Tugas Otomatis
          </span>
          <div className="flex flex-col gap-sm">
            {template.sampleTasks.map((task) => (
              <div
                key={task.title}
                className="p-md rounded-sm bg-light-surface-container-low border border-neutral-border"
              >
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-label text-label-lg font-bold text-light-on-surface">
                    {task.title}
                  </span>
                  <span className="font-mono text-label-sm text-light-primary font-semibold shrink-0">
                    {task.app}
                  </span>
                </div>
                <p className="font-body text-label-md text-light-on-surface-variant mt-xs">
                  {task.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Status Konektor Aplikasi
          </span>
          <div className="flex flex-wrap gap-sm">
            {template.apps.map((appName) => {
              const existing = integrations.find((i) => i.name === appName);
              const connected = Boolean(existing?.connected);
              return (
                <button
                  key={appName}
                  type="button"
                  onClick={() => {
                    onClose();
                    onConnectApp(appName);
                  }}
                  className="px-md py-xs rounded-sm border border-neutral-border bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-md font-semibold text-light-on-surface inline-flex items-center gap-xs"
                >
                  <span>{appName}</span>
                  <span className={connected ? 'text-success' : 'text-[#B45309]'}>
                    ({connected ? 'Terhubung' : 'Hubungkan'})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block font-label text-label-md font-bold text-light-on-surface mb-xs">
            Standar SOP Bawaan
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant p-md rounded-sm bg-light-surface-container-low border border-neutral-border">
            {template.defaultSop}
          </p>
        </div>

        <div className="pt-md border-t border-neutral-border flex items-center justify-end gap-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-lg py-sm rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRecruit(template);
            }}
            className={`px-xl py-sm rounded-sm font-label text-label-lg font-bold ${template.buttonClass}`}
          >
            Rekrut {template.name}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

