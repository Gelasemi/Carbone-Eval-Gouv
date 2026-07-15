import React, { useState } from "react";
import { CountryProfile, COUNTRY_PRESETS } from "../types";
import { LanguageCode, getTranslation } from "../translations";
import { Gauge, Flame, Zap, Truck, ShieldAlert, ShieldCheck, HelpCircle, Trees, Waves, Search, Globe, RefreshCw, Check } from "lucide-react";

interface NationalBalanceProps {
  currentLang: LanguageCode;
  profile: CountryProfile;
  onChange: (updated: CountryProfile) => void;
  additionalSinks: {
    mangroves: number; // MtCO2/year
    soils: number;     // MtCO2/year
  };
  setAdditionalSinks: React.Dispatch<React.SetStateAction<{ mangroves: number; soils: number }>>;
}

export default function NationalBalance({
  currentLang,
  profile,
  onChange,
  additionalSinks,
  setAdditionalSinks,
}: NationalBalanceProps) {
  const t = (key: string, params?: Record<string, string>) => getTranslation(currentLang, key, params);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = COUNTRY_PRESETS.find(p => p.name === e.target.value);
    if (selected) {
      onChange({ ...selected });
      setStatusMessage({
        type: "success",
        text: t("success_load_preset", { name: selected.name })
      });
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const handleSearchCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/satellite-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countryName: searchTerm.trim() }),
      });

      if (!response.ok) {
        throw new Error("Impossible de joindre la base satellitaire.");
      }

      const result = await response.json();
      if (result.data) {
        const data = result.data;
        const newProfile: CountryProfile = {
          name: data.name,
          forestAreaHectares: data.forestAreaHectares,
          averageCaptureRate: data.averageCaptureRate,
          emissionsScope1: data.emissionsScope1,
          emissionsScope2: data.emissionsScope2,
          emissionsScope3: data.emissionsScope3,
          eligiblePercentage: data.eligiblePercentage,
          carbonPrice: data.carbonPrice,
        };

        onChange(newProfile);
        setSearchTerm("");
        setStatusMessage({
          type: "success",
          text: t("success_satellite_data", { name: data.name })
        });
        setTimeout(() => setStatusMessage(null), 6000);
      } else {
        throw new Error("Aucun profil forestier détecté pour ce nom.");
      }
    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: "error",
        text: t("error_satellite_data", { name: searchTerm })
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSliderChange = (field: keyof CountryProfile, value: number) => {
    onChange({
      ...profile,
      [field]: value,
    });
  };

  const totalEmissions = profile.emissionsScope1 + profile.emissionsScope2 + profile.emissionsScope3;
  const forestAbsorption = (profile.forestAreaHectares * profile.averageCaptureRate) / 1000000; // in MtCO2
  const totalAbsorption = forestAbsorption + additionalSinks.mangroves + additionalSinks.soils;
  const netBalance = totalEmissions - totalAbsorption;
  const isPuitsNet = netBalance < 0;

  return (
    <div className="space-y-6">
      
      {/* Country Select & Info Preset Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Quick Preset Selector */}
          <div className="space-y-1.5 flex-1 max-w-md">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t("select_preset_title")}
            </label>
            <div className="flex items-center gap-2">
              <select
                value={profile.name}
                onChange={handlePresetChange}
                className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-sm font-bold py-2.5 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700 cursor-pointer"
              >
                {COUNTRY_PRESETS.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
                {!COUNTRY_PRESETS.some(p => p.name === profile.name) && (
                  <option value={profile.name}>
                    {profile.name} (Données Satellitaires)
                  </option>
                )}
                <option value="Personnalisé">Profil Personnalisé...</option>
              </select>
            </div>
          </div>

          {/* Search any country via satellite integration */}
          <div className="space-y-1.5 flex-1 max-w-lg">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t("search_country_title")}
            </label>
            <form onSubmit={handleSearchCountry} className="flex gap-2">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={t("search_placeholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-xs py-2.5 pl-9 pr-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700 font-medium"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white text-xs font-bold px-4 rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                {t("load_btn")}
              </button>
            </form>
          </div>

          {/* Sizing indicators */}
          <div className="text-right shrink-0 bg-slate-50 border border-slate-100 p-3 rounded-xl min-w-[200px]">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">
              {t("zone")} : {profile.name}
            </p>
            <p className="text-lg font-black text-green-700 font-sans mt-0.5">
              {profile.forestAreaHectares.toLocaleString("fr-FR")} <span className="text-xs font-normal text-slate-500">{t("hectares")}</span>
            </p>
          </div>

        </div>

        {/* Status Alert Banner */}
        {statusMessage && (
          <div className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 border transition-all ${
            statusMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}>
            {statusMessage.type === "success" ? (
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
        )}

      </div>


      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Emissions & Sinks Sliders (8 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Section 1: Émissions de GES (Scopes 1, 2, 3) */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Flame className="h-5 w-5 text-rose-500" />
              <h2 className="text-base font-bold text-slate-800">
                Émissions Annuelles de Gaz à Effet de Serre (GES)
              </h2>
            </div>

            <div className="space-y-4">
              {/* Scope 1 */}
              <div>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-rose-400" />
                    Scope 1 : Émissions Directes
                  </span>
                  <span className="font-mono bg-rose-50 text-rose-700 px-2 py-0.5 rounded font-bold">
                    {profile.emissionsScope1.toFixed(1)} MtCO₂/an
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={profile.name === "Brésil (Amazonie)" ? "800" : "300"}
                  step="0.5"
                  value={profile.emissionsScope1}
                  onChange={(e) => handleSliderChange("emissionsScope1", parseFloat(e.target.value))}
                  className="w-full accent-rose-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Carburants consommés par l'industrie, chaudières, transports internes, déforestation.
                </p>
              </div>

              {/* Scope 2 */}
              <div>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-amber-500" />
                    Scope 2 : Émissions Indirectes (Électricité)
                  </span>
                  <span className="font-mono bg-amber-50 text-amber-700 px-2 py-0.5 rounded font-bold">
                    {profile.emissionsScope2.toFixed(1)} MtCO₂/an
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={profile.name === "Brésil (Amazonie)" ? "250" : "150"}
                  step="0.5"
                  value={profile.emissionsScope2}
                  onChange={(e) => handleSliderChange("emissionsScope2", parseFloat(e.target.value))}
                  className="w-full accent-amber-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Émissions associées à l'électricité, au réseau d'énergie, vapeur ou chaleur importée.
                </p>
              </div>

              {/* Scope 3 */}
              <div>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-purple-500" />
                    Scope 3 : Autres Émissions Indirectes
                  </span>
                  <span className="font-mono bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-bold">
                    {profile.emissionsScope3.toFixed(1)} MtCO₂/an
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={profile.name === "Brésil (Amazonie)" ? "600" : "250"}
                  step="0.5"
                  value={profile.emissionsScope3}
                  onChange={(e) => handleSliderChange("emissionsScope3", parseFloat(e.target.value))}
                  className="w-full accent-purple-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Chaîne d'approvisionnement globale, fret routier/aérien, sous-traitance, cycle de vie des produits exportés.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex justify-between items-center text-sm">
              <span className="font-bold text-slate-600">Total Émissions Nationales :</span>
              <span className="font-mono text-base font-black text-rose-600">{totalEmissions.toFixed(1)} MtCO₂e/an</span>
            </div>
          </div>

          {/* Section 2: Puits de Carbone Naturels (Absorption) */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Trees className="h-5 w-5 text-green-700" />
              <h2 className="text-base font-bold text-slate-800">
                Puits de Carbone Naturels & Absorption (Séquestration)
              </h2>
            </div>

            <div className="space-y-4">
              {/* Forest Area */}
              <div>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Trees className="h-4 w-4 text-green-600" />
                    Superficie Forestière Active
                  </span>
                  <span className="font-mono bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">
                    {profile.forestAreaHectares.toLocaleString("fr-FR")} Hectares
                  </span>
                </div>
                <input
                  type="range"
                  min="100000"
                  max={profile.name === "Brésil (Amazonie)" ? "600000000" : "200000000"}
                  step="100000"
                  value={profile.forestAreaHectares}
                  onChange={(e) => handleSliderChange("forestAreaHectares", parseInt(e.target.value))}
                  className="w-full accent-green-700 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Surface forestière gérée sous couverture continue capable de séquestration de biomasse nette.
                </p>
              </div>

              {/* Average Capture Rate */}
              <div>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Gauge className="h-4 w-4 text-green-600" />
                    Taux d'Absorption Moyen des Forêts
                  </span>
                  <span className="font-mono bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">
                    {profile.averageCaptureRate.toFixed(1)} tCO₂/ha/an
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="0.1"
                  value={profile.averageCaptureRate}
                  onChange={(e) => handleSliderChange("averageCaptureRate", parseFloat(e.target.value))}
                  className="w-full accent-green-700 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Moyenne pondérée d'absorption nette. Les forêts tropicales humides du Congo et d'Amazonie oscillent entre 6 et 9 tCO₂/ha/an.
                </p>
              </div>

              {/* Additional Sinks Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-semibold text-slate-600 flex items-center gap-1">
                      <Waves className="h-3.5 w-3.5 text-cyan-500" />
                      Mangroves Côtières
                    </span>
                    <span className="font-mono bg-cyan-50 text-cyan-700 px-1 rounded font-bold text-xs">
                      {additionalSinks.mangroves.toFixed(1)} MtCO₂/an
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="0.5"
                    value={additionalSinks.mangroves}
                    onChange={(e) => setAdditionalSinks({ ...additionalSinks, mangroves: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-semibold text-slate-600 flex items-center gap-1">
                      <Gauge className="h-3.5 w-3.5 text-amber-600" />
                      Carbone des Sols & Agro-systèmes
                    </span>
                    <span className="font-mono bg-amber-50 text-amber-700 px-1 rounded font-bold text-xs">
                      {additionalSinks.soils.toFixed(1)} MtCO₂/an
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="0.5"
                    value={additionalSinks.soils}
                    onChange={(e) => setAdditionalSinks({ ...additionalSinks, soils: parseFloat(e.target.value) })}
                    className="w-full accent-amber-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-xl p-3 border border-green-100 flex justify-between items-center text-sm">
              <span className="font-bold text-green-800">Total Absorption Cumulée :</span>
              <span className="font-mono text-base font-black text-green-700">-{totalAbsorption.toFixed(1)} MtCO₂/an</span>
            </div>
          </div>

        </div>

        {/* Right Side: The Balance Scorecard (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md h-full flex flex-col justify-between border border-slate-800">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-xs uppercase tracking-widest font-mono">
                  Bilan Net National
                </span>
                <span className="bg-slate-800 text-slate-300 text-xs font-mono px-2 py-0.5 rounded border border-slate-700">
                  Flux Annuel
                </span>
              </div>

              {/* Big Number */}
              <div className="py-4 text-center border-y border-slate-800/80 my-2">
                <p className="text-sm text-slate-400">Émissions Nettes Équivalentes</p>
                <h3 className={`text-5xl font-black tracking-tight mt-1 font-mono ${isPuitsNet ? "text-emerald-400" : "text-rose-400"}`}>
                  {isPuitsNet ? "" : "+"}
                  {netBalance.toFixed(2)}
                </h3>
                <p className="text-xs text-slate-400 mt-1 uppercase font-semibold">
                  Millions de tonnes (MtCO₂/an)
                </p>
              </div>

              {/* Diagnostic Card */}
              <div className={`p-4 rounded-xl flex items-start gap-3 border ${
                isPuitsNet 
                  ? "bg-green-950/40 border-green-500/30 text-green-100" 
                  : "bg-rose-950/40 border-rose-500/30 text-rose-100"
              }`}>
                {isPuitsNet ? (
                  <ShieldCheck className="h-6 w-6 text-green-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="font-bold text-sm">
                    {isPuitsNet ? "Statut : Puits de Carbone Net" : "Statut : Émetteur Net de CO₂"}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {isPuitsNet 
                      ? `Le pays séquestre annuellement ${Math.abs(netBalance).toFixed(1)} MtCO₂ de plus qu'il n'en émet dans l'atmosphère. Ce capital naturel offre des opportunités majeures de monétisation sur les marchés de crédit carbone internationaux (REDD+).`
                      : `Le pays émet ${netBalance.toFixed(1)} MtCO₂ de plus qu'il n'en absorbe. Pour atteindre la neutralité carbone, les politiques gouvernementales doivent intensifier la décarbonation industrielle et accroître la préservation forestière.`}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick visual balance bar */}
            <div className="space-y-3 pt-6">
              <div className="text-xs text-slate-400 flex justify-between">
                <span>Émissions ({totalEmissions.toFixed(0)} Mt)</span>
                <span>Absorption ({totalAbsorption.toFixed(0)} Mt)</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
                <div 
                  className="bg-rose-500 transition-all duration-300"
                  style={{ width: `${(totalEmissions / (totalEmissions + totalAbsorption || 1)) * 100}%` }}
                />
                <div 
                  className="bg-green-600 transition-all duration-300"
                  style={{ width: `${(totalAbsorption / (totalEmissions + totalAbsorption || 1)) * 100}%` }}
                />
              </div>

              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-[11px] text-slate-300 font-mono">
                <div className="flex items-center gap-1.5">
                  <Trees className="h-3.5 w-3.5 text-green-400" />
                  <span>Contribution Forêt :</span>
                </div>
                <span className="text-green-400 font-bold">{((forestAbsorption / totalAbsorption) * 100 || 0).toFixed(0)}% du puits</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
