import React from 'react';
import { AlertTriangle, ShieldAlert, Wrench, FileText, MessageSquareWarning, Zap, Disc } from 'lucide-react';
import { PriorityAlert } from '../types';

interface PriorityAlertsProps {
  alerts: PriorityAlert[];
}

export const PriorityAlerts: React.FC<PriorityAlertsProps> = ({ alerts }) => {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
        <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold mb-1">
          <ShieldAlert className="w-5 h-5" />
          <span>Semua Sistem Armada Aman & Normal</span>
        </div>
        <p className="text-xs text-slate-500">Tidak ada alert prioritas saat ini.</p>
      </div>
    );
  }

  const getCategoryIcon = (cat: PriorityAlert['category']) => {
    switch (cat) {
      case 'SERVICE':
        return <Wrench className="w-4 h-4 text-rose-400" />;
      case 'KIR_PAJAK':
        return <FileText className="w-4 h-4 text-orange-400" />;
      case 'COMPLAINT':
        return <MessageSquareWarning className="w-4 h-4 text-purple-400" />;
      case 'BATTERY':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'TIRE':
        return <Disc className="w-4 h-4 text-blue-400" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getSeverityBadge = (sev: number) => {
    switch (sev) {
      case 1:
        return <span className="bg-rose-950 text-rose-300 border border-rose-800 px-2 py-0.5 rounded text-[10px] font-black uppercase">Kritis</span>;
      case 2:
        return <span className="bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded text-[10px] font-black uppercase">Keluhan</span>;
      case 3:
        return <span className="bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded text-[10px] font-black uppercase">Segera</span>;
      default:
        return <span className="bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded text-[10px] font-black uppercase">Perhatian</span>;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400 animate-bounce" />
          Alert Prioritas Utama (Top {Math.min(alerts.length, 5)})
        </h2>
        <span className="text-xs text-slate-400 font-mono">
          Urut Berdasarkan Tingkat Kritis
        </span>
      </div>

      <div className="space-y-3">
        {alerts.slice(0, 5).map((alert) => (
          <div
            key={alert.id}
            className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 flex items-start gap-3.5 transition-all hover:border-slate-700"
          >
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 mt-0.5">
              {getCategoryIcon(alert.category)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-bold text-slate-200 truncate">
                  {alert.title}
                </span>
                {getSeverityBadge(alert.severity)}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {alert.message}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
