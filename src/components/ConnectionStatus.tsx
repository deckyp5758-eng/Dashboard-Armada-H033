import React from 'react';
import { Wifi, WifiOff, Database, AlertTriangle, ShieldAlert } from 'lucide-react';
import { DashboardData } from '../types';

interface ConnectionStatusProps {
  data: DashboardData | null;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ data }) => {
  if (!data) return null;

  const isMock = data.dataSourceType === 'mock';
  const isCache = data.dataSourceType === 'cache';
  const isLive = data.dataSourceType === 'google-sheets' || data.dataSourceType === 'backend-proxy';

  return (
    <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-2 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-4">
      <div className="flex items-center gap-3">
        {isLive && (
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-800/60">
            <Wifi className="w-3.5 h-3.5" />
            <span>Terhubung ke Google Spreadsheet (Read-Only)</span>
          </div>
        )}

        {isCache && (
          <div className="flex items-center gap-1.5 text-amber-400 font-semibold bg-amber-950/50 px-2.5 py-1 rounded-full border border-amber-800/60">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Koneksi data terputus — Menggunakan Cache Terakhir</span>
          </div>
        )}

        {isMock && (
          <div className="flex items-center gap-1.5 text-blue-400 font-semibold bg-blue-950/50 px-2.5 py-1 rounded-full border border-blue-800/60">
            <Database className="w-3.5 h-3.5" />
            <span>Mode Demo (Mock Data Aktif)</span>
          </div>
        )}

        {isCache && data.cacheTime && (
          <span className="text-slate-400 font-mono">
            Cache terakhir: <strong className="text-slate-200">{data.cacheTime}</strong>
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 text-slate-400">
        <span className="flex items-center gap-1 text-slate-400">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>Akses spreadsheet privat memerlukan Backend/OAuth (Credential aman di server).</span>
        </span>
        <span className="font-mono text-slate-500">
          Pembaruan Terakhir: {data.lastUpdated} WIB
        </span>
      </div>
    </div>
  );
};
