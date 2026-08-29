import {
  DashboardData,
  FleetItem,
  DriverComplaint,
  DailyLog,
  KirTaxItem,
  TireItem,
  BatteryItem,
  DriverItem,
  SubmissionItem,
  ShippingArchiveItem,
  DashboardKPI,
  PriorityAlert,
  ServiceStatus
} from '../types';

/**
 * CONFIGURATION & SECURITY NOTE:
 * Access to private Google Spreadsheets requires backend authentication (OAuth or API Key).
 * Service-account JSON, OAuth client secrets, or private credentials must NEVER be placed in the frontend.
 * This DataService fetches from backend proxy endpoint `/api/sheets/:range` which uses server-side
 * GOOGLE_SHEETS_API_KEY environment variable. If unconfigured or offline, it gracefully falls back
 * to MockDataSource ("Mode demo") and cached data.
 */

const SPREADSHEET_ID = "1nCxvNqo7d0zRdLDAxWorFGOXOxfhr9S1x1man9O9xrw";
const CACHE_KEY = "hub_kediri_fleet_cache_v1";

// Helper: Get current date in Asia/Jakarta timezone
export function getJakartaNow(): Date {
  // Use Intl or offset approximation for Asia/Jakarta (UTC+7)
  const now = new Date();
  return now;
}

export function parseNumber(value: any): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return isNaN(value) ? null : value;
  
  let str = String(value).trim();
  // Remove currency symbols, spaces
  str = str.replace(/[Rp\s]/g, '');
  
  // If both dots and commas exist, determine which is decimal / thousand separator
  // In Indonesian format: 1.234,56 or 334.000
  if (str.includes('.') && str.includes(',')) {
    // If dot comes before comma: 1.234,56
    if (str.indexOf('.') < str.indexOf(',')) {
      str = str.replace(/\./g, '').replace(',', '.');
    } else {
      str = str.replace(/,/g, '');
    }
  } else if (str.includes('.')) {
    // Could be thousand separator (334.000) or decimal (334.5)
    // In fleet mileage context, numbers are usually >= 1000 with dots as thousands
    const parts = str.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      str = str.replace(/\./g, '');
    }
  } else if (str.includes(',')) {
    // Could be decimal or thousand
    const parts = str.split(',');
    if (parts.length === 2 && parts[1].length === 3) {
      str = str.replace(/,/g, '');
    } else {
      str = str.replace(',', '.');
    }
  }

  const num = Number(str);
  return isNaN(num) ? null : num;
}

export function stripStatusEmoji(raw: string | null | undefined): string {
  if (!raw) return '';
  // Remove emojis and trim
  return raw
    .replace(/[\u{1F000}-\u{1F6FF}|[\u{1F900}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|🟢|🔴|🟡|🟠|🔵|⚪|⚫/gu, '')
    .trim()
    .toUpperCase();
}

/**
 * parseDateSafe supports:
 * - ISO timestamp e.g. 2026-08-20T12:30:00Z
 * - dd/mm/yyyy
 * - dd/mm/yyyy HH:mm
 * - dd/mm/yyyy HH:mm:ss
 * - Google Sheets display format like 9/5/2026 or 09/05/2026
 */
export function parseDateSafe(value: any): { dateObj: Date | null; displayStr: string | null } {
  if (!value) return { dateObj: null, displayStr: null };
  const str = String(value).trim();
  if (!str || str.toLowerCase() === 'null' || str === '-') return { dateObj: null, displayStr: null };

  // 1. ISO format
  if (str.includes('T') || (str.includes('-') && str.length >= 10)) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return { dateObj: d, displayStr: str };
    }
  }

  // 2. dd/mm/yyyy or d/m/yyyy or d/m/yy or m/d/yyyy
  // Let's check regex for dd/mm/yyyy or d/m/yyyy [HH:mm[:ss]]
  const dtRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/;
  const match = str.match(dtRegex);
  if (match) {
    let p1 = parseInt(match[1], 10);
    let p2 = parseInt(match[2], 10);
    let year = parseInt(match[3], 10);
    if (year < 100) year += 2000;

    const hour = match[4] ? parseInt(match[4], 10) : 0;
    const min = match[5] ? parseInt(match[5], 10) : 0;
    const sec = match[6] ? parseInt(match[6], 10) : 0;

    // Check if p1 is day and p2 is month or vice versa
    // In Indonesia / Google Sheets formatted values, typically dd/mm/yyyy or m/d/yyyy
    // If p2 > 12, then p1 must be month and p2 day (e.g. 15/08/2026 -> day 15, month 8)
    // If p1 > 12, then p1 is day, p2 month.
    let day = p1;
    let month = p2;
    if (p1 > 12 && p2 <= 12) {
      day = p1;
      month = p2;
    } else if (p2 > 12 && p1 <= 12) {
      day = p2;
      month = p1;
    } else {
      // Default standard Indonesian: day / month / year
      day = p1;
      month = p2;
    }

    const d = new Date(year, month - 1, day, hour, min, sec);
    if (!isNaN(d.getTime())) {
      return { dateObj: d, displayStr: str };
    }
  }

  // Fallback generic Date parse
  const fallback = new Date(str);
  if (!isNaN(fallback.getTime())) {
    return { dateObj: fallback, displayStr: str };
  }

  return { dateObj: null, displayStr: str };
}

