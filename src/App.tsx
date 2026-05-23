import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Database,
  Sliders,
  Scale,
  MapPin,
  TrendingUp,
  FileText,
  History,
  Download,
  Printer,
  Moon,
  Sun,
  Menu,
  X,
  Bell,
  Search,
  Check,
  ChevronRight,
  Info,
  AlertTriangle,
  FileSpreadsheet,
  Plus,
  Trash2,
  Edit,
  Save,
  RotateCcw,
  Sparkles,
  Map,
  MapIcon,
  ChevronDown
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Cell
} from 'recharts';
import { Criteria, Alternative, HistoricRecord, ToastMessage } from './types';

// Predefined Criteria
const INITIAL_CRITERIA: Criteria[] = [
  { id: 'C1', name: 'Kepadatan Penduduk', type: 'benefit', initialWeight: 18.2, currentWeight: 18.2, description: 'Tingkat kepadatan penduduk di sekitar lokasi untuk memaksimalkan potensi nasabah aktif.' },
  { id: 'C2', name: 'Aksesibilitas Jalan', type: 'benefit', initialWeight: 20.8, currentWeight: 20.8, description: 'Kemudahan aksesibilitas jalan bagi truk pengumpul atau motor roda 3 pengangkut sampah.' },
  { id: 'C3', name: 'Jarak Pemukiman', type: 'cost', initialWeight: 20.4, currentWeight: 20.4, description: 'Paparan resiko polusi bau dan lingkungan terhadap pemukiman padat warga (semakin dekat = beban cost tinggi).' },
  { id: 'C4', name: 'Ketersediaan Lahan', type: 'benefit', initialWeight: 20.1, currentWeight: 20.1, description: 'Luas & legalitas lahan kosong/desa yang sah untuk fasilitas pengolahan sampah.' },
  { id: 'C5', name: 'Volume Sampah', type: 'benefit', initialWeight: 20.4, currentWeight: 20.4, description: 'Estimasi rata-rata timbunan sampah harian yang dihasilkan oleh sektor di sekitar lokasi.' },
];

// Predefined Alternatives
const INITIAL_ALTERNATIVES: Alternative[] = [
  {
    id: 'A1',
    name: 'Balai RW Purwosari',
    scores: { C1: 5, C2: 3, C3: 5, C4: 3, C5: 4 },
    description: 'Lokasi berada di lahan fasilitas umum Balai RW. Memiliki kepadatan warga tinggi namun lebar jalan aspal agak sempit untuk truk.',
    latitude: 38,
    longitude: 32,
    imageUrl: 'from-emerald-500/20 to-teal-500/10'
  },
  {
    id: 'A2',
    name: 'Balai Desa Purwosari',
    scores: { C1: 5, C2: 5, C3: 5, C4: 2, C5: 5 },
    description: 'Pusat administratif desa. Memiliki aksesibilitas jalan aspal utama berkapasitas besar, namun luas sisa lahan cenderung terbatas.',
    latitude: 48,
    longitude: 45,
    imageUrl: 'from-cyan-500/20 to-blue-500/10'
  },
  {
    id: 'A3',
    name: 'Dekat Lapangan Jl Gn Slamet V',
    scores: { C1: 4, C2: 3, C3: 3, C4: 4, C5: 3 },
    description: 'Lokasi lapang berupa tanah kas desa bersebelahan dengan fasilitas olahraga. Memiliki ketersediaan lahan yang luas serta memadai.',
    latitude: 32,
    longitude: 65,
    imageUrl: 'from-purple-500/20 to-indigo-500/10'
  },
  {
    id: 'A4',
    name: 'Taman Air Mancur Adipura',
    scores: { C1: 4, C2: 4, C3: 4, C4: 3, C5: 3 },
    description: 'Kawasan terbuka hijau pembatas administrasi wilayah dengan jalan utama teraspal sempurna, namun berdekatan dengan area publik.',
    latitude: 62,
    longitude: 55,
    imageUrl: 'from-amber-500/20 to-orange-500/10'
  },
  {
    id: 'A5',
    name: 'Jl Djojo Soekarto',
    scores: { C1: 3, C2: 2, C3: 1, C4: 2, C5: 1 },
    description: 'Kawasan tepian administrasi desa dengan kepadatan penduduk yang relatif rendah, dan kondisi jalan perkerasan tanah sederhana.',
    latitude: 72,
    longitude: 25,
    imageUrl: 'from-rose-500/20 to-pink-500/10'
  }
];

// Predefined Scaling Data
const SCALING_RULES = [
  { id: 'C1', rules: [
    { value: 1, label: 'Sangat Rendah', desc: 'Kepadatan penduduk < 100 jiwa/km²' },
    { value: 2, label: 'Rendah', desc: 'Kepadatan penduduk 100 - 249 jiwa/km²' },
    { value: 3, label: 'Sedang', desc: 'Kepadatan penduduk 250 - 499 jiwa/km²' },
    { value: 4, label: 'Tinggi', desc: 'Kepadatan penduduk 500 - 799 jiwa/km²' },
    { value: 5, label: 'Sangat Tinggi', desc: 'Kepadatan penduduk > 800 jiwa/km²' },
  ]},
  { id: 'C2', rules: [
    { value: 1, label: 'Sangat Sulit', desc: 'Lebar jalan < 2m, tekstur berlubang/tanah' },
    { value: 2, label: 'Sulit', desc: 'Lebar jalan 2 - 3m, berupa paving tidak rata' },
    { value: 3, label: 'Cukup Mudah', desc: 'Lebar jalan 3 - 4m, aspal berlubang ringan' },
    { value: 4, label: 'Mudah', desc: 'Lebar jalan 4 - 6m, aspal mulus / paving prima' },
    { value: 5, label: 'Sangat Mudah', desc: 'Lebar jalan > 6m, jalan utama beton / aspal raya' },
  ]},
  { id: 'C3', rules: [
    { value: 1, label: 'Sangat Dekat', desc: 'Jarak padat pemukiman < 50m (Paparan bau ekstrim)' },
    { value: 2, label: 'Dekat', desc: 'Jarak padat pemukiman 50 - 100m' },
    { value: 3, label: 'Sedang', desc: 'Jarak padat pemukiman 101 - 250m' },
    { value: 4, label: 'Jauh', desc: 'Jarak padat pemukiman 251 - 500m' },
    { value: 5, label: 'Sangat Jauh', desc: 'Jarak padat pemukiman > 500m (Sangat aman dari polusi bau)' },
  ]},
  { id: 'C4', rules: [
    { value: 1, label: 'Sangat Sempit', desc: 'Fasilitas lahan desa kosong < 50 m²' },
    { value: 2, label: 'Sempit', desc: 'Fasilitas lahan desa kosong 50 - 149 m²' },
    { value: 3, label: 'Sedang', desc: 'Fasilitas lahan desa kosong 150 - 299 m²' },
    { value: 4, label: 'Luas', desc: 'Fasilitas lahan desa kosong 300 - 500 m²' },
    { value: 5, label: 'Sangat Luas', desc: 'Fasilitas lahan desa kosong > 500 m²' },
  ]},
  { id: 'C5', rules: [
    { value: 1, label: 'Sangat Sedikit', desc: 'Potensi timbulan sampah < 50 kg/hari' },
    { value: 2, label: 'Sedikit', desc: 'Potensi timbulan sampah 50 - 149 kg/hari' },
    { value: 3, label: 'Cukup', desc: 'Potensi timbulan sampah 150 - 299 kg/hari' },
    { value: 4, label: 'Banyak', desc: 'Potensi timbulan sampah 300 - 500 kg/hari' },
    { value: 5, label: 'Sangat Banyak', desc: 'Potensi timbulan sampah > 500 kg/hari' },
  ]},
];

// Predefined simulation history
const INITIAL_HISTORY: HistoricRecord[] = [
  { id: 'H1', month: 'Mei 2026', scenario: 'Bobot Default Utama', bestLoc: 'A2 - Balai Desa Purwosari', icon: 'default', scores: { A1: 0.51, A2: 0.59, A3: 0.57, A4: 0.48, A5: 0.20 } },
  { id: 'H2', month: 'April 2026', scenario: 'Ketersediaan Lahan Dominan', bestLoc: 'A3 - Dekat Lapangan Gn Slamet', icon: 'lahan', scores: { A1: 0.45, A2: 0.41, A3: 0.72, A4: 0.55, A5: 0.23 } },
  { id: 'H3', month: 'Maret 2026', scenario: 'Aksesibilitas Jalan Dominan', bestLoc: 'A2 - Balai Desa Purwosari', icon: 'jalan', scores: { A1: 0.49, A2: 0.68, A3: 0.51, A4: 0.53, A5: 0.18 } },
];

