import React from 'react';
import { MessageSquareWarning, Activity, FileStack, Send } from 'lucide-react';
import { DriverComplaint, DailyLog, SubmissionItem, ShippingArchiveItem } from '../types';

interface ActivityPanelProps {
  complaints: DriverComplaint[];
  dailyLogs: DailyLog[];
  submissions: SubmissionItem[];
  shippingArchives: ShippingArchiveItem[];
}

export const ActivityPanel: React.FC<ActivityPanelProps> = ({
  complaints,
  dailyLogs,
  submissions,
  shippingArchives,
}) => {
  const activeComplaints = complaints.filter((c) => c.isActive);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Active Driver Complaints & Daily Logs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <MessageSquareWarning className="w-5 h-5 text-purple-400" />
              Keluhan Driver Aktif ({activeComplaints.length})
            </h2>
            <span className="text-xs text-slate-400 font-mono">CATATAN_DRIVER</span>
          </div>

          <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
            {activeComplaints.length === 0 ? (
              <div className="p-4 bg-slate-950/60 rounded-xl text-center text-xs text-slate-400 border border-slate-800">
                Tidak ada keluhan driver aktif saat ini.
              </div>
            ) : (
              activeComplaints.map((c, idx) => (
                <div key={idx} className="bg-slate-950/80 border border-purple-900/40 rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-white bg-purple-950 px-2 py-0.5 rounded text-purple-300 border border-purple-800">
                      {c.fleetId}
                    </span>
                    <span className="text-slate-400">{c.driverName} ({c.date || '-'})</span>
                  </div>
                  <p className="text-xs text-slate-300">{c.complaint}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Log KM Harian Terbaru
            </h2>
            <span className="text-xs text-slate-400 font-mono">log_harian</span>
          </div>

          <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
            {dailyLogs.slice(0, 5).map((log, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{log.fleetId}</span>
                    <span className="text-slate-400">Driver: {log.driverName || '-'}</span>
                  </div>
                  <div className="text-slate-400 mt-0.5">{log.note || 'Perjalanan operasional'}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-blue-400">
                    {log.detectedKm !== null ? `${log.detectedKm.toLocaleString('id-ID')} KM` : '-'}
                  </div>
                  <div className="text-[10px] text-slate-500">{log.date || '-'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Submissions & Shipping Archives */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-400" />
              Pengajuan Terbaru ({submissions.length})
            </h2>
            <span className="text-xs text-slate-400 font-mono">PENGAJUAN</span>
          </div>

          <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
            {submissions.map((sub, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-800 mr-2">
                    {sub.fleetId}
                  </span>
                  <span className="text-slate-300 font-medium">{sub.submissionType}</span>
                </div>
                <div className="text-slate-400 font-mono text-[11px]">{sub.date || '-'}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <FileStack className="w-5 h-5 text-amber-400" />
              Arsip Pengiriman Terbaru ({shippingArchives.length})
            </h2>
            <span className="text-xs text-slate-400 font-mono">ARSIP PENGIRIMAN</span>
          </div>

          <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
            {shippingArchives.map((arc, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{arc.driverOrName}</div>
                  <div className="text-slate-400 font-mono text-[11px]">Doc: {arc.documentNo} | Rec: {arc.receiveNo}</div>
                </div>
                <div className="text-slate-400 font-mono text-[11px]">{arc.date || '-'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
