import React from 'react';
import { Zap, Disc, CheckCircle2, AlertTriangle } from 'lucide-react';
import { BatteryItem, TireItem } from '../types';

interface MaintenancePanelProps {
  batteries: BatteryItem[];
  tires: TireItem[];
}

export const MaintenancePanel: React.FC<MaintenancePanelProps> = ({ batteries, tires }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Battery Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Kondisi Aki Armada
            </h2>
            <span className="text-xs text-slate-400 font-mono">Sheet: AKI ARMADA</span>
          </div>

          <div className="space-y-3">
            {batteries.map((b, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{b.fleetId}</span>
                    <span className="text-xs text-slate-400 font-mono">({b.plateNumber || '-'})</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Pasang: <strong className="text-slate-200">{b.installationDate || '-'}</strong> | Ganti: <strong className="text-slate-200">{b.replacementDueDate || '-'}</strong>
                  </div>
                  {b.batteryType && (
                    <div className="text-[11px] text-blue-400 mt-0.5 font-medium">Jenis: {b.batteryType}</div>
                  )}
                </div>
                <div>
                  {b.dueDateStatus === 'critical' || b.dueDateStatus === 'warning' ? (
                    <span className="bg-amber-950 text-amber-300 border border-amber-800 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Perhatian
                    </span>
                  ) : (
                    <span className="bg-emerald-950/60 text-emerald-300 border border-emerald-800 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {b.status || 'AMAN'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tire Summary Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Disc className="w-5 h-5 text-blue-400" />
              Ringkasan Ban Armada ({tires.length} Data Tercatat)
            </h2>
            <span className="text-xs text-slate-400 font-mono">Sheet: Ban Armada</span>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {tires.map((t, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{t.fleetId}</span>
                    <span className="text-xs font-semibold text-blue-300 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800">
                      {t.position}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Kode Ban: <strong className="text-slate-200">{t.tireCode || '-'}</strong> | Tahun: <strong className="text-slate-200">{t.tireYear || '-'}</strong>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400 font-mono">
                  <div>Update: {t.updatedAt || '-'}</div>
                  <div className="text-[10px] text-slate-500">No Seri: {t.serialNumber || '-'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
