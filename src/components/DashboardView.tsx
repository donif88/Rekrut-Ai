import React, { useMemo, useState } from 'react';
import { AGENT_TEMPLATES } from '../data/catalog';
import { ActivityLog, HiredAgent } from '../types';

interface DashboardViewProps {
  hiredAgents: HiredAgent[];
  logs: ActivityLog[];
  connectedAppsCount: number;
  totalAppsCount: number;
  onRunTask: (instanceId: string, customTaskTitle?: string) => { ok: boolean; message: string };
  onToggleStatus: (agent: HiredAgent) => void;
  onConfigureAgent: (agent: HiredAgent) => void;
  onGoToCatalog: () => void;
  onGoToIntegrations: () => void;
  onGoToCredits: () => void;
  onNotify: (message: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  hiredAgents,
  logs,
  connectedAppsCount,
  totalAppsCount,
  onRunTask,
  onToggleStatus,
  onConfigureAgent,
  onGoToCatalog,
  onGoToIntegrations,
  onGoToCredits,
  onNotify,
}) => {
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<string>('semua');
  const [customTaskDrafts, setCustomTaskDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const stats = useMemo(() => {
    const activeCount = hiredAgents.filter((a) => a.status === 'aktif').length;
    const totalTasks = hiredAgents.reduce((acc, a) => acc + a.tasksCompleted, 0);
    const totalCreditsUsed = hiredAgents.reduce((acc, a) => acc + a.creditsUsed, 0);
    return { activeCount, totalTasks, totalCreditsUsed };
  }, [hiredAgents]);

  const filteredLogs = useMemo(() => {
    if (selectedAgentFilter === 'semua') return logs;
    return logs.filter((log) => log.agentInstanceId === selectedAgentFilter);
  }, [logs, selectedAgentFilter]);

  const handleRun = (agent: HiredAgent, presetTitle?: string) => {
    const draft = presetTitle ?? customTaskDrafts[agent.instanceId];
    const result = onRunTask(agent.instanceId, draft);
    setFeedback(result);
    onNotify(result.message);
    if (result.ok && !presetTitle && draft) {
      setCustomTaskDrafts((prev) => ({ ...prev, [agent.instanceId]: '' }));
    }
  };

  const handleExportCsv = () => {
    const headers = ['Waktu', 'Karyawan AI', 'Tugas', 'Aplikasi', 'Kredit', 'Status'];
    const rows = filteredLogs.map((log) => [
      log.timestamp,
      log.agentName,
      `"${log.taskTitle.replace(/"/g, '""')}"`,
      log.app,
      String(log.creditsDeducted),
      log.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rekrutai-riwayat-eksekusi.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('Riwayat eksekusi tugas berhasil diunduh sebagai CSV.');
  };

  return (
    <div className="p-xl flex flex-col gap-xl max-w-6xl w-full">
      {/* KPI Strip */}
      <section
        aria-label="Ringkasan performa agen AI"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg"
      >
        <div className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Agen Aktif
          </span>
          <span className="font-headline text-headline-lg font-bold text-light-on-surface tabular-nums">
            {stats.activeCount} / {hiredAgents.length}
          </span>
          <span className="font-body text-label-md text-light-on-surface-variant">
            Siap memproses tugas otomatis
          </span>
        </div>

        <a
          href="#riwayat-eksekusi"
          className="bg-light-surface-container-lowest border border-neutral-border hover:border-light-primary/50 rounded-md p-lg flex flex-col gap-xs transition-colors"
        >
          <span className="font-label text-label-md text-light-on-surface-variant">
            Tugas Diselesaikan
          </span>
          <span className="font-headline text-headline-lg font-bold text-light-on-surface tabular-nums">
            {stats.totalTasks.toLocaleString('id-ID')}
          </span>
          <span className="font-body text-label-md text-light-primary font-semibold">
            Lihat riwayat eksekusi →
          </span>
        </a>

        <button
          type="button"
          onClick={onGoToCredits}
          className="bg-light-surface-container-lowest border border-neutral-border hover:border-light-primary/50 rounded-md p-lg flex flex-col gap-xs text-left transition-colors"
        >
          <span className="font-label text-label-md text-light-on-surface-variant">
            Kredit Terpakai
          </span>
          <span className="font-headline text-headline-lg font-bold text-light-on-surface tabular-nums">
            {stats.totalCreditsUsed.toLocaleString('id-ID')}
          </span>
          <span className="font-body text-label-md text-[#B45309] font-semibold">
            Kelola paket &amp; kredit →
          </span>
        </button>

        <button
          type="button"
          onClick={onGoToIntegrations}
          className="bg-light-surface-container-lowest border border-neutral-border hover:border-light-primary/50 rounded-md p-lg flex flex-col gap-xs text-left transition-colors"
        >
          <span className="font-label text-label-md text-light-on-surface-variant">
            Aplikasi Terhubung
          </span>
          <span className="font-headline text-headline-lg font-bold text-light-on-surface tabular-nums">
            {connectedAppsCount} / {totalAppsCount}
          </span>
          <span className="font-body text-label-md text-success font-semibold">
            Atur konektor aplikasi →
          </span>
        </button>
      </section>

      {feedback && (
        <div
          role="status"
          className={`px-lg py-md rounded-md border flex items-center justify-between gap-md ${
            feedback.ok
              ? 'bg-light-surface-container-low border-neutral-border text-light-on-surface'
              : 'bg-light-error-container border-light-error/30 text-light-on-error-container'
          }`}
        >
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {feedback.ok ? 'check_circle' : 'error'}
            </span>
            <span className="font-body text-body-md font-medium">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-label-md font-label font-semibold hover:underline shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Hired Agents Section */}
      <section className="flex flex-col gap-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
          <div>
            <h2 className="font-headline text-title-lg font-bold text-light-on-surface">
              Tim Karyawan AI Anda
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Uji eksekusi tugas secara langsung atau sesuaikan konfigurasi SOP masing-masing agen.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCatalog}
            className="px-lg py-sm rounded-sm bg-gradient-to-r from-light-primary to-light-secondary text-light-on-primary font-label text-label-lg font-bold hover:opacity-95 whitespace-nowrap shrink-0 transition-opacity"
          >
            + Rekrut Karyawan Baru
          </button>
        </div>

        {hiredAgents.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
            <div className="w-12 h-12 rounded-sm bg-light-surface-container text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                group_add
              </span>
            </div>
            <div className="max-w-md flex flex-col gap-xs">
              <h3 className="font-headline text-title-lg font-bold text-light-on-surface">
                Belum ada karyawan AI aktif
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Rekrut karyawan AI pertama Anda dari katalog untuk mulai mengotomatiskan layanan pelanggan, akuntansi, penjualan, atau stok gudang.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="px-lg py-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg font-bold hover:opacity-95"
            >
              Buka Katalog Karyawan AI
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            {hiredAgents.map((agent) => {
              const isActive = agent.status === 'aktif';
              const accentMap: Record<string, { iconBg: string; iconText: string }> = {
                nadia: { iconBg: 'bg-[#EFF6FF]', iconText: 'text-[#1D4ED8]' },
                bima: { iconBg: 'bg-[#CCFBF1]', iconText: 'text-[#0F766E]' },
                raka: { iconBg: 'bg-[#FEF3C7]', iconText: 'text-[#B45309]' },
                dina: { iconBg: 'bg-[#FFEDD5]', iconText: 'text-[#C2410C]' },
                maya: { iconBg: 'bg-[#FFE4E6]', iconText: 'text-[#BE123C]' },
              };
              const accent = accentMap[agent.templateId] || {
                iconBg: 'bg-light-surface-container',
                iconText: 'text-light-primary',
              };
              return (
                <article
                  key={agent.instanceId}
                  className="bg-light-surface-container-lowest border border-neutral-border rounded-md p-xl flex flex-col justify-between gap-lg"
                >
                  <div className="flex flex-col gap-md">
                    <div className="flex items-start justify-between gap-md">
                      <div className="flex items-center gap-md min-w-0">
                        <div
                          className={`w-10 h-10 rounded-sm ${accent.iconBg} ${accent.iconText} flex items-center justify-center shrink-0`}
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            {agent.icon}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-headline text-title-lg font-bold text-light-on-surface truncate">
                            {agent.customName}
                          </h3>
                          <p className={`font-label text-label-md font-semibold truncate ${accent.iconText}`}>
                            {agent.role}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleStatus(agent)}
                        className={`px-sm py-xs rounded-sm border font-label text-label-md font-semibold flex items-center gap-xs shrink-0 transition-colors ${
                          isActive
                            ? 'bg-light-surface-container-low border-neutral-border text-success hover:bg-light-surface-container'
                            : 'bg-light-surface-container border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-high'
                        }`}
                        title={isActive ? 'Klik untuk menjeda agen' : 'Klik untuk mengaktifkan agen'}
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          {isActive ? 'play_circle' : 'pause_circle'}
                        </span>
                        <span>{isActive ? 'Aktif' : 'Dijeda'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-sm py-sm border-y border-neutral-border">
                      <div>
                        <span className="block font-label text-label-sm text-light-on-surface-variant">
                          Tugas Selesai
                        </span>
                        <span className="font-mono text-title-md font-semibold text-light-on-surface tabular-nums">
                          {agent.tasksCompleted.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div>
                        <span className="block font-label text-label-sm text-light-on-surface-variant">
                          Kredit Terpakai
                        </span>
                        <span className="font-mono text-title-md font-semibold text-light-on-surface tabular-nums">
                          {agent.creditsUsed.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div>
                        <span className="block font-label text-label-sm text-light-on-surface-variant">
                          Tarif Tugas
                        </span>
                        <span className="font-mono text-title-md font-semibold text-light-on-surface tabular-nums">
                          {agent.creditCost} Kredit
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-xs">
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        {agent.schedule} · Gaya: {agent.tone}
                      </span>
                      <div className="flex flex-wrap gap-xs">
                        {agent.connectedApps.map((app) => (
                          <span
                            key={app}
                            className="px-sm py-xs rounded-sm bg-light-surface-container-low border border-neutral-border font-label text-label-md text-light-on-surface"
                          >
                            {app}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-xs">
                      <div className="flex items-center gap-sm">
                        <input
                          type="text"
                          value={customTaskDrafts[agent.instanceId] || ''}
                          onChange={(e) =>
                            setCustomTaskDrafts((prev) => ({
                              ...prev,
                              [agent.instanceId]: e.target.value,
                            }))
                          }
                          placeholder="Instruksi tugas cepat (opsional)..."
                          aria-label={`Instruksi tugas cepat untuk ${agent.customName}`}
                          className="flex-1 min-w-0 px-md py-xs rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                        />
                      </div>
                      {(() => {
                        const tpl = AGENT_TEMPLATES.find((t) => t.id === agent.templateId);
                        if (!tpl || tpl.sampleTasks.length === 0) return null;
                        return (
                          <div className="flex flex-wrap gap-xs pt-xs">
                            {tpl.sampleTasks.slice(0, 2).map((sample) => (
                              <button
                                key={sample.title}
                                type="button"
                                onClick={() => handleRun(agent, sample.title)}
                                disabled={!isActive}
                                title={`Jalankan contoh tugas: ${sample.title}`}
                                className="px-sm py-xs rounded-sm bg-light-surface-container-low hover:bg-light-surface-container border border-neutral-border font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface truncate max-w-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                ▶ {sample.title}
                              </button>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-sm pt-sm border-t border-neutral-border">
                    <button
                      type="button"
                      onClick={() => onConfigureAgent(agent)}
                      className="px-md py-xs rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold transition-colors whitespace-nowrap"
                    >
                      Konfigurasi SOP
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRun(agent)}
                      disabled={!isActive}
                      className={`px-lg py-xs rounded-sm font-label text-label-md font-bold whitespace-nowrap transition-opacity ${
                        isActive
                          ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                          : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                      }`}
                    >
                      Jalankan Tugas (-{agent.creditCost} Kredit)
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Activity Log Table */}
      <section
        id="riwayat-eksekusi"
        className="bg-light-surface-container-lowest border border-neutral-border rounded-md overflow-hidden"
      >
        <div className="px-xl py-lg border-b border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h2 className="font-headline text-title-lg font-bold text-light-on-surface">
              Riwayat Eksekusi Tugas
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Catatan waktu nyata setiap pekerjaan yang diselesaikan karyawan AI Anda.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-sm">
            <select
              value={selectedAgentFilter}
              onChange={(e) => setSelectedAgentFilter(e.target.value)}
              aria-label="Filter riwayat berdasarkan agen"
              className="px-md py-xs rounded-sm bg-light-surface-container-low border border-neutral-border text-light-on-surface font-label text-label-md focus:outline-none focus:border-light-primary"
            >
              <option value="semua">Semua Karyawan AI</option>
              {hiredAgents.map((agent) => (
                <option key={agent.instanceId} value={agent.instanceId}>
                  {agent.customName}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-md py-xs rounded-sm border border-neutral-border text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md font-semibold whitespace-nowrap transition-colors"
            >
              Unduh CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-border bg-light-surface-container-low">
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Waktu
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Karyawan AI
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Tugas
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Aplikasi
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant text-right">
                  Kredit
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-xl py-xl text-center font-body text-body-md text-light-on-surface-variant">
                    Belum ada riwayat tugas untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b last:border-b-0 border-neutral-border hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <td className="px-xl py-md font-mono text-label-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="px-xl py-md font-label text-body-md font-semibold text-light-on-surface whitespace-nowrap">
                      {log.agentName}
                    </td>
                    <td className="px-xl py-md font-body text-body-md text-light-on-surface">
                      {log.taskTitle}
                    </td>
                    <td className="px-xl py-md font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
                      {log.app}
                    </td>
                    <td className="px-xl py-md font-mono text-label-md text-light-on-surface text-right tabular-nums whitespace-nowrap">
                      {log.creditsDeducted > 0 ? `-${log.creditsDeducted}` : '0'}
                    </td>
                    <td className="px-xl py-md whitespace-nowrap">
                      <span className="inline-flex items-center gap-xs font-label text-label-md font-semibold text-success">
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          check_circle
                        </span>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