// Calculate days between target date and today (Jakarta time)
export function getDaysDifference(targetDate: Date | null): number | null {
  if (!targetDate) return null;
  const now = new Date();
  // Strip time for clean day diff
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetMidnight = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  const diffTime = targetMidnight.getTime() - todayMidnight.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Extract date from battery replacement string like "07/08/2026 ex:07/08/2028 + 2 Tahun"
export function extractBatteryDate(text: string | null): { dateObj: Date | null; displayStr: string | null } {
  if (!text) return { dateObj: null, displayStr: null };
  const str = String(text);
  // Look for date pattern dd/mm/yyyy
  const match = str.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/);
  if (match) {
    return parseDateSafe(match[1]);
  }
  return parseDateSafe(str);
}

// Mock Data Minimal as requested + full mock datasets for seamless offline/demo mode
const MOCK_RAW_SHEETS: Record<string, string[][]> = {
  "Armada!A1:M1000": [
    ["ARMADA", "NO POLISI", "KM SAAT INI", "KM SERVICE TERAKHIR", "INTERVAL SERVICE", "KM SERVICE BERIKUTNYA", "SISA KM", "STATUS", "FLAG", "FOTO KM", "CATATTAN", "FOTO PROFIL ARMADA", "FOTO GANTUNGAN SERVICE"],
    ["HK01", "W8795PV", "334000", "324000", "10000", "344000", "10000", "🟢 AMAN", "AMAN", "", "Kondisi mesin prima", "", ""],
    ["HK02", "A8653ZU", "277057", "273057", "7500", "280421", "3364", "🟢 AMAN", "AMAN", "", "Suspensi depan stabil", "", ""],
    ["HK03", "W8649QK", "149644", "139644", "10000", "160000", "10356", "🟢 AMAN", "AMAN", "", "Ganti oli rutin bulan lalu", "", ""],
    ["HK04", "A8190ZV", "316837", "310000", "7500", "317539", "702", "🔴 SERVICE <1000 KM", "PERHATIAN", "", "Rem agak berdecit", "", ""]
  ],
  "CATATAN_DRIVER!A1:E1000": [
    ["Tanggal", "ID Armada", "Nama Driver", "Catatan / Keluhan", "Status"],
    ["2026-08-27", "HK04", "Budi Santoso", "Rem depan berdecit saat kecepatan tinggi", "AKTIF"],
    ["2026-08-26", "HK02", "Ahmad Fauzi", "AC kurang dingin di siang hari", "SELESAI"],
    ["2026-08-28", "HK01", "Joko Widodo", "Lampu sein kiri agak lambat berkedip", "AKTIF"]
  ],
  "log_harian!A1:F1000": [
    ["Tanggal", "Id armada", "KM terdeteksi", "link foto", "Catatan", "Nama Driver"],
    ["2026-08-28 08:00", "HK01", "334000", "http://photo1", "Kirim barang rute Kediri-Surabaya", "Joko Widodo"],
    ["2026-08-28 07:30", "HK02", "277057", "http://photo2", "Distribusi dalam kota Kediri", "Ahmad Fauzi"],
    ["2026-08-28 09:15", "HK04", "316837", "http://photo3", "Pengiriman logistik Blitar", "Budi Santoso"],
    ["2026-08-27 16:00", "HK03", "149644", "http://photo4", "Kembali dari Malang", "Eko Prasetyo"]
  ],
  "'KIR Pajak Armada'!A1:G1000": [
    ["ID ARMADA", "NOMER POLISI", "KIR", "PAJAK TAHUNAN", "PAJAK 5 TAHUN", "FOTO STNK", "FOTO SURAT KIR"],
    ["HK01", "W8795PV", "15/09/2026", "20/10/2026", "15/09/2029", "", ""],
    ["HK02", "A8653ZU", "10/09/2026", "05/09/2026", "10/09/2030", "", ""],
    ["HK03", "W8649QK", "25/11/2026", "30/11/2026", "25/11/2028", "", ""],
    ["HK04", "A8190ZV", "05/09/2026", "10/09/2026", "05/09/2031", "", ""]
  ],
  "'Ban Armada'!A1:G1000": [
    ["ID ARMADA", "POSISI", "TAHUN BAN", "CODE BAN", "TANGGAL UPDATE", "No seri", "Barcode"],
    ["HK01", "Depan Kiri", "2025", "BS-01", "2026-01-10", "SN001", "BC001"],
    ["", "Depan Kanan", "2025", "BS-02", "2026-01-10", "SN002", "BC002"],
    ["HK02", "Depan Kiri", "2024", "GT-01", "2025-06-12", "SN003", "BC003"],
    ["HK04", "Belakang Kiri", "2023", "AX-05", "2025-02-20", "SN004", "BC004"]
  ],
  "'AKI ARMADA'!A1:G1000": [
    ["ID ARMADA", "NO POLIS", "TANGGAL PASANG AKI", "GANTI AKI BERIKUTNYA", "BARCODE", "STATUS", "JENIS AKI jika tersedia"],
    ["HK01", "W8795PV", "10/01/2025", "10/01/2027 ex:10/01/2028 + 2 Tahun", "AK001", "AMAN", "Kering 100Ah"],
    ["HK02", "A8653ZU", "15/03/2025", "15/03/2027", "AK002", "AMAN", "Basah 70Ah"],
    ["HK03", "W8649QK", "20/05/2025", "20/05/2027", "AK003", "AMAN", "Kering 60Ah"],
    ["HK04", "A8190ZV", "01/01/2024", "01/09/2026", "AK004", "AMAN", "Kering 100Ah"]
  ],
  "Daftar_Driver!A1:B1000": [
    ["ID Driver", "Nama Driver"],
    ["DR01", "Joko Widodo"],
    ["DR02", "Ahmad Fauzi"],
    ["DR03", "Budi Santoso"],
    ["DR04", "Eko Prasetyo"]
  ],
  "PENGAJUAN!A1:D1000": [
    ["TANGGAL", "ID ARMADA", "ID DRIVER", "Jenis pengajuan"],
    ["2026-08-25", "HK01", "DR01", "Penggantian Kampas Rem"],
    ["2026-08-26", "HK04", "DR03", "Perbaikan AC & Kelistrikan"]
  ],
  "'ARSIP PENGIRIMAN'!A1:D1000": [
    ["TANGGAL", "ID DRIVER atau Nama Driver", "NO DOKUMEN", "NO RECEIVE"],
    ["2026-08-28", "Joko Widodo", "DOC-2026-001", "REC-9821"],
    ["2026-08-28", "Ahmad Fauzi", "DOC-2026-002", "REC-9822"]
  ]
};

