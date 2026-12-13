/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CatalogView } from './components/CatalogView';
import { CreditsView } from './components/CreditsView';
import { DashboardView } from './components/DashboardView';
import { IntegrationsView } from './components/IntegrationsView';
import {
  AgentDetailModal,
  ConfigureAgentModal,
  IntegrationModal,
  RecruitAgentModal,
  TopUpModal,
} from './components/Modals';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AGENT_TEMPLATES } from './data/catalog';
import { useWorkspaceState } from './hooks/useWorkspaceState';
import {
  AgentTemplate,
  AppIntegration,
  CreditPackage,
  CreditTransaction,
  HiredAgent,
  NavTab,
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('katalog');
  const [inspectingTemplate, setInspectingTemplate] = useState<AgentTemplate | null>(null);
  const [recruitingTemplate, setRecruitingTemplate] = useState<AgentTemplate | null>(null);
  const [configuringAgent, setConfiguringAgent] = useState<HiredAgent | null>(null);
  const [editingIntegration, setEditingIntegration] = useState<AppIntegration | null>(null);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpInitialPkg, setTopUpInitialPkg] = useState<CreditPackage | null>(null);
  const [toast, setToast] = useState<{ text: string; actionLabel?: string; actionTab?: NavTab } | null>(
    null
  );

  const {
    credits,
    hiredAgents,
    activeAgentCount,
    integrations,
    logs,
    transactions,
    hireAgent,
    updateAgent,
    removeAgent,
    runAgentTask,
    toggleIntegration,
    syncIntegration,
    purchaseCredits,
  } = useWorkspaceState();

  const connectedAppsCount = integrations.filter((i) => i.connected).length;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleInspectApp = (appName: string) => {
    const found = integrations.find((item) => item.name === appName);
    if (found) {
      setEditingIntegration(found);
    } else {
      setActiveTab('integrasi');
    }
  };

  const handleHireConfirm = (params: {
    templateId: string;
    customName: string;
    connectedApps: string[];
    schedule: HiredAgent['schedule'];
    tone: HiredAgent['tone'];
    sopNotes: string;
  }) => {
    const hired = hireAgent(params);
    setRecruitingTemplate(null);
    if (hired) {
      setToast({
        text: `${hired.customName} berhasil direkrut dan langsung aktif.`,
        actionLabel: 'Lihat di Dashboard',
        actionTab: 'dashboard',
      });
    }
  };

  const handleToggleAgentStatus = (agent: HiredAgent) => {
    const nextStatus = agent.status === 'aktif' ? 'dijeda' : 'aktif';
    updateAgent(agent.instanceId, { status: nextStatus });
    setToast({
      text: `${agent.customName} sekarang ${nextStatus === 'aktif' ? 'Aktif' : 'Dijeda'}.`,
    });
  };

  const handlePurchaseCredits = (
    pkg: CreditPackage,
    method: CreditTransaction['method']
  ) => {
    const tx = purchaseCredits(pkg, method);
    setToast({
      text: `Pembelian ${pkg.name} berhasil (+${tx.creditsAdded.toLocaleString('id-ID')} Kredit ditambahkan).`,
    });
  };

  const handleDownloadReceipt = (tx: CreditTransaction) => {
    const receipt = [
      'BUKTI TRANSAKSI KREDIT REKRUTAI',
      '================================',
      `ID Transaksi : ${tx.id}`,
      `Tanggal      : ${tx.date}`,
      `Workspace    : PT Nusantara Niaga`,
      `Paket        : ${tx.packageName}`,
      `Metode       : ${tx.method}`,
      `Nominal      : Rp ${tx.amountIdr.toLocaleString('id-ID')}`,
      `Status       : ${tx.status}`,
    ].join('\n');
    const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tx.id}-bukti-rekrutai.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setToast({ text: `Bukti transaksi ${tx.id} berhasil diunduh.` });
  };

  const configuringTemplate = configuringAgent
    ? AGENT_TEMPLATES.find((t) => t.id === configuringAgent.templateId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface font-body">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setToast(null);
        }}
        credits={credits}
        onOpenTopUp={() => {
          setTopUpInitialPkg(null);
          setIsTopUpOpen(true);
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          activeAgentCount={activeAgentCount}
          credits={credits}
          onSelectTab={setActiveTab}
        />

        <main className="flex-1">
          {activeTab === 'katalog' && (
            <CatalogView
              hiredAgents={hiredAgents}
              integrations={integrations}
              onRecruitClick={(template) => setRecruitingTemplate(template)}
              onInspectTemplate={(template) => setInspectingTemplate(template)}
              onInspectApp={handleInspectApp}
              onGoToIntegrations={() => setActiveTab('integrasi')}
              onGoToDashboard={() => setActiveTab('dashboard')}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              hiredAgents={hiredAgents}
              logs={logs}
              connectedAppsCount={connectedAppsCount}
              totalAppsCount={integrations.length}
              onRunTask={runAgentTask}
              onToggleStatus={handleToggleAgentStatus}
              onConfigureAgent={(agent) => setConfiguringAgent(agent)}
              onGoToCatalog={() => setActiveTab('katalog')}
              onGoToIntegrations={() => setActiveTab('integrasi')}
              onGoToCredits={() => setActiveTab('kredit')}
              onNotify={(text) => setToast({ text })}
            />
          )}

          {activeTab === 'integrasi' && (
            <IntegrationsView
              integrations={integrations}
              onOpenConnectModal={(integration) => setEditingIntegration(integration)}
              onDisconnect={(id) => {
                toggleIntegration(id);
                setToast({ text: 'Koneksi aplikasi telah diputuskan dari workspace.' });
              }}
              onSync={(id, name) => {
                syncIntegration(id);
                setToast({ text: `Koneksi ${name} berhasil disinkronkan.` });
              }}
            />
          )}

          {activeTab === 'kredit' && (
            <CreditsView
              credits={credits}
              hiredAgents={hiredAgents}
              transactions={transactions}
              onSelectPackage={(pkg) => {
                setTopUpInitialPkg(pkg);
                setIsTopUpOpen(true);
              }}
              onDownloadReceipt={handleDownloadReceipt}
            />
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-40 max-w-md px-lg py-md rounded-md bg-[#0F172A] text-white border border-slate-700 shadow-lg flex flex-wrap items-center justify-between gap-md"
        >
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-title-md text-[#34D399]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md font-medium text-white">
              {toast.text}
            </span>
          </div>
          <div className="flex items-center gap-md shrink-0">
            {toast.actionLabel && toast.actionTab && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab(toast.actionTab!);
                  setToast(null);
                }}
                className="font-label text-label-md font-bold text-[#FBBF24] hover:underline"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              className="font-label text-label-md text-slate-300 hover:text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {inspectingTemplate && (
        <AgentDetailModal
          template={inspectingTemplate}
          integrations={integrations}
          onClose={() => setInspectingTemplate(null)}
          onRecruit={(template) => setRecruitingTemplate(template)}
          onConnectApp={handleInspectApp}
        />
      )}

      {recruitingTemplate && (
        <RecruitAgentModal
          template={recruitingTemplate}
          integrations={integrations}
          onClose={() => setRecruitingTemplate(null)}
          onConfirm={handleHireConfirm}
        />
      )}

      {configuringAgent && (
        <ConfigureAgentModal
          agent={configuringAgent}
          availableApps={configuringTemplate?.apps || configuringAgent.connectedApps}
          onClose={() => setConfiguringAgent(null)}
          onSave={(id, updates) => {
            updateAgent(id, updates);
            setToast({ text: 'Konfigurasi SOP agen berhasil diperbarui.' });
          }}
          onRemove={(id) => {
            removeAgent(id);
            setToast({ text: `${configuringAgent.customName} telah dihapus dari tim aktif.` });
          }}
        />
      )}

      {editingIntegration && (
        <IntegrationModal
          integration={editingIntegration}
          onClose={() => setEditingIntegration(null)}
          onConnect={(id, accountLabel) => {
            toggleIntegration(id, accountLabel);
            setToast({ text: `${editingIntegration.name} berhasil dihubungkan ke workspace.` });
          }}
        />
      )}

      {isTopUpOpen && (
        <TopUpModal
          initialPackage={topUpInitialPkg}
          onClose={() => setIsTopUpOpen(false)}
          onConfirmPurchase={handlePurchaseCredits}
          onGoToCreditsPage={() => setActiveTab('kredit')}
        />
      )}
    </div>
  );
}