export default function App() {
  // Theme & Layout state
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // App core data state
  const [criteria, setCriteria] = useState<Criteria[]>(INITIAL_CRITERIA);
  const [alternatives, setAlternatives] = useState<Alternative[]>(INITIAL_ALTERNATIVES);
  const [historyList, setHistoryList] = useState<HistoricRecord[]>(INITIAL_HISTORY);
  const [scaleRulesList, setScaleRulesList] = useState(SCALING_RULES);

  // Search State
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Toast State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals & View details state
  const [selectedAltDetail, setSelectedAltDetail] = useState<Alternative | null>(null);
  const [editingAlternative, setEditingAlternative] = useState<Alternative | null>(null);
  const [calculationStep, setCalculationStep] = useState<number>(0);

  // Trigger custom toast notification
  const addToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // SMART calculation engine (computed instantly on changes)
  const smartAnalysis = useMemo(() => {
    // Sum of criteria weights
    const totalRawWeight = criteria.reduce((sum, c) => sum + c.currentWeight, 0);

    // 1. Weight normalization
    const normalizedWeights: Record<string, number> = {};
    criteria.forEach((c) => {
      normalizedWeights[c.id] = totalRawWeight > 0 ? c.currentWeight / totalRawWeight : 0;
    });

    // 2. Discover Min and Max bounds from the alternate coordinates
    const bounds: Record<string, { min: number; max: number }> = {};
    criteria.forEach((c) => {
      const vals = alternatives.map((alt) => alt.scores[c.id] ?? 3);
      // In theory, range is standard scale 1 to 5, but we align with user min/max dynamically
      bounds[c.id] = {
        min: vals.length > 0 ? Math.min(...vals) : 1,
        max: vals.length > 0 ? Math.max(...vals) : 5,
      };
    });

    // 3. Compute utility value & weighted sum
    const alternativeResults = alternatives.map((alt) => {
      const utilities: Record<string, number> = {};
      const weightedScores: Record<string, number> = {};
      let finalScore = 0;

      criteria.forEach((c) => {
        const val = alt.scores[c.id] ?? 3;
        const { min, max } = bounds[c.id];
        const range = max - min;
        
        let utility = 0;
        if (range > 0) {
          if (c.type === 'benefit') {
            utility = (val - min) / range;
          } else {
            utility = (max - val) / range;
          }
        } else {
          utility = 1.0; // fallback if all alternatives are uniform
        }

        utilities[c.id] = utility;
        const normWeight = normalizedWeights[c.id] ?? 0;
        const weighted = utility * normWeight;
        weightedScores[c.id] = weighted;
        finalScore += weighted;
      });

      return {
        ...alt,
        utilities,
        weightedScores,
        finalScore,
      };
    });

    // Sort descending by score
    const sortedRankings = [...alternativeResults].sort((a, b) => b.finalScore - a.finalScore);

    return {
      totalRawWeight,
      normalizedWeights,
      bounds,
      results: alternativeResults,
      rankedResults: sortedRankings,
    };
  }, [criteria, alternatives]);

  // Handle Preset Scenarios
  const applyPreset = (presetName: string) => {
    let updated: Criteria[] = [];
    switch (presetName) {
      case 'default':
        updated = criteria.map((c) => {
          const init = INITIAL_CRITERIA.find((x) => x.id === c.id);
          return { ...c, currentWeight: init ? init.initialWeight : c.initialWeight };
        });
        addToast("Skenario Berhasil Diterapkan: Bobot Default Utama", "success");
        break;
      case 'akses':
        updated = criteria.map((c) => ({
          ...c,
          currentWeight: c.id === 'C2' ? 50.0 : 12.5,
        }));
        addToast("Skenario Berhasil Diterapkan: Aksesibilitas Jalan Dominan (50%)", "success");
        break;
      case 'lahan':
        updated = criteria.map((c) => ({
          ...c,
          currentWeight: c.id === 'C4' ? 50.0 : 12.5,
        }));
        addToast("Skenario Berhasil Diterapkan: Ketersediaan Lahan Dominan (50%)", "success");
        break;
      case 'volume':
        updated = criteria.map((c) => ({
          ...c,
          currentWeight: c.id === 'C5' ? 50.0 : 12.5,
        }));
        addToast("Skenario Berhasil Diterapkan: Volume Sampah Dominan (50%)", "success");
        break;
      case 'reset':
        updated = criteria.map((c) => ({ ...c, currentWeight: 20.0 }));
        addToast("Skenario Berhasil Diterapkan: Bobot Rata / Sama Rata (20%)", "info");
        break;
      default:
        return;
    }
    setCriteria(updated);
  };

  // Sensitivity analysis dynamic calculator
  const sensitivityAnalysis = useMemo(() => {
    // Calculate 3 sensitive scenarios:
    // scenarioA: Akses Jalan (C2) +10%
    // scenarioB: Ketersediaan Lahan (C4) +20%
    // scenarioC: Volume Sampah (C5) +15%
    
    const calculateWithAlteredWeight = (targetId: string, deltaPercent: number) => {
      const alteredCriteria = criteria.map(c => {
        if (c.id === targetId) {
          return { ...c, currentWeight: c.currentWeight + deltaPercent };
        }
        return { ...c };
      });
      // run smart
      const totalRaw = alteredCriteria.reduce((sum, c) => sum + c.currentWeight, 0);
      const normW: Record<string, number> = {};
      alteredCriteria.forEach(c => {
        normW[c.id] = totalRaw > 0 ? c.currentWeight / totalRaw : 0;
      });

      const items = alternatives.map(alt => {
        let score = 0;
        criteria.forEach(c => {
          const val = alt.scores[c.id] ?? 3;
          // use previous min/max of smartAnalysis to keep consistent
          const bounds = smartAnalysis.bounds[c.id];
          const range = bounds.max - bounds.min;
          let utility = 0;
          if (range > 0) {
            if (c.type === 'benefit') {
              utility = (val - bounds.min) / range;
            } else {
              utility = (bounds.max - val) / range;
            }
          } else {
            utility = 1.0;
          }
          score += utility * (normW[c.id] ?? 0);
        });
        return { id: alt.id, name: alt.name, score };
      });
      return items.sort((a, b) => b.score - a.score);
    };

    const sc1 = calculateWithAlteredWeight('C2', 10);
    const sc2 = calculateWithAlteredWeight('C4', 20);
    const sc3 = calculateWithAlteredWeight('C5', 15);

    return {
      sc1, // Akses +10%
      sc2, // Lahan +20%
      sc3  // Volume +15%
    };
  }, [criteria, alternatives, smartAnalysis.bounds]);

  // Auto normalise indicator flags
  const isWeightSumNear100 = Math.abs(smartAnalysis.totalRawWeight - 100) < 0.1;

  // Search filtered results for alternatives list view
  const filteredAlternatives = useMemo(() => {
    if (!searchQuery) return alternatives;
    return alternatives.filter(alt =>
      alt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alt.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [alternatives, searchQuery]);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 overflow-x-hidden ${
      darkMode 
        ? 'bg-gradient-to-br from-slate-950 via-[#0a1e1b] to-slate-900 text-slate-100' 
        : 'bg-gradient-to-br from-slate-50 via-teal-50/20 to-slate-100 text-slate-800'
    }`}>
      {/* Dynamic Floating Toast Notifications */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`p-4 rounded-xl shadow-2xl flex items-center gap-3 border pointer-events-auto backdrop-blur-md ${
                t.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                  : t.type === 'warning'
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                  : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
              }`}
            >
              {t.type === 'success' ? (
                <div className="bg-emerald-500/20 p-1.5 rounded-lg"><Check size={18} /></div>
              ) : t.type === 'warning' ? (
                <div className="bg-amber-500/20 p-1.5 rounded-lg"><AlertTriangle size={18} /></div>
              ) : (
                <div className="bg-cyan-500/20 p-1.5 rounded-lg"><Info size={18} /></div>
              )}
              <span className="text-sm font-medium">{t.message}</span>
              <button
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="ml-auto text-slate-400 hover:text-white pointer-events-auto cursor-pointer"
              >
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Grid Wrapper */}
      <div className="flex min-h-screen relative">
        {/* Animated Desktop Sidebar */}
        <aside
          className={`hidden md:flex flex-col border-r h-screen sticky top-0 transition-all duration-300 z-30 ${
            darkMode 
              ? 'bg-slate-950/80 backdrop-blur-md border-slate-800/60' 
              : 'bg-white/95 backdrop-blur-md border-slate-200'
          } ${sidebarCollapsed ? 'w-20' : 'w-72'}`}
        >
          {/* Logo Brand Brand */}
          <div className="p-4 flex items-center gap-3 border-b border-slate-800/30">
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-2 rounded-xl text-white shadow-lg shadow-emerald-500/20 shrink-0">
              <MapPin size={22} className="animate-pulse" />
            </div>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <h1 className="font-bold text-lg bg-gradient-to-r from-emerald-400 to-teal-300 text-transparent bg-clip-text">
                  Purwosari SMART
                </h1>
                <p className="text-[10px] text-slate-400 tracking-wider uppercase font-semibold">Civic-Tech SPK</p>
              </motion.div>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
            {[
              { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
              { id: 'kriteria', name: 'Data Kriteria', icon: Database },
              { id: 'skala', name: 'Skala Kriteria', icon: Scale },
              { id: 'alternatif', name: 'Alternatif Lokasi', icon: MapPin },
              { id: 'simulasi', name: 'Simulasi SMART', icon: Sliders },
              { id: 'perhitungan', name: 'Detail Perhitungan', icon: Info },
              { id: 'sensitivitas', name: 'Analisis Sensitivitas', icon: TrendingUp },
              { id: 'riwayat', name: 'Riwayat Simulasi', icon: History },
              { id: 'export', name: 'Export Laporan', icon: FileText },
            ].map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    addToast(`Navigasi ke ${item.name}`, 'info');
                  }}
                  className={`w-full flex items-center gap-3.5 p-2.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/10'
                      : darkMode
                      ? 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                      : 'text-slate-600 hover:text-emerald-600 hover:bg-teal-50'
                  } ${sidebarCollapsed ? 'justify-content' : ''}`}
                  title={item.name}
                >
                  <IconComp size={20} className="shrink-0" />
                  {!sidebarCollapsed && <span>{item.name}</span>}
                  {!sidebarCollapsed && isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="w-1.5 h-1.5 bg-white rounded-full ml-auto"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-800/30 flex justify-between items-center">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
                <span className="text-[11px] text-slate-400 font-medium">Server Online (v1.2)</span>
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-1.5 rounded-lg border border-slate-800/30 hover:bg-slate-800/30 cursor-pointer ${
                sidebarCollapsed ? 'mx-auto' : ''
              }`}
            >
              <Sliders size={16} className={`transform transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            >
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                className={`w-72 h-full p-4 flex flex-col ${
                  darkMode ? 'bg-slate-950 text-white border-r border-slate-800' : 'bg-white text-slate-900'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <div className="bg-emerald-500 p-1.5 rounded-lg text-white">
                      <MapPin size={18} />
                    </div>
                    <span className="font-bold text-lg text-emerald-500">Purwosari SMART</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-lg border border-slate-700">
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-1.5 flex-1 overflow-y-auto">
                  {[
                    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
                    { id: 'kriteria', name: 'Data Kriteria', icon: Database },
                    { id: 'skala', name: 'Skala Kriteria', icon: Scale },
                    { id: 'alternatif', name: 'Alternatif Lokasi', icon: MapPin },
                    { id: 'simulasi', name: 'Simulasi SMART', icon: Sliders },
                    { id: 'perhitungan', name: 'Detail Perhitungan', icon: Info },
                    { id: 'sensitivitas', name: 'Analisis Sensitivitas', icon: TrendingUp },
                    { id: 'riwayat', name: 'Riwayat Simulasi', icon: History },
                    { id: 'export', name: 'Export Laporan', icon: FileText },
                  ].map((item) => {
                    const IconComp = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                          addToast(`Navigasi ke ${item.name}`, 'info');
                        }}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white'
                            : 'text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        <IconComp size={18} />
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-auto border-t border-slate-800 pt-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-500 rounded-full flex items-center justify-center font-bold text-white shadow-inner">
                    AD
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold">Admin Desa</h4>
                    <p className="text-[10px] text-slate-400">Administrator</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Wrapper */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Topbar Component */}
          <header className={`sticky top-0 z-20 border-b flex items-center justify-between p-4 px-6 transition-colors duration-300 ${
            darkMode 
              ? 'bg-slate-950/40 backdrop-blur-md border-slate-800/40' 
              : 'bg-white/80 backdrop-blur-md border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-lg border border-slate-700/50 hover:bg-slate-800 text-slate-300"
              >
                <Menu size={20} />
              </button>
              
              <div className="relative max-w-xs hidden sm:block">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari alternatif lokasi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-9 pr-4 py-1.5 text-xs rounded-full border outline-none w-56 focus:w-64 transition-all duration-300 ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800 text-white focus:border-emerald-500/80 focus:bg-slate-950'
                      : 'bg-slate-100 border-slate-200 text-slate-800 focus:border-emerald-500 focus:bg-white'
                  }`}
                />
              </div>

              {/* Path / Current Breadcrumb */}
              <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 ml-4 font-medium uppercase tracking-wider">
                <span>Purwosari SPK</span>
                <ChevronRight size={12} />
                <span className="text-emerald-400 font-semibold">{activeTab}</span>
              </div>
            </div>

            {/* Topbar Actions */}
            <div className="flex items-center gap-4">
              {/* Reset system changes */}
              <button
                onClick={() => {
                  setCriteria(INITIAL_CRITERIA);
                  setAlternatives(INITIAL_ALTERNATIVES);
                  addToast("Sistem berhasil direset ke parameter asli!", "warning");
                }}
                className={`flex items-center gap-1.5 text-[11px] font-semibold py-1.5 px-3 rounded-lg border shadow-sm transition-all duration-300 cursor-pointer ${
                  darkMode
                    ? 'border-slate-800 hover:bg-slate-900 text-amber-400'
                    : 'border-slate-200 hover:bg-slate-100 text-amber-600'
                }`}
                title="Reset bobot dan data alternatif ke awal"
              >
                <RotateCcw size={13} />
                <span className="hidden md:inline">Reset Awal</span>
              </button>

              {/* Dark Mode Switch */}
              <button
                onClick={() => {
                  setDarkMode(!darkMode);
                  addToast(`Tema berubah ke mode ${!darkMode ? 'Gelap' : 'Terang'}`, 'info');
                }}
                className={`p-2 rounded-xl border transition-all duration-300 hover:scale-105 cursor-pointer ${
                  darkMode ? 'bg-slate-900 border-slate-800 text-amber-400' : 'bg-slate-100 border-slate-200 text-indigo-600'
                }`}
              >
                {darkMode ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button 
                  onClick={() => addToast("Tidak ada notifikasi baru", "info")}
                  className={`p-2 rounded-xl border transition-all duration-300 cursor-pointer ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <Bell size={17} />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border border-slate-900"></span>
                </button>
              </div>

              {/* User Profile Card */}
              <div className="flex items-center gap-3 pl-2 sm:border-l border-slate-800/40">
                <div className="w-9 h-9 bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-500 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-sm cursor-pointer hover:rotate-6 transition-all duration-300">
                  AD
                </div>
                <div className="hidden sm:block text-left shrink-0">
                  <h4 className="text-xs font-semibold leading-tight">Admin Desa</h4>
                  <p className="text-[9px] text-slate-400 tracking-wider">Administrator</p>
                </div>
              </div>
            </div>
          </header>

          {/* Core App View */}
          <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6 overflow-y-auto">
            {/* Dashboard View */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Hero Section Banner */}
                <div className="relative rounded-3xl overflow-hidden p-6 md:p-8 bg-gradient-to-r from-emerald-800/80 via-teal-900/50 to-slate-950 border border-emerald-500/20 shadow-2xl">
                  {/* Subtle decorative circles */}
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
                  <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl"></div>
                  
                  <div className="relative z-10 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1 rounded-full font-semibold mb-3">
                      <Sparkles size={12} />
                      Sistem Pendukung Keputusan Kontemporer
                    </div>
                    <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-300 text-transparent bg-clip-text leading-tight">
                      SPK Bank Sampah Desa Purwosari
                    </h2>
                    <p className="mt-3 text-slate-300 text-sm md:text-base leading-relaxed">
                      Simulasi keputusan lokasi bank sampah berbasis metode <strong className="text-emerald-400">SMART (Simple Multi-Attribute Rating Technique)</strong> yang transparan, interaktif, dan adaptif. Memberikan rekomendasi berbasis parameter nyata.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        onClick={() => setActiveTab('simulasi')}
                        className="bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 px-5  py-2.5 rounded-xl font-bold text-xs hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/20 transition-all cursor-pointer"
                      >
                        Simulasikan Metode
                      </button>
                      <button
                        onClick={() => setActiveTab('kriteria')}
                        className="bg-slate-900/80 border border-slate-700/60 text-slate-100 px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        Lihat Kriteria
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: 'Total Alternatif', value: '5 Lokasi', icon: MapPin, color: 'from-amber-500 to-orange-500', desc: 'Lokasi potensial desa' },
                    { title: 'Total Kriteria', value: '5 Kriteria', icon: Database, color: 'from-blue-500 to-cyan-500', desc: 'Indikator penilai' },
                    { title: 'Lokasi Terbaik', value: smartAnalysis.rankedResults[0]?.name.split(' - ')[0] || 'Balai Desa', sub: smartAnalysis.rankedResults[0]?.name || '', icon: Sparkles, color: 'from-emerald-500 to-teal-500', desc: 'Skor: ' + (smartAnalysis.rankedResults[0]?.finalScore ?? 0).toFixed(3), isBest: true },
                    { title: 'Metode Penilaian', value: 'SMART', icon: Sliders, color: 'from-purple-500 to-pink-500', desc: 'Simple Multi-Attribute' },
                  ].map((stat, i) => {
                    const IconComp = stat.icon;
                    return (
                      <div
                        key={i}
                        className={`rounded-2xl p-5 border text-left transition-all duration-300 hover:scale-[1.02] shadow-xl relative overflow-hidden backdrop-blur-md ${
                          darkMode 
                            ? 'bg-slate-950/50 border-slate-800' 
                            : 'bg-white/70 border-slate-200'
                        }`}
                      >
                        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-5 blur-2xl rounded-full`}></div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs text-slate-400 font-medium">{stat.title}</span>
                          <div className={`p-2 rounded-xl bg-gradient-to-tr ${stat.color} text-white shadow-md`}>
                            <IconComp size={16} />
                          </div>
                        </div>
                        <h3 className="text-lg sm:text-2xl font-bold truncate tracking-tight">{stat.value}</h3>
                        {stat.sub && <p className="text-[10px] text-emerald-400 font-medium truncate mt-0.5">{stat.sub}</p>}
                        <p className="text-xs text-slate-400 mt-1.5 font-medium">{stat.desc}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Main Content Dashboard Grid (Leaderboard and Purwosari Village Map Mock) */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  {/* Leaderboard Card Rank */}
                  <div className={`rounded-3xl p-6 border lg:col-span-2 text-left relative flex flex-col ${
                    darkMode ? 'bg-slate-950/30 border-slate-800/80' : 'bg-white/80 border-slate-200'
                  }`}>
                    <div className="flex justify-between items-center mb-5">
                      <div>
                        <h3 className="font-bold text-base">Hasil Perangkingan Lokasi</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Ranking berdasarkan perhitungan SMART ter-update</p>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2.5 py-1 rounded-full font-bold">Terbaru</span>
                    </div>

                    <div className="space-y-3.5 flex-1 flex flex-col justify-center">
                      {smartAnalysis.rankedResults.map((res, index) => {
                        const rankColors = [
                          'from-yellow-400 to-amber-500 text-slate-950 ring-yellow-400/20 shadow-yellow-500/20',
                          'from-slate-300 to-slate-400 text-slate-950 ring-slate-400/20',
                          'from-amber-600 to-amber-700 text-white ring-amber-700/20',
                          'from-slate-600 to-slate-700 text-white ring-slate-700/20',
                          'from-slate-800 to-slate-900 text-slate-400 ring-slate-900/20'
                        ];
                        return (
                          <div
                            key={res.id}
                            className={`flex items-center gap-3 p-3 rounded-2xl border transition-all duration-300 hover:translate-x-1 backdrop-blur-sm ${
                              darkMode 
                                ? 'bg-slate-900/40 border-slate-800/60 hover:bg-slate-900/80 hover:border-emerald-500/20' 
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {/* Medal Pill */}
                            <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${rankColors[index]} flex items-center justify-center font-black text-xs shadow-md shrink-0`}>
                              #{index + 1}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="text-xs font-bold truncate text-slate-200 dark:text-slate-100">{res.name}</h4>
                                <span className="text-xs font-extrabold text-emerald-400">{res.finalScore.toFixed(3)}</span>
                              </div>
                              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full"
                                  style={{ width: `${res.finalScore * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Purwosari interactive vector mock map */}
                  <div className={`rounded-3xl p-6 border lg:col-span-3 text-left flex flex-col relative ${
                    darkMode ? 'bg-slate-950/30 border-slate-800/80' : 'bg-white/80 border-slate-200'
                  }`}>
                    {/* Glow spot */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div>
                        <h3 className="font-bold text-base">Mockup Peta Desa Purwosari</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Representasi spasial lokasi alternatif & sebaran geografis desa</p>
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-lg border border-slate-800 text-[10px] text-slate-300 font-semibold px-2 py-1">
                        <Map size={12} className="text-teal-400" />
                        <span>Presisi Koordinat</span>
                      </div>
                    </div>

                    <div className="flex-1 rounded-2xl border border-slate-800/80 bg-slate-950/90 aspect-video relative overflow-hidden flex items-center justify-center">
                      {/* Decorative SVG Vector Map */}
                      <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 100 100" preserveAspectRatio="none">
                        {/* Organic green farm zone */}
                        <path d="M5,10 C20,15 35,5 50,15 C65,25 75,10 95,20 L95,45 C80,40 60,50 45,45 C30,40 15,48 5,38 Z" fill="#047857" opacity="0.12" />
                        <path d="M5,75 C25,70 40,85 60,78 C85,73 90,85 95,95 L5,95 Z" fill="#065f46" opacity="0.1" />

                        {/* Blue River Purwosari */}
                        <path d="M-5,50 Q 25,30 45,65 T 105,45" fill="none" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.6" />

                        {/* Main Roads network */}
                        <path d="M10,-5 Q 40,30 48,50 T 80,105" fill="none" stroke="#475569" strokeWidth="1" opacity="0.4" />
                        <path d="M-5,25 L 105,80" fill="none" stroke="#475569" strokeWidth="1.2" opacity="0.4" />
                        <path d="M48,50 L 105,30" fill="none" stroke="#475569" strokeWidth="0.8" strokeDasharray="1" opacity="0.3" />

                        {/* Administrative limits */}
                        <rect x="2" y="2" width="96" height="96" rx="2" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                      </svg>

                      {/* Map Legends */}
                      <div className="absolute bottom-3 left-4 flex flex-col gap-1 text-[10px] text-slate-400 font-medium z-10 bg-slate-950/90 p-2.5 rounded-xl border border-slate-800 max-w-sm">
                        <div className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-cyan-400 block rounded"></span> Sungai Purwosari</div>
                        <div className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-slate-500 block rounded"></span> Jalan Desa (Gunung Slamet)</div>
                        <div className="flex items-center gap-1.5"><span className="w-2 h-2 bg-emerald-500 block rounded-full animate-ping"></span> Pin Alternatif Potensial</div>
                      </div>

                      {/* Hot Interactive Markers */}
                      {smartAnalysis.results.map((alt) => {
                        // find its rank
                        const rIndex = smartAnalysis.rankedResults.findIndex(r => r.id === alt.id) + 1;
                        return (
                          <div
                            key={alt.id}
                            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                            style={{ top: `${alt.latitude}%`, left: `${alt.longitude}%` }}
                          >
                            {/* Glow pulse around Pin */}
                            <span className="absolute -inset-2.5 bg-emerald-400/20 rounded-full animate-ping blur opacity-60"></span>
                            
                            {/* Pin Node */}
                            <div className="relative w-6 h-6 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 text-slate-950 font-black text-[11px] flex items-center justify-center shadow-lg border border-white/40 ring-4 ring-emerald-500/25 group-hover:scale-125 transition-transform">
                              {alt.id}
                            </div>

                            {/* Floating Map Label Tooltip on hover */}
                            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none w-48 text-center bg-slate-950 p-2.5 rounded-xl border border-emerald-500/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-2xl flex flex-col items-center">
                              <span className="text-[10px] text-emerald-400 uppercase font-black tracking-wider">Rank #{rIndex}</span>
                              <h5 className="text-[11px] font-bold text-white tracking-tight leading-none mt-0.5">{alt.name}</h5>
                              <div className="w-full h-[1px] bg-slate-800 my-1"></div>
                              <span className="text-[10px] text-slate-300">Nilai SMART: <strong className="text-emerald-400">{(alt.finalScore || 0).toFixed(3)}</strong></span>
                              <span className="text-[9px] text-slate-400 truncate w-full mt-0.5">{alt.description}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Data Kriteria View */}
            {activeTab === 'kriteria' && (
              <div className="space-y-6">
                {/* Header card explaining kriteria */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <h3 className="font-bold text-lg">Konfigurasi Bobot & Kriteria Metode SMART</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                    Setiap kriteria memiliki bobot preferensi berdasarkan tinjauan Rencana Strategis Desa. Nilai bobot menentukan pengaruh kriteria dalam penentuan lokasi. Anda dapat memodifikasi bobot di bawah dan sistem akan menerapkan normalisasi otomatis.
                  </p>

                  {/* Warning banner check */}
                  {!isWeightSumNear100 && (
                    <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-start gap-3">
                      <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-xs font-bold leading-none">Total bobot belum 100% ({smartAnalysis.totalRawWeight.toFixed(1)}%)</h5>
                        <p className="text-[11px] text-amber-400/80 mt-1">Sistem SMART akan menormalisasi bobot secara otomatis agar terbagi adil (total normalisasi = 1.0) untuk menjaga keabsahan simulasi keputusan.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sub layout: Grid of Criteria cards with weights */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {criteria.map((c) => (
                    <div
                      key={c.id}
                      className={`p-5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden backdrop-blur-md ${
                        darkMode ? 'bg-slate-950/50 border-slate-800 hover:border-emerald-500/20' : 'bg-white border-slate-200 hover:shadow-lg'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-extrabold text-[11px] text-slate-400 tracking-widest">{c.id}</span>
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            c.type === 'benefit' 
                              ? 'bg-emerald-500/10 text-emerald-400' 
                              : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {c.type}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm tracking-tight text-white dark:text-slate-100">{c.name}</h4>
                        <p className="text-[10px] text-slate-400 leading-relaxed mt-2.5 h-16 overflow-y-auto">{c.description}</p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-800/50">
                        {/* Weights stats */}
                        <div className="flex justify-between items-center text-xs mb-1.5 font-semibold text-slate-300">
                          <span>Bobot Input:</span>
                          <span className="font-bold text-white">{c.currentWeight.toFixed(1)}%</span>
                        </div>

                        {/* Interactive Weights Slider with dynamic micro-interactions */}
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="0.5"
                          value={c.currentWeight}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setCriteria(prev => prev.map(item => item.id === c.id ? { ...item, currentWeight: val } : item));
                            addToast(`Bobot kriteria ${c.id} diatur ke ${val}%`, 'info');
                          }}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
                        />

                        {/* Showing normalized weights in brackets */}
                        <div className="flex items-center justify-between mt-2.5 text-[10px] font-bold text-slate-400">
                          <span>Bobot Normalisasi:</span>
                          <span className="text-emerald-400">{(smartAnalysis.normalizedWeights[c.id] || 0).toFixed(3)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 justify-between items-center">
                  <div className="text-left">
                    <p className="text-xs text-slate-400">Akumulasi Bobot Mentah: <strong className="text-white font-extrabold">{smartAnalysis.totalRawWeight.toFixed(1)}%</strong></p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => applyPreset('default')}
                      className="bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-100 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Kembalikan Bobot Utama
                    </button>
                    <button
                      onClick={() => {
                        setCriteria(prev => {
                          const factor = smartAnalysis.totalRawWeight > 0 ? 100 / smartAnalysis.totalRawWeight : 1;
                          return prev.map(c => ({ ...c, currentWeight: Number((c.currentWeight * factor).toFixed(1)) }));
                        });
                        addToast("Sistem mendistribusikan & membulatkan bobot ke pas 100%!", "success");
                      }}
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Paksa Presisi 100%
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Skala Kriteria View */}
            {activeTab === 'skala' && (
              <div className="space-y-6">
                {/* Header card */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <h3 className="font-bold text-lg">Skala Pembobotan & Konversi Nilai Kriteria</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-4xl leading-relaxed">
                    Sistem menggunakan skala ordinal multipoint [1 - 5] untuk menyederhanakan data lapangan kuantitatif/kualitatif menjadi skor seragam. Berikut adalah acuan rentang nilai masing-masing kriteria.
                  </p>
                </div>

                {/* Grid of editable criteria scaling rule cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {scaleRulesList.map((scGroup) => {
                    const critRef = criteria.find(c => c.id === scGroup.id);
                    return (
                      <div
                        key={scGroup.id}
                        className={`rounded-2xl p-5 border text-left flex flex-col justify-between ${
                          darkMode ? 'bg-slate-950/50 border-slate-800/80 shadow-xl' : 'bg-white shadow-md'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-800/40">
                            <div>
                              <span className="text-[10px] font-black text-slate-400 tracking-widest">{scGroup.id}</span>
                              <h4 className="font-bold text-sm tracking-tight text-white dark:text-slate-100">{critRef?.name}</h4>
                            </div>
                            <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full ${
                              critRef?.type === 'benefit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                            }`}>
                              {critRef?.type}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {scGroup.rules.map((rule) => (
                              <div key={rule.value} className="flex justify-between items-start gap-1 p-2 rounded-lg bg-slate-900/30 text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-[10px] rounded-md flex items-center justify-center shrink-0">
                                    {rule.value}
                                  </span>
                                  <span className="font-bold text-slate-300">{rule.label}</span>
                                </div>
                                <span className="text-[10.5px] text-slate-400 shrink-0 text-right">{rule.desc}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Dummy Action buttons */}
                        <div className="mt-5 pt-4 border-t border-slate-800/50 flex gap-2 justify-end">
                          <button
                            onClick={() => addToast(`Simulasi penambahan skala di kriteria ${scGroup.id}`, 'info')}
                            className="text-[11px] font-bold py-1.5 px-3 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-300 cursor-pointer flex items-center gap-1"
                          >
                            <Plus size={12} />
                            Tambah
                          </button>
                          <button
                            onClick={() => addToast(`Penyimpanan aturan skala ${scGroup.id} sukses disimulasikan!`, 'success')}
                            className="text-[11px] font-bold py-1.5 px-3 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer flex items-center gap-1"
                          >
                            <Check size={12} />
                            Simpan
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Alternatif Lokasi View */}
            {activeTab === 'alternatif' && (
              <div className="space-y-6">
                {/* Header overview content */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-bold text-lg">Alternatif Kandidat Lokasi Bank Sampah</h3>
                      <p className="text-xs text-slate-400 mt-1">Status dan input nilai parameter lapangan per alternatif lokasi di Desa Purwosari</p>
                    </div>
                    <button
                      onClick={() => addToast("Penambahan alternatif baru membutuhkan login sistem tinggi desa.", "warning")}
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      Tambah Lokasi
                    </button>
                  </div>
                </div>

                {/* Alternative Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAlternatives.map((alt) => {
                    const rIndex = smartAnalysis.rankedResults.findIndex(r => r.id === alt.id) + 1;
                    const finalScoreObj = smartAnalysis.results.find(res => res.id === alt.id);
                    return (
                      <div
                        key={alt.id}
                        className={`rounded-2xl border text-left flex flex-col justify-between overflow-hidden transition-all duration-300 hover:scale-[1.015] shadow-xl relative backdrop-blur-md ${
                          darkMode ? 'bg-slate-950/40 border-slate-800 hover:border-emerald-500/20' : 'bg-white border-slate-200'
                        }`}
                      >
                        {/* Upper Gradient Art Header */}
                        <div className={`p-5 bg-gradient-to-br ${alt.imageUrl} shrink-0 border-b border-slate-800/10 min-h-[100px] flex flex-col justify-between relative`}>
                          <div className="absolute top-3 right-3 bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-emerald-400 font-extrabold flex items-center gap-1 shadow-sm">
                            <Sparkles size={11} className="shrink-0" />
                            Rank #{rIndex}
                          </div>
                          <div>
                            <span className="w-8 h-5 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center font-black text-[10px] text-slate-300 mb-1 leading-none uppercase">{alt.id}</span>
                            <h4 className="font-bold text-sm tracking-tight text-white">{alt.name}</h4>
                          </div>
                        </div>

                        {/* Description content */}
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          <p className="text-[11.5px] text-slate-400 leading-relaxed min-h-[50px]">{alt.description}</p>
                          
                          {/* Attributes Mini-Bar meter list view */}
                          <div className="space-y-2.5 pt-3 border-t border-slate-800/40">
                            {criteria.map((c) => {
                              const v = alt.scores[c.id] || 3;
                              return (
                                <div key={c.id} className="text-xs">
                                  <div className="flex justify-between items-center text-[10.5px] font-bold text-slate-400 mb-1">
                                    <span className="truncate max-w-[130px]">{c.name}</span>
                                    <span className="text-slate-300 text-[11px]">{v} / 5</span>
                                  </div>
                                  <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden flex">
                                    {Array.from({ length: 5 }).map((_, step) => (
                                      <div
                                        key={step}
                                        className={`h-full flex-1 border-r border-slate-900/60 last:border-0 transition-colors duration-300 ${
                                          step < v 
                                            ? c.type === 'benefit' 
                                              ? 'bg-emerald-500/90' 
                                              : 'bg-rose-500/90'
                                            : 'bg-slate-800'
                                        }`}
                                      ></div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="pt-3 border-t border-slate-800/40 flex items-center justify-between">
                            <div className="text-left">
                              <span className="text-[10px] text-slate-400 font-bold block">Skor Keputusan SMART:</span>
                              <span className="text-emerald-400 font-black text-sm">{(finalScoreObj?.finalScore || 0).toFixed(3)}</span>
                            </div>
                            <div className="flex gap-2.5">
                              <button
                                onClick={() => {
                                  setSelectedAltDetail(alt);
                                  addToast(`Membuka profil detail ${alt.id}`, 'info');
                                }}
                                className="text-[11px] font-bold py-1.5 px-3 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-300 cursor-pointer"
                              >
                                Detail
                              </button>
                              <button
                                onClick={() => {
                                  setEditingAlternative(alt);
                                  addToast(`Edit nilai simulasi untuk ${alt.name}`, 'info');
                                }}
                                className="text-[11px] font-bold py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer"
                              >
                                Edit Nilai
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Simulasi SMART View */}
            {activeTab === 'simulasi' && (
              <div className="space-y-6">
                {/* Header card */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <h3 className="font-bold text-lg">Pusat Simulasi Interaktif SMART</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-4xl">
                    Ubah bobit kriteria di panel kiri atau terapkan skenario instan, lantas evaluasi persaingan antar alternatif lokasi yang ter-ranking realtime di samping kanan.
                  </p>
                </div>

                {/* Two column interactive grid content layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left Column: Sliders and Presets */}
                  <div className={`rounded-3xl p-6 border text-left flex flex-col justify-between space-y-6 lg:col-span-5 ${
                    darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-800/40">
                        <h4 className="font-bold text-sm tracking-tight">Atur Nilai Bobot Kriteria</h4>
                        <span className="text-[10.5px] font-black text-emerald-400 uppercase tracking-wider">Metode Realtime</span>
                      </div>

                      {/* Weight presets shortcuts */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Presets Skenario Keputusan:</span>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'default', text: 'Bobot Default', icon: RotateCcw },
                            { id: 'akses', text: 'Jalan Dominan', icon: Sliders },
                            { id: 'lahan', text: 'Lahan Dominan', icon: MapIcon },
                            { id: 'volume', text: 'Volume Sampah', icon: TrendingUp },
                          ].map((ps) => (
                            <button
                              key={ps.id}
                              onClick={() => applyPreset(ps.id)}
                              className="text-left text-[11px] font-bold p-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/20 text-slate-300 transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <ps.icon size={12} className="text-emerald-400shrink-0" />
                              <span className="truncate">{ps.text}</span>
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => applyPreset('reset')}
                          className="w-full text-center text-[10.5px] font-bold py-1.5 px-3 rounded-lg border border-dashed border-slate-800 hover:border-slate-600 hover:bg-slate-900 text-slate-400 cursor-pointer"
                        >
                          Skenario Rata (Sama Rata 20%)
                        </button>
                      </div>

                      {/* Weight ranges layout list */}
                      <div className="space-y-4 pt-2">
                        {criteria.map((c) => (
                          <div key={c.id} className="p-3.5 rounded-2xl bg-slate-900/30 border border-slate-800/40 space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black tracking-widest text-slate-500">{c.id}</span>
                                <h5 className="font-bold text-slate-200">{c.name}</h5>
                              </div>
                              <span className="font-extrabold text-emerald-400 text-xs">{c.currentWeight.toFixed(1)}%</span>
                            </div>
                            
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="1"
                              value={c.currentWeight}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setCriteria(prev => prev.map(item => item.id === c.id ? { ...item, currentWeight: val } : item));
                              }}
                              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
                            />
                            
                            <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold">
                              <span>Bobot Normalisasi:</span>
                              <span>{(smartAnalysis.normalizedWeights[c.id] || 0).toFixed(3)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-900 bg-opacity-70 border border-slate-800">
                      <span className="text-slate-400 text-[10.5px] leading-tight block">
                        *Catatan Rumus: Nilai utility dikalikan bobot normalisasi berdasar status kriteria <strong className="text-emerald-400">{`[Benefit / Cost]`}</strong>.
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Charts and Dynamic Rankings */}
                  <div className={`rounded-3xl p-6 border text-left flex flex-col justify-between space-y-6 lg:col-span-7 ${
                    darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    {/* Upper Rank Leaderboard with real-time bar charts */}
                    <div className="space-y-5 flex-1">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-800/40">
                        <h4 className="font-bold text-sm tracking-tight">Realtime Ranking Chart (SMART)</h4>
                        <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full uppercase">Dynamic Update</span>
                      </div>

                      {/* Bar chart container of Recharts */}
                      <div className="h-56 w-full pr-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            layout="vertical"
                            data={smartAnalysis.results.sort((a,b) => b.finalScore - a.finalScore)}
                            margin={{ top: 5, right: 10, left: -25, bottom: 5 }}
                          >
                            <XAxis type="number" domain={[0, 1]} stroke="#64748b" fontSize={10} />
                            <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={9.5} width={130} />
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#64748b" />
                            <Bar dataKey="finalScore" radius={[0, 4, 4, 0]} barSize={14}>
                              {smartAnalysis.results.map((entry, index) => {
                                const fillColors = ['#10b981', '#34d399', '#059669', '#0284c7', '#38bdf8'];
                                return <Cell key={`cell-${index}`} fill={fillColors[index % fillColors.length]} />;
                              })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Best location dynamic recommendation board */}
                      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
                        {/* Glow decorative */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
                        
                        <div className="space-y-1 relative z-10">
                          <span className="text-[9.5px] font-black text-emerald-400 uppercase tracking-widest block font-sans">REKOMENDASI UTAMA</span>
                          <h4 className="text-bases text-white font-extrabold tracking-tight">{smartAnalysis.rankedResults[0]?.name}</h4>
                          <p className="text-[11px] text-slate-300 leading-tight max-w-sm">{smartAnalysis.rankedResults[0]?.description}</p>
                        </div>
                        <div className="py-2 px-3 bg-emerald-500/20 border border-emerald-400/40 rounded-xl text-center shrink-0">
                          <span className="text-[10px] text-emerald-300 font-bold block leading-none">Skor Akhir</span>
                          <span className="text-lg font-black text-emerald-400 leading-none">{(smartAnalysis.rankedResults[0]?.finalScore ?? 0).toFixed(4)}</span>
                        </div>
                      </div>

                      {/* Dynamic insights section based on calculation results */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase block">Insight Otomatis Sistem SPK:</span>
                        <p className="text-[11.5px] text-slate-300 leading-relaxed bg-slate-900/30 p-3.5 rounded-2xl border border-slate-800">
                          Berdasarkan pembobotan kriteria saat ini, lokasi <strong>{smartAnalysis.rankedResults[0]?.name}</strong> unggul tipis dengan skor total sebesar <strong>{(smartAnalysis.rankedResults[0]?.finalScore ?? 0).toFixed(3)}</strong>. Posisi runner-up disusul oleh <strong>{smartAnalysis.rankedResults[1]?.name}</strong> dengan nilai selisih absolut yang teratur yaitu <strong>{Math.abs((smartAnalysis.rankedResults[0]?.finalScore || 0) - (smartAnalysis.rankedResults[1]?.finalScore || 0)).toFixed(3)}</strong>. Sebaliknya, lokasi <strong>{smartAnalysis.rankedResults[4]?.name}</strong> berada pada ranking terendah akibat nilai optimalisasi kriteria cost yang terbatas.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Detail Perhitungan View */}
            {activeTab === 'perhitungan' && (
              <div className="space-y-6">
                {/* Header card */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <h3 className="font-bold text-lg">Langkah Demi Langkah Perhitungan SMART</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                    Evaluasi transparansi metode SMART yang memetakan matriks penilaian awal lapangan, pembentukan matriks normalisasi bobot kriteria, penilaian tingkat utility, pengalian nilai bobot terbobot, dan perolehan ranking kumulatif akhir.
                  </p>
                </div>

                {/* Sub-tab selection row of calculators */}
                <div className="flex border-b border-slate-800/40 gap-1 overflow-x-auto pb-1">
                  {[
                    { id: 0, text: '1. Matriks Keputusan' },
                    { id: 1, text: '2. Normalisasi Bobot' },
                    { id: 2, text: '3. Bobot Terbobot / Utility' },
                    { id: 3, text: '4. Matriks Terbobot' },
                    { id: 4, text: '5. Perangkingan Akhir' },
                  ].map((step) => (
                    <button
                      key={step.id}
                      onClick={() => setCalculationStep(step.id)}
                      className={`py-2 px-3.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap cursor-pointer ${
                        calculationStep === step.id
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                      }`}
                    >
                      {step.text}
                    </button>
                  ))}
                </div>

                {/* Interactive Dynamic Grid Tables matching layout parameter */}
                <div className="rounded-2xl border border-slate-800/60 overflow-hidden bg-slate-950/80 backdrop-blur-md">
                  {calculationStep === 0 && (
                    <div className="p-5 text-left space-y-4">
                      <div>
                        <h4 className="font-bold text-sm tracking-tight text-white">Matriks Penilaian Awal (X)</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Nilai input representatif riil lapangan dari skala kriteria 1 - 5.</p>
                      </div>
                      
                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[9.5px]">
                              <th className="p-3.5">Kode Alternatif</th>
                              <th className="p-3.5">Alternatif Lokasi</th>
                              {criteria.map(c => <th key={c.id} className="p-3.5 text-center">{c.id} ({c.type.substring(0,3)})</th>)}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-medium">
                            {alternatives.map((alt, i) => (
                              <tr key={alt.id} className={i % 2 === 0 ? 'bg-slate-950/50' : 'bg-slate-900/15'}>
                                <td className="p-3.5 font-bold text-emerald-400">{alt.id}</td>
                                <td className="p-3.5 text-white font-bold">{alt.name}</td>
                                {criteria.map(c => <td key={c.id} className="p-3.5 text-center text-slate-200 font-black">{alt.scores[c.id]}</td>)}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800/80">
                        <span className="text-[11px] text-slate-400 block">*Keterangan Singkat Kriteria: C1 = Penduduk | C2 = Akses Jalan | C3 = Jarak Pemukiman | C4 = Lahan | C5 = Volume Sampah</span>
                      </div>
                    </div>
                  )}

                  {calculationStep === 1 && (
                    <div className="p-5 text-left space-y-4">
                      <div>
                        <h4 className="font-bold text-sm tracking-tight text-white">Normalisasi Bobot Kriteria (Wj)</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Membagi tiap bobot awal kuantitatif dengan total agregasi jumlah bobot kriteria.</p>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[9.5px]">
                              <th className="p-3.5">Kriteria</th>
                              <th className="p-3.5">Judul Detail</th>
                              <th className="p-3.5">Kategori</th>
                              <th className="p-3.5 text-right font-bold text-amber-400">Bobot Input Raw</th>
                              <th className="p-3.5 text-right font-bold text-emerald-400">Bobot Normalisasi (Wj)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-medium">
                            {criteria.map((c, i) => (
                              <tr key={c.id} className={i % 2 === 0 ? 'bg-slate-950/50' : 'bg-slate-900/15'}>
                                <td className="p-3.5 font-bold text-emerald-400">{c.id}</td>
                                <td className="p-3.5 text-white font-bold">{c.name}</td>
                                <td className="p-3.5">
                                  <span className={`text-[9.5px] uppercase font-black px-2 py-0.5 rounded-full ${
                                    c.type === 'benefit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                  }`}>{c.type}</span>
                                </td>
                                <td className="p-3.5 text-right text-slate-300">{c.currentWeight.toFixed(1)}%</td>
                                <td className="p-3.5 text-right font-black text-emerald-400">{(smartAnalysis.normalizedWeights[c.id] || 0).toFixed(4)}</td>
                              </tr>
                            ))}
                            {/* Total row footer */}
                            <tr className="bg-slate-900/60 font-bold text-white">
                              <td className="p-3.5" colSpan={3}>Jumlah Total</td>
                              <td className="p-3.5 text-right text-amber-400">{smartAnalysis.totalRawWeight.toFixed(1)}%</td>
                              <td className="p-3.5 text-right text-emerald-400 font-black">1.0000</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {calculationStep === 2 && (
                    <div className="p-5 text-left space-y-4">
                      <div>
                        <h4 className="font-bold text-sm tracking-tight text-white font-sans">Matriks Konversi Nilai Utility (u)</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Rumus Utility Benefit: <span className="bg-slate-900 text-emerald-400 px-1 rounded text-[10.5px]">(nilai - min) / (max - min)</span> | Utility Cost: <span className="bg-slate-900 text-rose-400 px-1 rounded text-[10.5px]">(max - nilai) / (max - min)</span>.</p>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[9.5px]">
                              <th className="p-3.5">Alternatif</th>
                              {criteria.map(c => (
                                <th key={c.id} className="p-3.5 text-center">
                                  {c.id}
                                  <span className="block text-[8.5px] text-slate-500 lowercase normal-case">min={smartAnalysis.bounds[c.id]?.min}, max={smartAnalysis.bounds[c.id]?.max}</span>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-medium">
                            {smartAnalysis.results.map((res, i) => (
                              <tr key={res.id} className={i % 2 === 0 ? 'bg-slate-950/50' : 'bg-slate-900/15'}>
                                <td className="p-3.5 font-bold text-white">{res.id} - {res.name}</td>
                                {criteria.map(c => (
                                  <td key={c.id} className="p-3.5 text-center font-black text-slate-200">
                                    {(res.utilities[c.id] || 0).toFixed(3)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {calculationStep === 3 && (
                    <div className="p-5 text-left space-y-4">
                      <div>
                        <h4 className="font-bold text-sm tracking-tight text-white">Matriks Utility Terbobot (U x Wj)</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Perolehan subskor hasil perkalian langsung nilai utility dengan bobot normalisasi per kriteria.</p>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[9.5px]">
                              <th className="p-3.5">Alternatif</th>
                              {criteria.map(c => <th key={c.id} className="p-3.5 text-center">{c.id} ({c.type.substring(0,3)})</th>)}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-medium">
                            {smartAnalysis.results.map((res, i) => (
                              <tr key={res.id} className={i % 2 === 0 ? 'bg-slate-950/50' : 'bg-slate-900/15'}>
                                <td className="p-3.5 font-bold text-white">{res.id} - {res.name}</td>
                                {criteria.map(c => (
                                  <td key={c.id} className="p-3.5 text-center text-slate-300 font-semibold">
                                    {(res.weightedScores[c.id] || 0).toFixed(4)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {calculationStep === 4 && (
                    <div className="p-5 text-left space-y-4">
                      <div>
                        <h4 className="font-bold text-sm tracking-tight text-white">Hasil Skor Akhir Aljabar (Total)</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Penjumlahan akhir seluruh total kriteria terbobot dan perangkingan prioritas bank sampah.</p>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[9.5px]">
                              <th className="p-3.5 text-center">Rank</th>
                              <th className="p-3.5">Kode</th>
                              <th className="p-3.5">Nama Alternatif Desa</th>
                              <th className="p-3.5 text-right font-bold text-emerald-400">Total Skor Akhir</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-medium">
                            {smartAnalysis.rankedResults.map((res, index) => (
                              <tr key={res.id} className={index === 0 ? 'bg-emerald-500/10 font-bold text-emerald-300' : 'hover:bg-slate-900/40'}>
                                <td className="p-3.5 text-center font-bold text-emerald-400">#{index + 1}</td>
                                <td className="p-3.5 font-bold">{res.id}</td>
                                <td className="p-3.5 font-sans whitespace-nowrap">{res.name}</td>
                                <td className="p-3.5 text-right font-black text-emerald-400">{(res.finalScore || 0).toFixed(4)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Analisis Sensitivitas View */}
            {activeTab === 'sensitivitas' && (
              <div className="space-y-6">
                {/* Header overview card */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <h3 className="font-bold text-lg">Analisis Sensitivitas Dinamik & Radar Analitika</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-4xl">
                    Ketahui sejauh mana ketahanan ranking kriteria terhadap perubahan bobot ekstrim. Di bawah ini disimulasikan 3 skenario stress-test sensitivitas bobot + komparasi Radar Chart langsung antara 2 alternatif kandidat teratas.
                  </p>
                </div>

                {/* Sub-layout: 2 column radar and tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  {/* Radar card section */}
                  <div className={`rounded-3xl p-6 border text-left flex flex-col justify-between ${
                    darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <div>
                      <h4 className="font-bold text-sm tracking-tight mb-2">Perbandingan Core: A2 vs A3</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Radar chart mengilustrasikan keunggulan relatif Balai Desa (A2) versus Lapangan Gn Slamet (A3) pada 5 indikator parameter dasar.
                      </p>
                    </div>

                    {/* Radar charting container */}
                    <div className="h-64 sm:h-72 w-full flex items-center justify-center my-4 pr-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                          { subject: 'C1 - Penduduk', A2: 5, A3: 4, fullMark: 5 },
                          { subject: 'C2 - Akses Jalan', A2: 5, A3: 3, fullMark: 5 },
                          { subject: 'C3 - Jarak Pemukiman', A2: 5, A3: 3, fullMark: 5 },
                          { subject: 'C4 - Lahan Kosong', A2: 2, A3: 4, fullMark: 5 },
                          { subject: 'C5 - Vol Sampah', A2: 5, A3: 3, fullMark: 5 },
                        ]}>
                          <PolarGrid stroke="#334155" />
                          <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={9} />
                          <PolarRadiusAxis angle={30} domain={[0, 5]} stroke="#475569" fontSize={8} />
                          <Radar name="A2 - Balai Desa" dataKey="A2" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                          <Radar name="A3 - Lapangan Gn Slamet" dataKey="A3" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.15} />
                          <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed text-center italic bg-slate-900/30 p-2.5 rounded-xl border border-slate-800">
                      *A2 unggul mutlak di C1, C2, C3 dan C5, sedangkan A3 mendominasi penuh ketersediaan lahan (C4).
                    </p>
                  </div>

                  {/* Skenario sensitivity stress board table list */}
                  <div className={`rounded-3xl p-6 border text-left flex flex-col justify-between space-y-6 ${
                    darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <div className="space-y-4">
                      <h4 className="font-bold text-sm tracking-tight pb-2 border-b border-slate-800/40">Kinerja Perangkingan Stress-Test</h4>
                      
                      {/* Scenario stress columns */}
                      <div className="space-y-4">
                        {[
                          { title: 'Skenario 1: Akses Jalan (C2) +10%', results: sensitivityAnalysis.sc1 },
                          { title: 'Skenario 2: Ketersediaan Lahan (C4) +20%', results: sensitivityAnalysis.sc2 },
                          { title: 'Skenario 3: Volume Sampah (C5) +15%', results: sensitivityAnalysis.sc3 },
                        ].map((sc, scIdx) => (
                          <div key={scIdx} className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/80">
                            <h5 className="text-[11.5px] font-bold text-emerald-400 mb-2">{sc.title}</h5>
                            <div className="flex gap-2.5 items-center overflow-x-auto pb-1">
                              {sc.results.map((res, rankIdx) => (
                                <div key={res.id} className="text-center shrink-0 min-w-[100px] p-2 rounded-xl bg-slate-950 border border-slate-800">
                                  <span className="text-[9px] uppercase font-black text-slate-400 block tracking-tight">#{rankIdx + 1}</span>
                                  <span className="text-[11px] font-bold text-white truncate block max-w-[85px] mt-0.5">{res.id}</span>
                                  <span className="text-[10px] text-emerald-400 font-extrabold block">{(res.score || 0).toFixed(3)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl">
                      <span className="text-[11px] leading-relaxed block font-semibold leading-normal">
                        ⚡ Insight Stabilitas: Perhatikan bahwa meskipun bobit digeser naik-turun secara radikal, posisi A2 dan A3 tetap bersaing ketat membuktikan bobot awal SMART memiliki konsistensi preferensi kuat (Robust Decision).
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Riwayat simulasi View */}
            {activeTab === 'riwayat' && (
              <div className="space-y-6">
                {/* Header card info */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-bold text-lg">Histori Penyimpanan Simulasi SPK</h3>
                      <p className="text-xs text-slate-400 mt-1">Daftar arsip skenario dan riwayat simulasi yang telah diverifikasi oleh dewan verifikator.</p>
                    </div>
                    <button
                      onClick={() => addToast("Simulasi penyimpanan di cloud database berhasil!", "success")}
                      className="bg-emerald-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      Simpan Simulasi Baru
                    </button>
                  </div>
                </div>

                {/* Timeline display cards */}
                <div className="space-y-4 max-w-3xl text-left">
                  {historyList.map((hist, i) => (
                    <div
                      key={hist.id}
                      className={`p-5 rounded-2xl border flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between transition-all duration-300 relative overflow-hidden backdrop-blur-md ${
                        darkMode ? 'bg-slate-950/50 border-slate-800 hover:border-emerald-500/25' : 'bg-white shadow-sm'
                      }`}
                    >
                      <div className="flex gap-4 items-center">
                        {/* Period Stamp bubble */}
                        <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 py-3 px-4 rounded-xl text-slate-950 text-center shadow-lg shadow-emerald-500/10 shrink-0 font-extrabold w-24">
                          <span className="text-[10px] block opacity-85 leading-none uppercase">Periode</span>
                          <span className="text-xs block mt-1 tracking-tight whitespace-nowrap leading-none">{hist.month}</span>
                        </div>

                        <div>
                          <span className="text-[10px] font-black tracking-wider text-slate-500 uppercase">Skenario Aktif</span>
                          <h4 className="font-bold text-bases text-white">{hist.scenario}</h4>
                          <span className="text-xs text-slate-400 mt-0.5 block font-medium">Rekomendasi Utama: <strong className="text-emerald-400 font-bold">{hist.bestLoc}</strong></span>
                        </div>
                      </div>

                      <div className="flex gap-2.5 shrink-0 self-end sm:self-center">
                        <button
                          onClick={() => {
                            addToast(`Detils skenario periode ${hist.month} berhasil ditrigger`, 'info');
                          }}
                          className="text-[11px] font-bold py-1.5 px-3 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-300 cursor-pointer"
                        >
                          Lihat Detail
                        </button>
                        <button
                          onClick={() => {
                            addToast(`Skenario "${hist.scenario}" berhasil dipasang ulang ke konsol!`, 'success');
                            if (hist.id === 'H2') {
                              applyPreset('lahan');
                            } else if (hist.id === 'H3') {
                              applyPreset('akses');
                            } else {
                              applyPreset('default');
                            }
                          }}
                          className="text-[11px] font-bold py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer"
                        >
                          Gunakan Ulang
                        </button>
                        <button
                          onClick={() => {
                            setHistoryList(prev => prev.filter(h => h.id !== hist.id));
                            addToast(`Riwayat ${hist.month} sukses dihapus dari penyimpanan lokal`, 'warning');
                          }}
                          className="p-1.5 rounded-lg border border-slate-800 hover:border-red-500 hover:text-red-400 text-slate-500 cursor-pointer"
                          title="Hapus riwayat"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Export Laporan View */}
            {activeTab === 'export' && (
              <div className="space-y-6">
                {/* Header overview card */}
                <div className={`p-6 rounded-3xl border text-left flex flex-col relative ${
                  darkMode ? 'bg-slate-950/30 border-slate-800' : 'bg-white/80 border-slate-200'
                }`}>
                  <h3 className="font-bold text-lg">Dokumen Cetak & Export Laporan Hasil SPK</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-4xl">
                    Unduh risalah keputusan spasial penentuan titik bank sampah Desa Purwosari. Laporan siap dicetak sebagai dokumen administratif lampiran pendataan Badan Permusyawaratan Desa (BPD).
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                  {/* Print preview parameters container */}
                  <div className={`lg:col-span-3 rounded-3xl border text-left p-8 text-black ${
                    darkMode ? 'bg-white' : 'bg-slate-50 border-slate-200'
                  }`}>
                    {/* Official Letterhead (Kop Surat) representation */}
                    <div className="text-center border-b-2 border-black pb-4 mb-6">
                      <h4 className="font-black text-xs uppercase tracking-widest text-slate-500 leading-none">Pemerintah Kabupaten Purwosari</h4>
                      <h3 className="font-black text-base uppercase mt-1 tracking-tight text-slate-900 leading-none">Kantor Kepala Desa Purwosari</h3>
                      <p className="text-[10px] mt-1 text-slate-500 tracking-wider">Jl. Slamet Raya No.01, Purwosari Telp (0281) 123456</p>
                    </div>

                    <div className="space-y-4 font-sans text-xs">
                      <div className="flex justify-between font-bold">
                        <span>Hal: Rekomendasi Lokasi Bank Sampah SMART</span>
                        <span>Tanggal: 23 Mei 2026</span>
                      </div>

                      <p className="leading-relaxed">
                        Menindaklanjuti hasil analisis spasial menggunakan model evaluasi multikriteria SMART, bersama ini dilampirkan urutan prioritas kelayakan pembangunan kompleks fisik fasilitas pengolahan sampah/bank sampah terpadu:
                      </p>

                      {/* Summary priority rankings list inside white paper */}
                      <div className="my-4 border border-slate-300 rounded-lg overflow-hidden bg-slate-50">
                        <table className="w-full text-left font-semibold">
                          <thead>
                            <tr className="bg-slate-200 text-slate-700 font-bold border-b border-slate-300 text-[10px]">
                              <th className="p-2.5 text-center">Rank</th>
                              <th className="p-2.5">Nama Lokasi Sektor</th>
                              <th className="p-2.5 text-right">Skor Kelayakan SMART</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {smartAnalysis.rankedResults.map((res, index) => (
                              <tr key={res.id}>
                                <td className="p-2.5 text-center font-bold text-slate-800">#{index + 1}</td>
                                <td className="p-2.5 text-slate-900 text-[11.5px]">{res.name} ({res.id})</td>
                                <td className="p-2.5 text-right font-black text-emerald-700">{(res.finalScore || 0).toFixed(4)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Custom dynamic summary based on current values */}
                      <p className="leading-relaxed">
                        Berdasarkan bobot penilai kriteria saat ini, lokasi yang direkomendasikan utama adalah <strong className="text-black font-black uppercase underline">{smartAnalysis.rankedResults[0]?.name}</strong> dengan raihan skor tertinggi senilai <strong className="text-black">{(smartAnalysis.rankedResults[0]?.finalScore ?? 0).toFixed(4)}</strong>, didukung kriteria dominan berupa aspek kemudahan akses jalan serta kepadatan penduduk lingkungan sasaran potensial nasabah aktif.
                      </p>

                      {/* Signature simulation */}
                      <div className="mt-8 pt-8 flex justify-end">
                        <div className="text-center w-52 border-t border-slate-300 pt-1.5 shrink-0 font-medium">
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-none">Disetujui Oleh</p>
                          <h5 className="font-extrabold text-sm text-slate-900 mt-2">Kepala Desa Purwosari</h5>
                          <div className="h-12"></div>
                          <p className="font-bold underline text-slate-900 text-xs text-center">H. Djojo Soekarto, M.Pd</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar actions for export options */}
                  <div className="lg:col-span-1 space-y-4">
                    {[
                      { text: 'Unduh Dokumen PDF', icon: FileText, desc: 'Generate official formatted PDF file', type: 'success' },
                      { text: 'Unduh Excel Spreadsheet', icon: FileSpreadsheet, desc: 'Excel table format calculation raw data', type: 'info' },
                      { text: 'Cetak Laporan', icon: Printer, desc: 'Trigger printer friendly utility mode', type: 'success' },
                    ].map((exp, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          addToast("Laporan berhasil disiapkan! Mengunduh...", 'success');
                        }}
                        className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg cursor-pointer ${
                          darkMode ? 'bg-slate-950/40 border-slate-800 hover:border-emerald-500/20' : 'bg-white hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`p-2 rounded-xl text-emerald-400 bg-emerald-500/10`}>
                            <exp.icon size={16} />
                          </div>
                          <span className="text-xs font-black tracking-tight">{exp.text}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-tight">{exp.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* --- REUSABLE MODALS AND SLIDE OVERLAY --- */}

      {/* View Detail Modal */}
      {selectedAltDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className={`w-full max-w-lg rounded-3xl p-6 border text-left flex flex-col bg-slate-950 ${darkMode ? 'border-slate-800' : 'border-slate-300'}`}>
            <div className="flex justify-between items-start pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{selectedAltDetail.id}</span>
                <h3 className="font-extrabold text-lg text-white">{selectedAltDetail.name}</h3>
              </div>
              <button
                onClick={() => setSelectedAltDetail(null)}
                className="p-1 px-2 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-300 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 my-5 text-sm">
              <p className="text-slate-300 leading-relaxed leading-normal">{selectedAltDetail.description}</p>
              
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-black text-emerald-400 tracking-wider uppercase mb-1">Daftar Nilai Kriteria</h4>
                {criteria.map(c => {
                  const val = selectedAltDetail.scores[c.id];
                  const ruleObj = scaleRulesList.find(r => r.id === c.id)?.rules.find(rule => rule.value === val);
                  return (
                    <div key={c.id} className="flex justify-between items-start gap-1 text-xs">
                      <span className="text-slate-400 font-medium truncate max-w-[150px]">{c.name}:</span>
                      <div className="text-right">
                        <span className="font-bold text-emerald-400">{val} / 5</span>
                        <span className="block text-[9.5px] text-slate-500">{ruleObj ? ruleObj.label : ''} ({ruleObj?.desc.split(' (')[0]})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
               onClick={() => setSelectedAltDetail(null)}
               className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-xl text-xs font-black tracking-tight cursor-pointer"
            >
              Selesai & Tutup Detail
            </button>
          </div>
        </div>
      )}

      {/* Edit Values Modal */}
      {editingAlternative && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl p-6 border text-left flex flex-col bg-slate-950 border-slate-800">
            <div className="flex justify-between items-start pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Model Simulasi Lapangan</span>
                <h3 className="font-extrabold text-base text-white">Edit Nilai Alternatif: {editingAlternative.name}</h3>
              </div>
              <button
                onClick={() => setEditingAlternative(null)}
                className="p-1 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-300 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 my-5 overflow-y-auto max-h-[350px] pr-2">
              {criteria.map((c) => {
                const currentScore = editingAlternative.scores[c.id] || 3;
                return (
                  <div key={c.id} className="p-3.5 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="text-[9px] font-black uppercase text-slate-500 mr-2">{c.id} / {c.type}</span>
                        <label className="font-bold text-slate-200">{c.name}</label>
                      </div>
                      <span className="font-black text-sm text-emerald-400">{currentScore} <span className="text-[10px] text-slate-400">/ 5</span></span>
                    </div>

                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          onClick={() => {
                            setEditingAlternative(prev => {
                              if (!prev) return null;
                              return {
                                ...prev,
                                scores: { ...prev.scores, [c.id]: val }
                              };
                            });
                          }}
                          className={`flex-1 py-1.5 rounded-xl font-bold text-xs border transition-colors cursor-pointer ${
                            currentScore === val
                              ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setEditingAlternative(null)}
                className="flex-1 border border-slate-800 text-slate-300 py-3 rounded-xl text-xs font-bold hover:bg-slate-900 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setAlternatives(prev => prev.map(alt => alt.id === editingAlternative.id ? editingAlternative : alt));
                  setEditingAlternative(null);
                  addToast(`Nilai alternatif ${editingAlternative.id} berhasil disimulasikan dan seluruh tab terhitung otomatis!`, 'success');
                }}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-3 rounded-xl text-xs font-black tracking-tight cursor-pointer"
              >
                Simpan & Rekalkulasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
