import React from 'react';
import { Truck, CheckCircle2, AlertTriangle, XCircle, Wrench, MessageSquareWarning } from 'lucide-react';
import { FleetItem } from '../types';

interface FleetStatusGridProps {
  fleets: FleetItem[];
}

export const FleetStatusGrid: React.FC<FleetStatusGridProps> = ({ fleets }) => {
  if (!fleets || fleets.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
        Tidak ada data armada tersedia.
      </div>
    );
  }

  const getStatusBadge = (status: FleetItem['serviceStatus'], label: string) => {
    switch (status) {
      case 'safe':
        return (
          <span className="inline-flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-800 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            {label}
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1.5 bg-amber-950/80 border border-amber-800 text-amber-300 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            {label}
          </span>
        );
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1.5 bg-rose-950/80 border border-rose-800 text-rose-300 px-3 py-1 rounded-full text-xs font-bold shadow-sm animate-pulse">
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            {label}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700 text-slate-300 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
            {label}
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Truck className="w-5 h-5 text-blue-400" />
          Status Armada Real-Time ({fleets.length} Unit)
        </h2>
        <span className="text-xs text-slate-400 font-mono">
          Sheet: Armada & Log Harian
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {fleets.map((fleet) => (
          <div
            key={fleet.id}
            className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3 shadow-inner hover:border-slate-700 transition-all"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-900/50 text-blue-300 font-mono border border-blue-700/50">
                  {fleet.id}
                </span>
                <h3 className="text-lg font-black text-white mt-1.5 tracking-wide">
                  {fleet.plateNumber || 'Tanpa Nopol'}
                </h3>
              </div>
              <div>{getStatusBadge(fleet.serviceStatus, fleet.statusLabel)}</div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">KM Saat Ini:</span>
                <span className="font-mono font-bold text-slate-100">
                  {fleet.currentKm !== null ? fleet.currentKm.toLocaleString('id-ID') : 'Data perlu diperiksa'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Service Berikut:</span>
                <span className="font-mono font-bold text-slate-100">
                  {fleet.nextServiceKm !== null ? fleet.nextServiceKm.toLocaleString('id-ID') : '-'}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-1.5">
                <span className="text-slate-400">Sisa KM:</span>
                <span className={`font-mono font-black ${
                  fleet.remainingKm !== null && fleet.remainingKm <= 0
                    ? 'text-rose-400'
                    : fleet.remainingKm !== null && fleet.remainingKm <= 1000
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}>
                  {fleet.remainingKm !== null ? `${fleet.remainingKm.toLocaleString('id-ID')} KM` : 'Data perlu diperiksa'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-900">
              <span className="truncate max-w-[150px]">
                Driver: <strong className="text-slate-200">{fleet.latestDriver || 'Belum ada log'}</strong>
              </span>
              {fleet.complaintCount ? (
                <span className="flex items-center gap-1 text-purple-400 font-bold bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800/50">
                  <MessageSquareWarning className="w-3 h-3" />
                  {fleet.complaintCount} Keluhan
                </span>
              ) : (
                <span className="text-emerald-400">Normal</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
