import React from 'react';
import { Truck, CheckCircle2, AlertTriangle, XCircle, MessageSquareWarning, FileText, Calendar } from 'lucide-react';
import { DashboardKPI } from '../types';

interface KpiCardsProps {
  kpi: DashboardKPI;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ kpi }) => {
  const cards = [
    {
      title: 'Total Armada',
      value: kpi.totalFleet,
      subtext: 'Armada aktif terdaftar',
      icon: Truck,
      color: 'border-blue-500/40 bg-blue-950/20 text-blue-400',
      valueColor: 'text-blue-100',
      iconBg: 'bg-blue-600/20 text-blue-400'
    },
    {
      title: 'Armada Aman',
      value: kpi.safeFleet,
      subtext: 'Service berkala normal',
      icon: CheckCircle2,
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400',
      valueColor: 'text-emerald-100',
      iconBg: 'bg-emerald-600/20 text-emerald-400'
    },
    {
      title: 'Service Segera',
      value: kpi.warningFleet,
      subtext: 'Sisa KM <= 1.000 KM',
      icon: AlertTriangle,
      color: 'border-amber-500/40 bg-amber-950/20 text-amber-400',
      valueColor: 'text-amber-100',
      iconBg: 'bg-amber-600/20 text-amber-400'
    },
    {
      title: 'Service Terlambat',
      value: kpi.criticalFleet,
      subtext: 'Sisa KM habis / lewat',
      icon: XCircle,
      color: 'border-rose-500/40 bg-rose-950/20 text-rose-400',
      valueColor: 'text-rose-100',
      iconBg: 'bg-rose-600/20 text-rose-400'
    },
    {
      title: 'Keluhan Driver Aktif',
      value: kpi.activeComplaintCount,
      subtext: 'Catatan driver status aktif',
      icon: MessageSquareWarning,
      color: 'border-purple-500/40 bg-purple-950/20 text-purple-400',
      valueColor: 'text-purple-100',
      iconBg: 'bg-purple-600/20 text-purple-400'
    },
    {
      title: 'Dokumen Perhatian/Kritis',
      value: kpi.documentWarningOrCriticalCount,
      subtext: 'KIR & Pajak mendekati/lewat',
      icon: FileText,
      color: 'border-orange-500/40 bg-orange-950/20 text-orange-400',
      valueColor: 'text-orange-100',
      iconBg: 'bg-orange-600/20 text-orange-400'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <div
            key={idx}
            className={`border rounded-2xl p-4 flex flex-col justify-between shadow-lg backdrop-blur-sm ${card.color} transition-all duration-300 hover:scale-[1.02]`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl ${card.iconBg}`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className={`text-3xl font-black font-mono ${card.valueColor}`}>
                {card.value}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">
                {card.subtext}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
