import { useEffect, useState } from 'react';
import { AGENT_TEMPLATES, INITIAL_INTEGRATIONS } from '../data/catalog';
import {
  ActivityLog,
  AppIntegration,
  CreditPackage,
  CreditTransaction,
  HiredAgent,
} from '../types';

const STORAGE_KEY = 'rekrutai_workspace_v1';

interface WorkspaceState {
  credits: number;
  hiredAgents: HiredAgent[];
  integrations: AppIntegration[];
  logs: ActivityLog[];
  transactions: CreditTransaction[];
}

function getDefaultState(): WorkspaceState {
  const defaultHired: HiredAgent[] = [
    {
      instanceId: 'agent-nadia-01',
      templateId: 'nadia',
      customName: 'Nadia — CS Toko Utama',
      role: 'Spesialis Layanan Pelanggan',
      category: 'Layanan Pelanggan',
      icon: 'chat',
      creditCost: 2,
      creditUnit: '2 Kredit / tiket selesai',
      connectedApps: ['WhatsApp Business', 'Shopee Chat', 'Zendesk'],
      status: 'aktif',
      schedule: '24/7 Otomatis',
      tone: 'Ramah & Profesional',
      sopNotes: AGENT_TEMPLATES[0].defaultSop,
      tasksCompleted: 318,
      creditsUsed: 636,
      hiredAt: '14 Nov 2026',
      lastActiveAt: '4 menit lalu',
    },
    {
      instanceId: 'agent-bima-01',
      templateId: 'bima',
      customName: 'Bima — Faktur & Kas',
      role: 'Spesialis Akuntansi & Faktur',
      category: 'Keuangan & Faktur',
      icon: 'receipt_long',
      creditCost: 5,
      creditUnit: '5 Kredit / faktur diproses',
      connectedApps: ['Gmail', 'Xero', 'Google Sheets'],
      status: 'aktif',
      schedule: 'Jam Kerja (08.00 - 17.00 WIB)',
      tone: 'Formal & Ringkas',
      sopNotes: AGENT_TEMPLATES[1].defaultSop,
      tasksCompleted: 94,
      creditsUsed: 470,
      hiredAt: '19 Nov 2026',
      lastActiveAt: '18 menit lalu',
    },
    {
      instanceId: 'agent-raka-01',
      templateId: 'raka',
      customName: 'Raka — Prospek B2B',
      role: 'Spesialis Penjualan & Prospek',
      category: 'Penjualan & CRM',
      icon: 'campaign',
      creditCost: 4,
      creditUnit: '4 Kredit / prospek dihubungi',
      connectedApps: ['HubSpot CRM', 'Gmail', 'Google Calendar'],
      status: 'aktif',
      schedule: 'Jam Kerja (08.00 - 17.00 WIB)',
      tone: 'Persuasif & Hangat',
      sopNotes: AGENT_TEMPLATES[2].defaultSop,
      tasksCompleted: 62,
      creditsUsed: 248,
      hiredAt: '27 Nov 2026',
      lastActiveAt: '32 menit lalu',
    },
    {
      instanceId: 'agent-dina-01',
      templateId: 'dina',
      customName: 'Dina — Stok Gudang',
      role: 'Spesialis Operasional & Stok',
      category: 'Operasional',
      icon: 'inventory_2',
      creditCost: 3,
      creditUnit: '3 Kredit / sinkronisasi',
      connectedApps: ['Shopify', 'Slack'],
      status: 'aktif',
      schedule: '24/7 Otomatis',
      tone: 'Formal & Ringkas',
      sopNotes: AGENT_TEMPLATES[3].defaultSop,
      tasksCompleted: 145,
      creditsUsed: 435,
      hiredAt: '02 Des 2026',
      lastActiveAt: '9 menit lalu',
    },
  ];

  const defaultLogs: ActivityLog[] = [
    {
      id: 'log-1',
      agentInstanceId: 'agent-nadia-01',
      agentName: 'Nadia — CS Toko Utama',
      taskTitle: 'Balas pertanyaan status resi JNE #INV-88412',
      app: 'WhatsApp Business',
      creditsDeducted: 2,
      status: 'Selesai',
      timestamp: '16:58 WIB',
    },
    {
      id: 'log-2',
      agentInstanceId: 'agent-dina-01',
      agentName: 'Dina — Stok Gudang',
      taskTitle: 'Kirim peringatan stok menipis SKU #KMN-09',
      app: 'Slack',
      creditsDeducted: 3,
      status: 'Selesai',
      timestamp: '16:45 WIB',
    },
    {
      id: 'log-3',
      agentInstanceId: 'agent-bima-01',
      agentName: 'Bima — Faktur & Kas',
      taskTitle: 'Ekstrak faktur pemasok PT Sinar Logistik #FKT-409',
      app: 'Xero',
      creditsDeducted: 5,
      status: 'Selesai',
      timestamp: '16:30 WIB',
    },
    {
      id: 'log-4',
      agentInstanceId: 'agent-raka-01',
      agentName: 'Raka — Prospek B2B',
      taskTitle: 'Jadwalkan sesi demo CV Karya Mandiri',
      app: 'Google Calendar',
      creditsDeducted: 4,
      status: 'Selesai',
      timestamp: '15:52 WIB',
    },
  ];

  const defaultTransactions: CreditTransaction[] = [
    {
      id: 'TRX-20261201',
      packageName: 'Paket Bisnis (+10.000 Kredit)',
      creditsAdded: 10000,
      amountIdr: 890000,
      method: 'Virtual Account BCA',
      date: '01 Des 2026',
      status: 'Berhasil',
    },
    {
      id: 'TRX-20261114',
      packageName: 'Paket Starter (+2.500 Kredit)',
      creditsAdded: 2500,
      amountIdr: 250000,
      method: 'QRIS',
      date: '14 Nov 2026',
      status: 'Berhasil',
    },
  ];

  return {
    credits: 12450,
    hiredAgents: defaultHired,
    integrations: INITIAL_INTEGRATIONS,
    logs: defaultLogs,
    transactions: defaultTransactions,
  };
}

