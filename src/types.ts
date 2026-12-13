export type NavTab = 'dashboard' | 'katalog' | 'integrasi' | 'kredit';

export type SkillCategory =
  | 'Semua Keahlian'
  | 'Layanan Pelanggan'
  | 'Keuangan & Faktur'
  | 'Penjualan & CRM'
  | 'Operasional'
  | 'Sosial Media & Konten';

export type IntegrationCategory =
  | 'Semua'
  | 'Pesan & Dukungan'
  | 'Keuangan & Data'
  | 'Penjualan & CRM'
  | 'Operasional'
  | 'Sosial Media';

export interface AgentTemplate {
  id: string;
  name: string;
  role: string;
  category: Exclude<SkillCategory, 'Semua Keahlian'>;
  categoryBadge: string;
  isHighlightedBadge?: boolean;
  creditCost: number;
  creditUnit: string;
  description: string;
  bannerUrl: string;
  bannerAlt: string;
  icon: string;
  iconBgClass: string;
  iconTextClass: string;
  badgeClass: string;
  buttonClass: string;
  apps: string[];
  appCountLabel: string;
  fullWidth?: boolean;
  defaultSop: string;
  sampleTasks: Array<{
    title: string;
    app: string;
    detail: string;
  }>;
}

export interface HiredAgent {
  instanceId: string;
  templateId: string;
  customName: string;
  role: string;
  category: Exclude<SkillCategory, 'Semua Keahlian'>;
  icon: string;
  creditCost: number;
  creditUnit: string;
  connectedApps: string[];
  status: 'aktif' | 'dijeda';
  schedule: '24/7 Otomatis' | 'Jam Kerja (08.00 - 17.00 WIB)';
  tone: 'Ramah & Profesional' | 'Formal & Ringkas' | 'Persuasif & Hangat';
  sopNotes: string;
  tasksCompleted: number;
  creditsUsed: number;
  hiredAt: string;
  lastActiveAt: string;
}

export interface AppIntegration {
  id: string;
  name: string;
  category: Exclude<IntegrationCategory, 'Semua'>;
  description: string;
  icon: string;
  connected: boolean;
  accountLabel: string;
  lastSyncedAt?: string;
}

export interface ActivityLog {
  id: string;
  agentInstanceId: string;
  agentName: string;
  taskTitle: string;
  app: string;
  creditsDeducted: number;
  status: 'Selesai' | 'Perlu Tinjauan';
  timestamp: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  audience: string;
  credits: number;
  priceIdr: number;
  bonusLabel?: string;
  popular?: boolean;
  features: string[];
}

export interface CreditTransaction {
  id: string;
  packageName: string;
  creditsAdded: number;
  amountIdr: number;
  method: 'QRIS' | 'Virtual Account BCA' | 'Kartu Korporat';
  date: string;
  status: 'Berhasil';
}
