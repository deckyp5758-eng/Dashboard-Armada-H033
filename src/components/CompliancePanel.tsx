import React from 'react';
import { FileText, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { KirTaxItem, ServiceStatus } from '../types';

interface CompliancePanelProps {
  kirTax: KirTaxItem[];
}

export const CompliancePanel: React.FC<CompliancePanelProps> = ({ kirTax }) => {
  if (!kirTax || kirTax.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
        Tidak ada data KIR & Pajak armada tersedia.
      </div>
    );
  }

  const renderStatusBadge = (status: ServiceStatus, days: number | null, dueDate: string | null) => {
    if (!dueDate || days === null) {
      return <span className="text-slate-500 font-mono text-xs">Data perlu diperiksa</span>;
    }

    if (status === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 bg-rose-950 text-rose-300 border border-rose-800 px-2.5 py-1 rounded-lg text-xs font-bold">
          <XCircle className="w-3.5 h-3.5 text-rose-400" />
          Lewat {Math.abs(days)} hari ({dueDate})
        </span>
      );
    } else if (status === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 bg-amber-950 text-amber-300 border border-amber-800 px-2.5 py-1 rounded-lg text-xs font-bold">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          {days} hari lagi ({dueDate})
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-950/60 text-emerald-300 border border-emerald-800/80 px-2.5 py-1 rounded-lg text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          Aman ({dueDate})
        </span>
      );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <FileText className="w-5 h-5 text-orange-400" />
          Status Kepatuhan KIR & Pajak Armada
        </h2>
        <span className="text-xs text-slate-400 font-mono">
          Sheet: KIR Pajak Armada
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase bg-slate-950/60">
              <th className="p-3">Armada / Nopol</th>
              <th className="p-3">Masa Berlaku KIR</th>
              <th className="p-3">Pajak Tahunan</th>
              <th className="p-3">Pajak 5 Tahunan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {kirTax.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 font-medium">
                  <div className="font-bold text-white text-sm">{item.fleetId}</div>
                  <div className="text-slate-400 font-mono text-[11px]">{item.plateNumber}</div>
                </td>
                <td className="p-3">
                  {renderStatusBadge(item.kirStatus, item.kirDaysToDue, item.kirDueDate)}
                </td>
                <td className="p-3">
                  {renderStatusBadge(item.annualTaxStatus, item.annualTaxDaysToDue, item.annualTaxDueDate)}
                </td>
                <td className="p-3">
                  {renderStatusBadge(item.fiveYearTaxStatus, item.fiveYearTaxDaysToDue, item.fiveYearTaxDueDate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
