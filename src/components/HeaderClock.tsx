import React, { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Maximize, Minimize, RefreshCw, Layers } from 'lucide-react';
import { DashboardData } from '../types';

interface HeaderClockProps {
  data: DashboardData | null;
  loading: boolean;
  onRefresh: () => void;
  currentScene: number;
  setScene: (scene: number) => void;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
}

export const HeaderClock: React.FC<HeaderClockProps> = ({
  data,
  loading,
  onRefresh,
  currentScene,
  setScene,
  isPaused,
  setIsPaused,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
      setDateStr(
        now.toLocaleDateString('id-ID', {
          timeZone: 'Asia/Jakarta',
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error("Error attempting to enable fullscreen:", err);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
      {/* Title & Badge */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
          <ShieldCheck className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            HUB Kediri – Fleet Command Center
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Dashboard Monitoring Armada Logistik Real-Time (Read-Only)
          </p>
        </div>
      </div>

      {/* Center: Scene Quick Switcher */}
      <div className="flex items-center bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 gap-1 shadow-inner">
        <span className="text-xs font-semibold text-slate-400 px-3 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          Scene:
        </span>
        {[1, 2, 3].map((s) => (
          <button
            key={s}
            onClick={() => setScene(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentScene === s
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Scene {s}
          </button>
        ))}
        <button
          onClick={() => setIsPaused(!isPaused)}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            isPaused
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
          }`}
          title={isPaused ? "Lanjutkan Rotasi Otomatis" : "Jeda Rotasi Otomatis"}
        >
          {isPaused ? 'Paused' : 'Auto'}
        </button>
      </div>

      {/* Right: Clock & Controls */}
      <div className="flex items-center gap-5">
        <div className="text-right">
          <div className="text-xl font-mono font-bold text-blue-400 tracking-tight flex items-center justify-end gap-1.5">
            <Clock className="w-4 h-4 text-blue-400 animate-pulse" />
            {timeStr || '--:--:--'} WIB
          </div>
          <div className="text-xs text-slate-400 font-medium">{dateStr || 'Memuat tanggal...'}</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            className={`p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-all ${
              loading ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-500'
            }`}
            title="Muat Ulang Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-all hover:border-slate-500"
            title="Layar Penuh (Fullscreen)"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