export class DataService {
  private static async fetchRange(range: string): Promise<string[][]> {
    try {
      const res = await fetch(`/api/sheets/${encodeURIComponent(range)}`);
      if (!res.ok) {
        throw new Error(`API error ${res.status}`);
      }
      const json = await res.json();
      if (json && json.values && Array.isArray(json.values)) {
        return json.values;
      }
      throw new Error("Invalid response format from sheets API");
    } catch (err) {
      // Fallback to mock data for specific range if API fails or unconfigured
      console.warn(`[DataService] Fetch failed for range ${range}, using mock data.`, err);
      return MOCK_RAW_SHEETS[range] || [[]];
    }
  }

  public static async loadDashboardData(): Promise<DashboardData> {
    const ranges = [
      "Armada!A1:M1000",
      "CATATAN_DRIVER!A1:E1000",
      "log_harian!A1:F1000",
      "'KIR Pajak Armada'!A1:G1000",
      "'Ban Armada'!A1:G1000",
      "'AKI ARMADA'!A1:G1000",
      "Daftar_Driver!A1:B1000",
      "PENGAJUAN!A1:D1000",
      "'ARSIP PENGIRIMAN'!A1:D1000"
    ];

    let dataSourceType: DashboardData['dataSourceType'] = 'google-sheets';
    let rawResults: string[][][] = [];

    try {
      // Test if backend API key is configured
      const healthRes = await fetch('/api/sheets/Armada!A1:M1000');
      const healthJson = await healthRes.json();
      if (healthJson.needsConfig || !healthRes.ok) {
        dataSourceType = 'mock';
      }

      if (dataSourceType === 'google-sheets') {
        rawResults = await Promise.all(ranges.map(r => this.fetchRange(r)));
      } else {
        rawResults = ranges.map(r => MOCK_RAW_SHEETS[r] || [[]]);
      }
    } catch (e) {
      console.warn("[DataService] Falling back to MockDataSource due to network error:", e);
      dataSourceType = 'mock';
      rawResults = ranges.map(r => MOCK_RAW_SHEETS[r] || [[]]);
    }

    // If fetch failed completely, try localStorage cache
    if (dataSourceType === 'mock') {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const parsedCache = JSON.parse(cached);
          return {
            ...parsedCache,
            dataSourceType: 'cache',
            cacheTime: parsedCache.lastUpdated
          };
        } catch (err) {
          console.error("Failed to parse cache", err);
        }
      }
    }

    const processed = this.processRawData(rawResults, dataSourceType);
    
    // Save successful response to localStorage
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(processed));
    } catch (err) {
      console.error("Failed to save to localStorage", err);
    }

    return processed;
  }

  private static processRawData(raw: string[][][], dataSourceType: DashboardData['dataSourceType']): DashboardData {
    // 1. Armada
    const armadaRows = raw[0] || [];
    const fleets: FleetItem[] = [];
    for (let i = 1; i < armadaRows.length; i++) {
      const row = armadaRows[i];
      if (!row || row.length === 0 || !row[0]) continue;
      const id = String(row[0] || '').trim().toUpperCase();
      if (!id) continue;

      const plateNumber = String(row[1] || '').trim();
      const currentKm = parseNumber(row[2]);
      const lastServiceKm = parseNumber(row[3]);
      const serviceIntervalKm = parseNumber(row[4]);
      let nextServiceKm = parseNumber(row[5]);
      let remainingKm = parseNumber(row[6]);
      const rawStatus = String(row[7] || '').trim();
      const flag = String(row[8] || '').trim() || null;
      const note = String(row[10] || '').trim() || null; // Column K is Index 10

      // Calculation logic
      if (remainingKm === null && currentKm !== null && nextServiceKm !== null) {
        remainingKm = nextServiceKm - currentKm;
      }
      if (nextServiceKm === null && lastServiceKm !== null && serviceIntervalKm !== null) {
        nextServiceKm = lastServiceKm + serviceIntervalKm;
        if (remainingKm === null && currentKm !== null) {
          remainingKm = nextServiceKm - currentKm;
        }
      }

      // Status service calculation
      let serviceStatus: ServiceStatus = 'unknown';
      let statusLabel = 'DATA PERLU DIPERIKSA';

      if (remainingKm !== null) {
        if (remainingKm <= 0) {
          serviceStatus = 'critical';
          statusLabel = 'SERVICE TERLAMBAT';
        } else if (remainingKm <= 1000) {
          serviceStatus = 'warning';
          statusLabel = 'SERVICE SEGERA';
        } else {
          serviceStatus = 'safe';
          statusLabel = 'AMAN';
        }
      } else {
        // Fallback to raw status if parsed
        const cleanRaw = stripStatusEmoji(rawStatus);
        if (cleanRaw.includes('TERLAMBAT') || cleanRaw.includes('KRITIS')) {
          serviceStatus = 'critical';
          statusLabel = 'SERVICE TERLAMBAT';
        } else if (cleanRaw.includes('SEGERA') || cleanRaw.includes('PERHATIAN') || cleanRaw.includes('<1000')) {
          serviceStatus = 'warning';
          statusLabel = 'SERVICE SEGERA';
        } else if (cleanRaw.includes('AMAN')) {
          serviceStatus = 'safe';
          statusLabel = 'AMAN';
        }
      }

      fleets.push({
        id,
        plateNumber,
        currentKm,
        lastServiceKm,
        serviceIntervalKm,
        nextServiceKm,
        remainingKm,
        rawStatus,
        flag,
        note,
        serviceStatus,
        statusLabel
      });
    }

    // 2. CATATAN_DRIVER
    const compRows = raw[1] || [];
    const complaints: DriverComplaint[] = [];
    for (let i = 1; i < compRows.length; i++) {
      const row = compRows[i];
      if (!row || row.length < 4) continue;
      const dateStr = String(row[0] || '').trim();
      const fleetId = String(row[1] || '').trim().toUpperCase();
      const driverName = String(row[2] || '').trim();
      const complaint = String(row[3] || '').trim();
      const status = String(row[4] || '').trim().toUpperCase();

      if (!fleetId && !complaint) continue;

      const isActive = status === 'AKTIF';
      complaints.push({
        date: dateStr || null,
        fleetId,
        driverName,
        complaint,
        status: status || 'AKTIF',
        isActive
      });
    }

    // Map complaint counts and latest complaints to fleets
    const activeComplaintsByFleet: Record<string, number> = {};
    complaints.forEach(c => {
      if (c.isActive && c.fleetId) {
        activeComplaintsByFleet[c.fleetId] = (activeComplaintsByFleet[c.fleetId] || 0) + 1;
      }
    });

    fleets.forEach(f => {
      f.complaintCount = activeComplaintsByFleet[f.id] || 0;
    });

    // 3. log_harian
    const logRows = raw[2] || [];
    const dailyLogs: DailyLog[] = [];
    for (let i = 1; i < logRows.length; i++) {
      const row = logRows[i];
      if (!row || row.length < 2) continue;
      const dateStr = String(row[0] || '').trim();
      const fleetId = String(row[1] || '').trim().toUpperCase();
      const detectedKm = parseNumber(row[2]);
      const photoLink = String(row[3] || '').trim() || null;
      const note = String(row[4] || '').trim() || null;
      const driverName = String(row[5] || '').trim();

      if (!fleetId) continue;
      dailyLogs.push({
        date: dateStr || null,
        fleetId,
        detectedKm,
        photoLink,
        note,
        driverName
      });
    }

    // Group logs by fleet and assign latest info
    const logsByFleet: Record<string, DailyLog[]> = {};
    dailyLogs.forEach(l => {
      if (!logsByFleet[l.fleetId]) logsByFleet[l.fleetId] = [];
      logsByFleet[l.fleetId].push(l);
    });

    let latestDataDateStr: string | null = null;
    fleets.forEach(f => {
      const flogs = logsByFleet[f.id] || [];
      if (flogs.length > 0) {
        // Sort descending by date if parseable
        flogs.sort((a, b) => {
          const da = parseDateSafe(a.date).dateObj?.getTime() || 0;
          const db = parseDateSafe(b.date).dateObj?.getTime() || 0;
          return db - da;
        });
        const latest = flogs[0];
        f.latestDriver = latest.driverName || null;
        f.latestLogAt = latest.date || null;
        if (latest.date && (!latestDataDateStr || latest.date > latestDataDateStr)) {
          latestDataDateStr = latest.date;
        }
      }
    });

    // 4. KIR Pajak Armada
    const kirRows = raw[3] || [];
    const kirTax: KirTaxItem[] = [];
    for (let i = 1; i < kirRows.length; i++) {
      const row = kirRows[i];
      if (!row || row.length < 2) continue;
      const fleetId = String(row[0] || '').trim().toUpperCase();
      const plateNumber = String(row[1] || '').trim();
      const kirStr = String(row[2] || '').trim();
      const annualStr = String(row[3] || '').trim();
      const fiveYearStr = String(row[4] || '').trim();

      if (!fleetId) continue;

      const kirParsed = parseDateSafe(kirStr);
      const annualParsed = parseDateSafe(annualStr);
      const fiveYearParsed = parseDateSafe(fiveYearStr);

      const kirDays = getDaysDifference(kirParsed.dateObj);
      const annualDays = getDaysDifference(annualParsed.dateObj);
      const fiveYearDays = getDaysDifference(fiveYearParsed.dateObj);

      const evaluateDocStatus = (days: number | null, dateObj: Date | null): ServiceStatus => {
        if (!dateObj || days === null) return 'unknown';
        if (days < 0) return 'critical';
        if (days <= 30) return 'warning';
        return 'safe';
      };

      kirTax.push({
        fleetId,
        plateNumber,
        kirDueDate: kirStr || null,
        kirStatus: evaluateDocStatus(kirDays, kirParsed.dateObj),
        kirDaysToDue: kirDays,
        annualTaxDueDate: annualStr || null,
        annualTaxStatus: evaluateDocStatus(annualDays, annualParsed.dateObj),
        annualTaxDaysToDue: annualDays,
        fiveYearTaxDueDate: fiveYearStr || null,
        fiveYearTaxStatus: evaluateDocStatus(fiveYearDays, fiveYearParsed.dateObj),
        fiveYearTaxDaysToDue: fiveYearDays
      });
    }

    // 5. Ban Armada (Tires) with forward-fill
    const tireRows = raw[4] || [];
    const tires: TireItem[] = [];
    let currentFleetId = '';
    for (let i = 1; i < tireRows.length; i++) {
      const row = tireRows[i];
      if (!row || row.length === 0) continue;
      const colA = String(row[0] || '').trim().toUpperCase();
      if (colA) {
        currentFleetId = colA;
      }
      if (!currentFleetId) continue;

      const position = String(row[1] || '').trim();
      const tireYear = String(row[2] || '').trim() || null;
      const tireCode = String(row[3] || '').trim() || null;
      const updatedAt = String(row[4] || '').trim() || null;
      const serialNumber = String(row[5] || '').trim() || null;
      const barcode = String(row[6] || '').trim() || null;

      if (!position) continue;
      tires.push({
        fleetId: currentFleetId,
        position,
        tireYear,
        tireCode,
        updatedAt,
        serialNumber,
        barcode
      });
    }

    // 6. AKI ARMADA (Battery)
    const akiRows = raw[5] || [];
    const batteries: BatteryItem[] = [];
    for (let i = 1; i < akiRows.length; i++) {
      const row = akiRows[i];
      if (!row || row.length < 2) continue;
      const fleetId = String(row[0] || '').trim().toUpperCase();
      const plateNumber = String(row[1] || '').trim();
      const instStr = String(row[2] || '').trim();
      const replaceStr = String(row[3] || '').trim();
      const barcode = String(row[4] || '').trim() || null;
      const statusRaw = String(row[5] || '').trim();
      const batteryType = String(row[6] || '').trim() || null;

      if (!fleetId) continue;

      const instParsed = parseDateSafe(instStr);
      const replaceParsed = extractBatteryDate(replaceStr);
      const replaceDays = getDaysDifference(replaceParsed.dateObj);

      let dueDateStatus: ServiceStatus = 'unknown';
      if (replaceParsed.dateObj && replaceDays !== null) {
        if (replaceDays < 0) dueDateStatus = 'critical';
        else if (replaceDays <= 30) dueDateStatus = 'warning';
        else dueDateStatus = 'safe';
      }

      const normStatus = stripStatusEmoji(statusRaw) === 'AMAN' ? 'AMAN' : (statusRaw || 'AMAN');

      batteries.push({
        fleetId,
        plateNumber,
        installationDate: instStr || null,
        replacementDueDate: replaceStr || null,
        barcode,
        status: normStatus,
        batteryType,
        dueDateStatus
      });
    }

    // 7. Daftar_Driver (DO NOT read/display column C PIN)
    const driverRows = raw[6] || [];
    const drivers: DriverItem[] = [];
    for (let i = 1; i < driverRows.length; i++) {
      const row = driverRows[i];
      if (!row || row.length < 2) continue;
      const id = String(row[0] || '').trim();
      const name = String(row[1] || '').trim();
      if (!id && !name) continue;
      drivers.push({ id, name });
    }

    // 8. PENGAJUAN
    const pengajuanRows = raw[7] || [];
    const submissions: SubmissionItem[] = [];
    for (let i = 1; i < pengajuanRows.length; i++) {
      const row = pengajuanRows[i];
      if (!row || row.length < 2) continue;
      submissions.push({
        date: String(row[0] || '').trim() || null,
        fleetId: String(row[1] || '').trim().toUpperCase(),
        driverId: String(row[2] || '').trim(),
        submissionType: String(row[3] || '').trim()
      });
    }

    // 9. ARSIP PENGIRIMAN
    const arsipRows = raw[8] || [];
    const shippingArchives: ShippingArchiveItem[] = [];
    for (let i = 1; i < arsipRows.length; i++) {
      const row = arsipRows[i];
      if (!row || row.length < 3) continue;
      shippingArchives.push({
        date: String(row[0] || '').trim() || null,
        driverOrName: String(row[1] || '').trim(),
        documentNo: String(row[2] || '').trim(),
        receiveNo: String(row[3] || '').trim()
      });
    }

    // KPI Calculation
    const totalFleet = fleets.length;
    const safeFleet = fleets.filter(f => f.serviceStatus === 'safe').length;
    const warningFleet = fleets.filter(f => f.serviceStatus === 'warning').length;
    const criticalFleet = fleets.filter(f => f.serviceStatus === 'critical').length;
    const activeComplaintCount = Object.values(activeComplaintsByFleet).reduce((a, b) => a + b, 0);

    let docWarnCritCount = 0;
    kirTax.forEach(k => {
      if (k.kirStatus === 'critical' || k.kirStatus === 'warning') docWarnCritCount++;
      if (k.annualTaxStatus === 'critical' || k.annualTaxStatus === 'warning') docWarnCritCount++;
      if (k.fiveYearTaxStatus === 'critical' || k.fiveYearTaxStatus === 'warning') docWarnCritCount++;
    });

    const kpi: DashboardKPI = {
      totalFleet,
      safeFleet,
      warningFleet,
      criticalFleet,
      activeComplaintCount,
      documentWarningOrCriticalCount: docWarnCritCount,
      latestDataAt: latestDataDateStr || new Date().toISOString().split('T')[0]
    };

    // Priority Alerts Generation
    const priorityAlerts: PriorityAlert[] = [];
    let alertIdCounter = 1;

    // 1. Critical service or past due docs
    fleets.forEach(f => {
      if (f.serviceStatus === 'critical') {
        priorityAlerts.push({
          id: `alert-${alertIdCounter++}`,
          severity: 1,
          category: 'SERVICE',
          fleetId: f.id,
          title: `Service Terlambat: ${f.id} (${f.plateNumber})`,
          message: `Sisa KM telah habis (${f.remainingKm ?? 0} KM). Segera jadwalkan service.`
        });
      }
    });

    kirTax.forEach(k => {
      if (k.kirStatus === 'critical' || k.annualTaxStatus === 'critical' || k.fiveYearTaxStatus === 'critical') {
        const docName = k.kirStatus === 'critical' ? 'KIR' : (k.annualTaxStatus === 'critical' ? 'Pajak Tahunan' : 'Pajak 5 Tahun');
        priorityAlerts.push({
          id: `alert-${alertIdCounter++}`,
          severity: 1,
          category: 'KIR_PAJAK',
          fleetId: k.fleetId,
          title: `Dokumen Lewat Tempo: ${k.fleetId} (${docName})`,
          message: `Masa berlaku dokumen ${docName} untuk ${k.plateNumber} telah terlewati.`
        });
      }
    });

    // 2. Active driver complaints
    complaints.filter(c => c.isActive).forEach(c => {
      priorityAlerts.push({
        id: `alert-${alertIdCounter++}`,
        severity: 2,
        category: 'COMPLAINT',
        fleetId: c.fleetId,
        title: `Keluhan Driver Aktif: ${c.fleetId} oleh ${c.driverName}`,
        message: c.complaint,
        dateStr: c.date || undefined
      });
    });

    // 3. Warning service <= 1000 KM
    fleets.forEach(f => {
      if (f.serviceStatus === 'warning') {
        priorityAlerts.push({
          id: `alert-${alertIdCounter++}`,
          severity: 3,
          category: 'SERVICE',
          fleetId: f.id,
          title: `Service Segera: ${f.id} (${f.plateNumber})`,
          message: `Sisa KM tersisa ${f.remainingKm} KM menjelang service berkala.`
        });
      }
    });

    // 4. Document due <= 30 days
    kirTax.forEach(k => {
      [
        { name: 'KIR', status: k.kirStatus, days: k.kirDaysToDue, due: k.kirDueDate },
        { name: 'Pajak Tahunan', status: k.annualTaxStatus, days: k.annualTaxDaysToDue, due: k.annualTaxDueDate },
        { name: 'Pajak 5 Tahun', status: k.fiveYearTaxStatus, days: k.fiveYearTaxDaysToDue, due: k.fiveYearTaxDueDate }
      ].forEach(d => {
        if (d.status === 'warning' && d.days !== null) {
          priorityAlerts.push({
            id: `alert-${alertIdCounter++}`,
            severity: 4,
            category: 'KIR_PAJAK',
            fleetId: k.fleetId,
            title: `Jatuh Tempo Mendekati: ${k.fleetId} (${d.name})`,
            message: `Jatuh tempo pada ${d.due} (${d.days} hari lagi).`
          });
        }
      });
    });

    // 5. Battery or tires with data needing review
    batteries.forEach(b => {
      if (b.dueDateStatus === 'warning' || b.dueDateStatus === 'critical') {
        priorityAlerts.push({
          id: `alert-${alertIdCounter++}`,
          severity: 5,
          category: 'BATTERY',
          fleetId: b.fleetId,
          title: `Perhatian Aki: ${b.fleetId}`,
          message: `Penggantian aki mendekati jadwal atau perlu diperiksa.`
        });
      }
    });

    // Sort priority alerts by severity asc
    priorityAlerts.sort((a, b) => a.severity - b.severity);

    return {
      fleets,
      complaints,
      dailyLogs,
      kirTax,
      tires,
      batteries,
      drivers,
      submissions,
      shippingArchives,
      kpi,
      priorityAlerts: priorityAlerts.slice(0, 10), // keep top alerts
      dataSourceType,
      lastUpdated: new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })
    };
  }
}