export function useWorkspaceState() {
  const [state, setState] = useState<WorkspaceState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkspaceState;
        if (parsed && typeof parsed.credits === 'number' && Array.isArray(parsed.hiredAgents)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return getDefaultState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const activeAgentCount = state.hiredAgents.filter((a) => a.status === 'aktif').length;

  const hireAgent = (params: {
    templateId: string;
    customName: string;
    connectedApps: string[];
    schedule: HiredAgent['schedule'];
    tone: HiredAgent['tone'];
    sopNotes: string;
  }) => {
    const template = AGENT_TEMPLATES.find((t) => t.id === params.templateId);
    if (!template) return;

    const now = new Date();
    const dateLabel = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newAgent: HiredAgent = {
      instanceId: `agent-${template.id}-${Date.now()}`,
      templateId: template.id,
      customName: params.customName.trim() || `${template.name} — Tim Baru`,
      role: template.role,
      category: template.category,
      icon: template.icon,
      creditCost: template.creditCost,
      creditUnit: template.creditUnit,
      connectedApps: params.connectedApps,
      status: 'aktif',
      schedule: params.schedule,
      tone: params.tone,
      sopNotes: params.sopNotes,
      tasksCompleted: 0,
      creditsUsed: 0,
      hiredAt: dateLabel,
      lastActiveAt: 'Baru direkrut',
    };

    setState((prev) => ({
      ...prev,
      hiredAgents: [newAgent, ...prev.hiredAgents],
      integrations: prev.integrations.map((intg) =>
        params.connectedApps.includes(intg.name) && !intg.connected
          ? {
              ...intg,
              connected: true,
              accountLabel: `Terhubung untuk ${newAgent.customName}`,
              lastSyncedAt: 'Baru saja',
            }
          : intg
      ),
      logs: [
        {
          id: `log-${Date.now()}`,
          agentInstanceId: newAgent.instanceId,
          agentName: newAgent.customName,
          taskTitle: `Aktivasi agen & sinkronisasi ${params.connectedApps.length} aplikasi`,
          app: params.connectedApps[0] || 'RekrutAI',
          creditsDeducted: 0,
          status: 'Selesai',
          timestamp: timeLabel,
        },
        ...prev.logs,
      ],
    }));

    return newAgent;
  };

  const updateAgent = (
    instanceId: string,
    updates: Partial<Pick<HiredAgent, 'customName' | 'connectedApps' | 'status' | 'schedule' | 'tone' | 'sopNotes'>>
  ) => {
    setState((prev) => ({
      ...prev,
      hiredAgents: prev.hiredAgents.map((agent) =>
        agent.instanceId === instanceId ? { ...agent, ...updates } : agent
      ),
    }));
  };

  const removeAgent = (instanceId: string) => {
    setState((prev) => ({
      ...prev,
      hiredAgents: prev.hiredAgents.filter((agent) => agent.instanceId !== instanceId),
    }));
  };

  const runAgentTask = (instanceId: string, customTaskTitle?: string): { ok: boolean; message: string } => {
    const agent = state.hiredAgents.find((a) => a.instanceId === instanceId);
    if (!agent) return { ok: false, message: 'Agen tidak ditemukan.' };
    if (agent.status !== 'aktif') {
      return { ok: false, message: 'Aktifkan status agen terlebih dahulu sebelum menjalankan tugas.' };
    }
    if (state.credits < agent.creditCost) {
      return { ok: false, message: 'Saldo kredit tidak mencukupi. Silakan tambah kredit terlebih dahulu.' };
    }

    const template = AGENT_TEMPLATES.find((t) => t.id === agent.templateId);
    const sampleList = template?.sampleTasks || [];
    const chosenSample =
      sampleList[agent.tasksCompleted % Math.max(1, sampleList.length)] || {
        title: `Eksekusi tugas rutin ${agent.role}`,
        app: agent.connectedApps[0] || 'RekrutAI',
        detail: 'Tugas diselesaikan sesuai SOP.',
      };

    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
    const taskTitle = customTaskTitle?.trim() || chosenSample.title;
    const appUsed =
      agent.connectedApps.includes(chosenSample.app)
        ? chosenSample.app
        : agent.connectedApps[0] || chosenSample.app;

    setState((prev) => ({
      ...prev,
      credits: prev.credits - agent.creditCost,
      hiredAgents: prev.hiredAgents.map((a) =>
        a.instanceId === instanceId
          ? {
              ...a,
              tasksCompleted: a.tasksCompleted + 1,
              creditsUsed: a.creditsUsed + agent.creditCost,
              lastActiveAt: 'Baru saja',
            }
          : a
      ),
      logs: [
        {
          id: `log-${Date.now()}`,
          agentInstanceId: agent.instanceId,
          agentName: agent.customName,
          taskTitle,
          app: appUsed,
          creditsDeducted: agent.creditCost,
          status: 'Selesai',
          timestamp: timeLabel,
        },
        ...prev.logs,
      ],
    }));

    return {
      ok: true,
      message: `${agent.customName} menyelesaikan "${taskTitle}" via ${appUsed} (-${agent.creditCost} Kredit).`,
    };
  };

  const toggleIntegration = (integrationId: string, accountLabel?: string) => {
    setState((prev) => ({
      ...prev,
      integrations: prev.integrations.map((item) => {
        if (item.id !== integrationId) return item;
        if (item.connected && accountLabel === undefined) {
          return { ...item, connected: false, accountLabel: '', lastSyncedAt: undefined };
        }
        return {
          ...item,
          connected: true,
          accountLabel: accountLabel?.trim() || item.accountLabel || 'PT Nusantara Niaga',
          lastSyncedAt: 'Baru saja',
        };
      }),
    }));
  };

  const syncIntegration = (integrationId: string) => {
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
    setState((prev) => ({
      ...prev,
      integrations: prev.integrations.map((item) =>
        item.id === integrationId && item.connected
          ? { ...item, lastSyncedAt: `Tersinkron ${timeLabel}` }
          : item
      ),
    }));
  };

  const purchaseCredits = (pkg: CreditPackage, method: CreditTransaction['method']) => {
    const now = new Date();
    const dateLabel = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newTx: CreditTransaction = {
      id: `TRX-${Date.now().toString().slice(-8)}`,
      packageName: `${pkg.name} (+${pkg.credits.toLocaleString('id-ID')} Kredit)`,
      creditsAdded: pkg.credits,
      amountIdr: pkg.priceIdr,
      method,
      date: dateLabel,
      status: 'Berhasil',
    };

    setState((prev) => ({
      ...prev,
      credits: prev.credits + pkg.credits,
      transactions: [newTx, ...prev.transactions],
    }));

    return newTx;
  };

  return {
    credits: state.credits,
    hiredAgents: state.hiredAgents,
    activeAgentCount,
    integrations: state.integrations,
    logs: state.logs,
    transactions: state.transactions,
    hireAgent,
    updateAgent,
    removeAgent,
    runAgentTask,
    toggleIntegration,
    syncIntegration,
    purchaseCredits,
  };
}
