import React from 'react';
import { CREDIT_PACKAGES } from '../data/catalog';
import { CreditPackage, CreditTransaction, HiredAgent } from '../types';

interface CreditsViewProps {
  credits: number;
  hiredAgents: HiredAgent[];
  transactions: CreditTransaction[];
  onSelectPackage: (pkg: CreditPackage) => void;
  onDownloadReceipt: (tx: CreditTransaction) => void;
}

export const CreditsView: React.FC<CreditsViewProps> = ({
  credits,
  hiredAgents,
  transactions,
  onSelectPackage,
  onDownloadReceipt,
}) => {
  const totalUsed = hiredAgents.reduce((acc, a) => acc + a.creditsUsed, 0);

  return (
    <div className="p-xl flex flex-col gap-xl max-w-6xl w-full">
      {/* Credit Balance Overview */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F766E] text-white rounded-md p-xl flex flex-col md:flex-row md:items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md font-bold text-[#FCD34D]">
            SALDO KREDIT WORKSPACE · PT NUSANTARA NIAGA
          </span>
          <div className="flex items-baseline gap-sm">
            <span className="font-headline text-display-lg font-black text-white tabular-nums">
              {credits.toLocaleString('id-ID')}
            </span>
            <span className="font-label text-title-md text-slate-200">
              Kredit Tersedia
            </span>
          </div>
          <p className="font-body text-body-md text-slate-100">
            Kredit hanya terpotong saat karyawan AI Anda menyelesaikan tugas nyata. Total pemakaian tercatat: {totalUsed.toLocaleString('id-ID')} kredit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectPackage(CREDIT_PACKAGES[1])}
          className="px-xl py-sm rounded-sm bg-[#F59E0B] text-[#0F172A] hover:bg-[#FBBF24] font-label text-label-lg font-bold whitespace-nowrap shrink-0 transition-colors"
        >
          Isi Ulang Cepat (+10.000)
        </button>
      </section>

      {/* Pricing Tier Cards */}
      <section className="flex flex-col gap-md">
        <div>
          <h2 className="font-headline text-title-lg font-bold text-light-on-surface">
            Pilih Paket Top-Up Kredit
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Semua paket berlaku selama 12 bulan penuh tanpa biaya langganan per kursi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
          {CREDIT_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={`bg-light-surface-container-lowest rounded-md p-xl flex flex-col justify-between gap-lg border ${
                pkg.popular
                  ? 'border-[#D97706] ring-1 ring-[#D97706]'
                  : 'border-neutral-border'
              }`}
            >
              <div className="flex flex-col gap-md">
                <div className="flex items-start justify-between gap-sm">
                  <div>
                    <h3 className="font-headline text-title-lg font-bold text-light-on-surface">
                      {pkg.name}
                    </h3>
                    <p className="font-body text-label-md text-light-on-surface-variant mt-xs">
                      {pkg.audience}
                    </p>
                  </div>
                  {pkg.bonusLabel && (
                    <span className="px-sm py-xs rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] font-label text-label-md font-semibold shrink-0 whitespace-nowrap">
                      {pkg.bonusLabel}
                    </span>
                  )}
                </div>

                <div className="py-md border-y border-neutral-border">
                  <div className="font-headline text-headline-lg font-black text-light-on-surface tabular-nums">
                    Rp {pkg.priceIdr.toLocaleString('id-ID')}
                  </div>
                  <div className="font-mono text-mono-md text-light-primary font-semibold tabular-nums mt-xs">
                    +{pkg.credits.toLocaleString('id-ID')} Kredit Eksekusi
                  </div>
                </div>

                <ul className="flex flex-col gap-sm">
                  {pkg.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-sm font-body text-body-md text-light-on-surface-variant"
                    >
                      <span
                        className="material-symbols-outlined text-title-md text-success shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPackage(pkg)}
                className={`w-full px-lg py-sm rounded-sm font-label text-label-lg font-bold whitespace-nowrap transition-opacity ${
                  pkg.popular
                    ? 'bg-gradient-to-r from-light-primary to-light-secondary text-light-on-primary hover:opacity-95'
                    : 'bg-light-surface-container text-light-primary hover:bg-light-surface-container-high'
                }`}
              >
                Beli {pkg.name}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Transaction History Table */}
      <section className="bg-light-surface-container-lowest border border-neutral-border rounded-md overflow-hidden">
        <div className="px-xl py-lg border-b border-neutral-border">
          <h2 className="font-headline text-title-lg font-bold text-light-on-surface">
            Riwayat Transaksi Kredit
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Bukti pembayaran dan penambahan saldo kredit perusahaan.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-border bg-light-surface-container-low">
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  ID Transaksi
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Tanggal
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Paket
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Metode
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant text-right">
                  Nominal
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant">
                  Status
                </th>
                <th className="px-xl py-md font-label text-label-md font-bold text-light-on-surface-variant text-right">
                  Bukti
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-b last:border-b-0 border-neutral-border hover:bg-light-surface-container-low/60 transition-colors"
                >
                  <td className="px-xl py-md font-mono text-label-md text-light-on-surface tabular-nums whitespace-nowrap">
                    {tx.id}
                  </td>
                  <td className="px-xl py-md font-body text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                    {tx.date}
                  </td>
                  <td className="px-xl py-md font-label text-body-md font-semibold text-light-on-surface">
                    {tx.packageName}
                  </td>
                  <td className="px-xl py-md font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {tx.method}
                  </td>
                  <td className="px-xl py-md font-mono text-body-md text-light-on-surface text-right tabular-nums whitespace-nowrap">
                    Rp {tx.amountIdr.toLocaleString('id-ID')}
                  </td>
                  <td className="px-xl py-md whitespace-nowrap">
                    <span className="inline-flex items-center gap-xs font-label text-label-md font-semibold text-success">
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        verified
                      </span>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-xl py-md text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onDownloadReceipt(tx)}
                      className="px-sm py-xs rounded-sm border border-neutral-border hover:bg-light-surface-container font-label text-label-md font-semibold text-light-primary"
                    >
                      Unduh Bukti
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
