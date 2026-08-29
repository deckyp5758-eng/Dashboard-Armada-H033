export type ServiceStatus = 'critical' | 'warning' | 'safe' | 'unknown';

export interface FleetItem {
  id: string; // ARMADA
  plateNumber: string; // NO POLISI
  currentKm: number | null;
  lastServiceKm: number | null;
  serviceIntervalKm: number | null;
  nextServiceKm: number | null;
  remainingKm: number | null;
  rawStatus: string;
  flag: string | null;
  note: string | null;
  serviceStatus: ServiceStatus;
  statusLabel: string; // 'SERVICE TERLAMBAT' | 'SERVICE SEGERA' | 'AMAN' | 'DATA PERLU DIPERIKSA'
  latestDriver?: string | null;
  latestLogAt?: string | null;
  complaintCount?: number;
}

export interface DriverComplaint {
  date: string | null;
  fleetId: string;
  driverName: string;
  complaint: string;
  status: string; // 'AKTIF', etc.
  isActive: boolean;
}

export interface DailyLog {
  date: string | null;
  fleetId: string;
  detectedKm: number | null;
  photoLink: string | null;
  note: string | null;
  driverName: string;
}

export interface KirTaxItem {
  fleetId: string;
  plateNumber: string;
  kirDueDate: string | null;
  kirStatus: ServiceStatus;
  kirDaysToDue: number | null;
  annualTaxDueDate: string | null;
  annualTaxStatus: ServiceStatus;
  annualTaxDaysToDue: number | null;
  fiveYearTaxDueDate: string | null;
  fiveYearTaxStatus: ServiceStatus;
  fiveYearTaxDaysToDue: number | null;
}

export interface TireItem {
  fleetId: string;
  position: string;
  tireYear: string | null;
  tireCode: string | null;
  updatedAt: string | null;
  serialNumber: string | null;
  barcode: string | null;
  statusText?: string;
}

export interface BatteryItem {
  fleetId: string;
  plateNumber: string;
  installationDate: string | null;
  replacementDueDate: string | null;
  barcode: string | null;
  status: string;
  batteryType: string | null;
  dueDateStatus: ServiceStatus;
}

export interface DriverItem {
  id: string;
  name: string;
}

export interface SubmissionItem {
  date: string | null;
  fleetId: string;
  driverId: string;
  submissionType: string;
}

export interface ShippingArchiveItem {
  date: string | null;
  driverOrName: string;
  documentNo: string;
  receiveNo: string;
}

export interface PriorityAlert {
  id: string;
  severity: 1 | 2 | 3 | 4 | 5;
  category: 'SERVICE' | 'KIR_PAJAK' | 'COMPLAINT' | 'BATTERY' | 'TIRE';
  fleetId: string;
  title: string;
  message: string;
  dateStr?: string;
}

export interface DashboardKPI {
  totalFleet: number;
  safeFleet: number;
  warningFleet: number;
  criticalFleet: number;
  activeComplaintCount: number;
  documentWarningOrCriticalCount: number;
  latestDataAt: string | null;
}

export interface DashboardData {
  fleets: FleetItem[];
  complaints: DriverComplaint[];
  dailyLogs: DailyLog[];
  kirTax: KirTaxItem[];
  tires: TireItem[];
  batteries: BatteryItem[];
  drivers: DriverItem[];
  submissions: SubmissionItem[];
  shippingArchives: ShippingArchiveItem[];
  kpi: DashboardKPI;
  priorityAlerts: PriorityAlert[];
  dataSourceType: 'google-sheets' | 'backend-proxy' | 'cache' | 'mock';
  lastUpdated: string;
  cacheTime?: string;
}
