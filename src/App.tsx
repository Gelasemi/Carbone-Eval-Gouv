import { useState, useMemo } from "react";
import { CountryProfile, COUNTRY_PRESETS, TreeSample } from "./types";
import { calculateTreeCarbon, generateId } from "./utils";
import Header from "./components/Header";
import NationalBalance from "./components/NationalBalance";
import TreeCalculator from "./components/TreeCalculator";
import EconomicValuation from "./components/EconomicValuation";
import AIReportView from "./components/AIReportView";
import SatelliteRadar from "./components/SatelliteRadar";
import { LanguageCode, getTranslation } from "./translations";
import { Globe, Trees, Coins, Sparkles, BookOpen, ChevronRight, Gauge, Radar } from "lucide-react";

export default function App() {
  const [lang, setLang] = useState<LanguageCode>("fr");
  const t = (key: string, params?: Record<string, string>) => getTranslation(lang, key, params);

  const [profile, setProfile] = useState<CountryProfile>({ ...COUNTRY_PRESETS[0] }); // Starts with Cameroon preset
  const [additionalSinks, setAdditionalSinks] = useState({
    mangroves: 8.0, // MtCO2/year default
    soils: 12.0,     // MtCO2/year default
  });

  // Pre-populate with 3 beautiful, realistic tree inventory samples to avoid an empty dashboard on first load
  const [selectedTrees, setSelectedTrees] = useState<TreeSample[]>(() => {
    const t1 = calculateTreeCarbon(40, 25, 0.37); // Ayous
    const t2 = calculateTreeCarbon(60, 32, 0.64); // Iroko
    const t3 = calculateTreeCarbon(75, 35, 0.69); // Sapelli

    return [
      {
        id: "ay-01",
        species: "Ayous (Triplochiton scleroxylon)",
        dbh: 40,
        height: 25,
        woodDensity: 0.37,
        agb: t1.agb,
        rootBiomass: t1.rootBiomass,
        totalBiomass: t1.totalBiomass,
        carbonStock: t1.carbonStock,
        co2Equivalent: t1.co2Equivalent,
      },
      {
        id: "ir-02",
        species: "Iroko (Milicia excelsa)",
        dbh: 60,
        height: 32,
        woodDensity: 0.64,
        agb: t2.agb,
        rootBiomass: t2.rootBiomass,
        totalBiomass: t2.totalBiomass,
        carbonStock: t2.carbonStock,
        co2Equivalent: t2.co2Equivalent,
      },
      {
        id: "sp-03",
        species: "Sapelli (Entandrophragma cylindricum)",
        dbh: 75,
        height: 35,
        woodDensity: 0.69,
        agb: t3.agb,
        rootBiomass: t3.rootBiomass,
        totalBiomass: t3.totalBiomass,
        carbonStock: t3.carbonStock,
        co2Equivalent: t3.co2Equivalent,
      },
    ];
  });

  const [activeTab, setActiveTab] = useState<"balance" | "trees" | "finance" | "report" | "satellite">("balance");

  // Overall Global Calculations across all tabs
  const forestAbsorption = (profile.forestAreaHectares * profile.averageCaptureRate) / 1000000; // MtCO2/year
  const totalAbsorption = forestAbsorption + additionalSinks.mangroves + additionalSinks.soils;
  const totalEmissions = profile.emissionsScope1 + profile.emissionsScope2 + profile.emissionsScope3;
  const netBalance = totalEmissions - totalAbsorption;
  const eligibleVolume = (totalAbsorption * profile.eligiblePercentage) / 100;
  const annualRevenuesM = eligibleVolume * profile.carbonPrice;

  return (
    <div id="app-root" className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-16 flex flex-col">
      
      {/* Portal Header */}
      <Header currentLang={lang} onLangChange={setLang} />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Top Floating National Summary Card */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="border-r border-slate-150 last:border-0 pr-4 last:pr-0">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">
              {t("active_country")}
            </span>
            <span className="text-lg font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <Globe className="h-4 w-4 text-green-700 shrink-0" />
              {profile.name}
            </span>
          </div>

          <div className="border-r border-slate-150 last:border-0 pr-4 last:pr-0">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">
              {t("net_balance")}
            </span>
            <span className={`text-lg font-mono font-bold block mt-0.5 ${netBalance < 0 ? "text-green-700" : "text-rose-600"}`}>
              {netBalance < 0 ? "" : "+"}
              {netBalance.toFixed(1)} MtCO₂/an
            </span>
          </div>

          <div className="border-r border-slate-150 last:border-0 pr-4 last:pr-0">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">
              {t("eligible_volume")}
            </span>
            <span className="text-lg font-mono font-bold text-slate-800 block mt-0.5">
              {eligibleVolume.toFixed(1)} MtCO₂
            </span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">
              {t("estimated_gains")}
            </span>
            <span className="text-lg font-mono font-bold text-amber-600 block mt-0.5">
              {annualRevenuesM.toFixed(1)}M USD/an
            </span>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="flex bg-slate-200/80 p-1 rounded-xl gap-1 border border-slate-300 shadow-sm">
          
          <button
            type="button"
            onClick={() => setActiveTab("balance")}
            className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "balance"
                ? "bg-white text-slate-950 shadow-sm border border-slate-300/50 scale-[1.01]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Gauge className="h-4 w-4 text-green-700" />
            <span className="hidden sm:inline font-bold">{t("tab_balance")}</span>
            <span className="sm:hidden">{t("tab_balance_short")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("trees")}
            className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "trees"
                ? "bg-white text-slate-950 shadow-sm border border-slate-300/50 scale-[1.01]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Trees className="h-4 w-4 text-green-700" />
            <span className="hidden sm:inline font-bold">{t("tab_trees")}</span>
            <span className="sm:hidden">{t("tab_trees_short")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("finance")}
            className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "finance"
                ? "bg-white text-slate-950 shadow-sm border border-slate-300/50 scale-[1.01]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Coins className="h-4 w-4 text-green-700" />
            <span className="hidden sm:inline font-bold">{t("tab_finance")}</span>
            <span className="sm:hidden">{t("tab_finance_short")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("report")}
            className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "report"
                ? "bg-white text-slate-950 shadow-sm border border-slate-300/50 scale-[1.01]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Sparkles className="h-4 w-4 text-green-700" />
            <span className="hidden sm:inline font-bold">{t("tab_report")}</span>
            <span className="sm:hidden">{t("tab_report_short")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("satellite")}
            className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "satellite"
                ? "bg-white text-slate-950 shadow-sm border border-slate-300/50 scale-[1.01]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Radar className="h-4 w-4 text-green-700 font-bold" />
            <span className="hidden sm:inline font-bold">{t("tab_satellite")}</span>
            <span className="sm:hidden">{t("tab_satellite_short")}</span>
          </button>

        </div>

        {/* Tab Contents */}
        <div className="transition-all duration-300">
          {activeTab === "balance" && (
            <NationalBalance
              currentLang={lang}
              profile={profile}
              onChange={setProfile}
              additionalSinks={additionalSinks}
              setAdditionalSinks={setAdditionalSinks}
            />
          )}

          {activeTab === "trees" && (
            <TreeCalculator
              currentLang={lang}
              selectedTrees={selectedTrees}
              setSelectedTrees={setSelectedTrees}
            />
          )}

          {activeTab === "finance" && (
            <EconomicValuation
              currentLang={lang}
              profile={profile}
              onChange={setProfile}
              additionalSinks={additionalSinks}
            />
          )}

          {activeTab === "report" && (
            <AIReportView
              currentLang={lang}
              profile={profile}
              selectedTrees={selectedTrees}
              additionalSinks={additionalSinks}
            />
          )}

          {activeTab === "satellite" && (
            <SatelliteRadar
              currentLang={lang}
              profile={profile}
              onApplyProfile={setProfile}
            />
          )}
        </div>

        {/* M&G Consulting Expert Note Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 items-start">
          <div className="bg-green-50 p-3 rounded-xl text-green-700 border border-green-100 shrink-0">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              {t("footer_note_title")}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t("footer_note_desc")}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-green-700 font-bold mt-2">
              <span className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                Bilan Carbone® & GHG Protocol
              </span>
              <span className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                Scopes 1, 2, 3 intégrés
              </span>
              <span className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                Équations allométriques Chave (2014)
              </span>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

