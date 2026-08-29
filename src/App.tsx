import React, { useState, useEffect } from 'react';
import { DashboardData } from './types';
import { DataService } from './services/dataService';
import { HeaderClock } from './components/HeaderClock';
import { ConnectionStatus } from './components/ConnectionStatus';
import { KpiCards } from './components/KpiCards';
import { FleetStatusGrid } from './components/FleetStatusGrid';
import { PriorityAlerts } from './components/PriorityAlerts';
import { CompliancePanel } from './components/CompliancePanel';
import { MaintenancePanel } from './components/MaintenancePanel';
import { ActivityPanel } from './components/ActivityPanel';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentScene, setCurrentScene] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const loadData = async () => {
    setLoading(true);
    const result = await DataService.loadDashboardData();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    loadData();

    // Auto refresh every 60 seconds
    const refreshInterval = setInterval(() => {
      loadData();
    }, 60000);

    return () => clearInterval(refreshInterval);
  }, []);

  // Automated scene rotation every 20 seconds
  useEffect(() => {
    if (isPaused) return;

    const sceneInterval = setInterval(() => {
      setCurrentScene((prev) => (prev % 3) + 1);
    }, 20000);

    return () => clearInterval(sceneInterval);
  }, [isPaused]);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-300">Memuat HUB Kediri Fleet Command Center...</p>
      </div>
    );
  }

  const sortedFleetsByKm = data?.fleets ? [...data.fleets].sort((a, b) => (a.remainingKm ?? 999999) - (b.remainingKm ?? 999999)) : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white font-sans antialiased">
      <HeaderClock
        data={data}
        loading={loading}
        onRefresh={loadData}
        currentScene={currentScene}
        setScene={setCurrentScene}
        isPaused={isPaused}
        setIsPaused={setIsPaused}
      />
      <ConnectionStatus data={data} />

      <main className="flex-1 p-6 space-y-6 max-w-[1800px] w-full mx-auto">
        {data && <KpiCards kpi={data.kpi} />}

        {/* Scene 1 (20s): KPI, Status semua armada, 5 alert prioritas, jam dan waktu update */}
        {currentScene === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <FleetStatusGrid fleets={data?.fleets || []} />
              </div>
              <div>
                <PriorityAlerts alerts={data?.priorityAlerts || []} />
              </div>
            </div>
          </div>
        )}

        {/* Scene 2 (20s): Ranking armada berdasarkan remainingKm, keluhan driver aktif, kondisi aki, ringkasan ban */}
        {currentScene === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-100">
                  Ranking Armada Berdasarkan Sisa KM Terkecil (Prioritas Perhatian)
                </h2>
                <span className="text-xs text-slate-400 font-mono">Scene 2: Monitoring Teknis & Ban/Aki</span>
              </div>
              <FleetStatusGrid fleets={sortedFleetsByKm} />
            </div>

            <MaintenancePanel batteries={data?.batteries || []} tires={data?.tires || []} />
          </div>
        )}

        {/* Scene 3 (20s): KIR dan pajak, log KM terbaru, driver terakhir, ringkasan pengajuan dan arsip pengiriman */}
        {currentScene === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 gap-6">
              <CompliancePanel kirTax={data?.kirTax || []} />
              <ActivityPanel
                complaints={data?.complaints || []}
                dailyLogs={data?.dailyLogs || []}
                submissions={data?.submissions || []}
                shippingArchives={data?.shippingArchives || []}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-3 px-6 text-center text-xs text-slate-500">
        HUB Kediri – Fleet Command Center © 2026. Read-Only Logistics Dashboard. Timezone: Asia/Jakarta.
      </footer>
    </div>
  );
}
