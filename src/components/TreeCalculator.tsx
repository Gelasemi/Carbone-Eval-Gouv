import React, { useState, useMemo } from "react";
import { TreeSample, WOOD_SPECIES_PRESETS, SpeciesInfo } from "../types";
import { LanguageCode } from "../translations";
import { calculateTreeCarbon, generateId } from "../utils";
import { Calculator, Plus, Trash2, HelpCircle, Layers, Trees } from "lucide-react";

interface TreeCalculatorProps {
  currentLang: LanguageCode;
  selectedTrees: TreeSample[];
  setSelectedTrees: React.Dispatch<React.SetStateAction<TreeSample[]>>;
}

const TREE_LOCAL_TEXTS = {
  fr: {
    title: "Modélisation Allométrique Individuelle (Chave et al. 2014)",
    step1: "1. Essence de l'Arbre & Densité du Bois (ρ)",
    custom_density_label: "Densité Spécifique du Bois",
    step2: "2. Diamètre à Hauteur de Poitrine (DHP / DBH)",
    step2_sub: "Mesuré standardisé à 1,30 m du sol sur le tronc principal.",
    step3: "3. Hauteur Totale de l'Arbre (H)",
    step3_sub: "Hauteur mesurée de la base au sommet de la couronne forestière.",
    add_btn: "Ajouter à l'Échantillon National",
    visual_2d: "Visualisation 2D",
    calc_co2: "CO₂ Équivalent Stocké",
    calc_co2_sub: "Calculé d'après Chave",
    biomass_title: "Biomasse Estimée",
    aboveground: "Aérienne (AGB)",
    belowground: "Racinaire",
    density_label: "Autre / Densité Personnalisée..."
  },
  en: {
    title: "Individual Allometric Modeling (Chave et al. 2014)",
    step1: "1. Tree Species & Wood Density (ρ)",
    custom_density_label: "Specific Wood Density",
    step2: "2. Diameter at Breast Height (DBH)",
    step2_sub: "Measured standardized at 1.30 m from the ground on the main trunk.",
    step3: "3. Total Tree Height (H)",
    step3_sub: "Height measured from the base to the top of the canopy.",
    add_btn: "Add to National Sample",
    visual_2d: "2D Visualization",
    calc_co2: "CO₂ Equivalent Stored",
    calc_co2_sub: "Calculated from Chave",
    biomass_title: "Estimated Biomass",
    aboveground: "Aboveground (AGB)",
    belowground: "Root/Belowground",
    density_label: "Other / Custom Density..."
  },
  pt: {
    title: "Modelagem Alométrica Individual (Chave et al. 2014)",
    step1: "1. Espécie de Árvore e Densidade da Madeira (ρ)",
    custom_density_label: "Densidade Específica de Madeira",
    step2: "2. Diâmetro à Altura do Peito (DAP / DBH)",
    step2_sub: "Medido padronizado a 1,30 m do solo no tronco principal.",
    step3: "3. Altura Total da Árvore (H)",
    step3_sub: "Altura medida da base ao topo da copa da floresta.",
    add_btn: "Adicionar à Amostra Nacional",
    visual_2d: "Visualização 2D",
    calc_co2: "Equivalente de CO₂ Armazenado",
    calc_co2_sub: "Calculado a partir de Chave",
    biomass_title: "Biomassa Estimada",
    aboveground: "Aérea (AGB)",
    belowground: "Radicular/Abaixo do solo",
    density_label: "Outro / Densidade Personalizada..."
  },
  zh: {
    title: "个人异速生长建模 (Chave et al. 2014)",
    step1: "1. 树种与木材密度 (ρ)",
    custom_density_label: "特定木材密度",
    step2: "2. 胸径 (DBH)",
    step2_sub: "在主干上距离地面 1.30 米处测量的标准化数据。",
    step3: "3. 树木总高度 (H)",
    step3_sub: "从树基到树冠顶端测量的树木高度。",
    add_btn: "添加到国家样本中",
    visual_2d: "2D 视觉效果",
    calc_co2: "储存的等效二氧化碳 (CO₂)",
    calc_co2_sub: "根据 Chave 公式计算",
    biomass_title: "估计生物量",
    aboveground: "地上 (AGB)",
    belowground: "地下/根系",
    density_label: "其他 / 自定义密度..."
  },
  ja: {
    title: "個体アロメトリックモデリング (Chave et al. 2014)",
    step1: "1. 樹種と木材密度 (ρ)",
    custom_density_label: "特定の木材密度",
    step2: "2. 胸高直径 (DBH)",
    step2_sub: "主幹の地面から1.30mの標準位置で測定されます。",
    step3: "3. 樹高 (H)",
    step3_sub: "根元から樹冠の最上部までの高さ。",
    add_btn: "国家サンプルに追加",
    visual_2d: "2D 視覚化",
    calc_co2: "CO₂換算貯留量",
    calc_co2_sub: "Chave等による計算",
    biomass_title: "推定バイオマス",
    aboveground: "地上部 (AGB)",
    belowground: "地下部・根系",
    density_label: "その他 / カスタム密度..."
  },
  ko: {
    title: "개별 이속 성장 모델링 (Chave et al. 2014)",
    step1: "1. 나무 수종 및 목재 밀도 (ρ)",
    custom_density_label: "목재 밀도",
    step2: "2. 흉고직경 (DBH)",
    step2_sub: "주줄기의 지상 1.30m 높이에서 표준 측정됩니다.",
    step3: "3. 총 나무 높이 (H)",
    step3_sub: "나무 밑동부터 나무 꼭대기까지 측정한 높이.",
    add_btn: "국가 샘플에 추가",
    visual_2d: "2D 시각화",
    calc_co2: "CO₂ 등가 저장량",
    calc_co2_sub: "Chave 공식에 기반함",
    biomass_title: "추정 바이오매스",
    aboveground: "지상 (AGB)",
    belowground: "지하/뿌리",
    density_label: "기타 / 사용자 정의 밀도..."
  },
  sw: {
    title: "Uundaji wa Allometric wa Mti Mmoja (Chave et al. 2014)",
    step1: "1. Aina ya Mti na Msongamano wa Mbao (ρ)",
    custom_density_label: "Msongamano Maalum wa Mbao",
    step2: "2. Kipenyo cha Mti (DBH)",
    step2_sub: "Imepimwa kwa kiwango cha mita 1.30 kutoka ardhini kwenye shina kuu.",
    step3: "3. Urefu wa Mti mzima (H)",
    step3_sub: "Urefu uliopimwa kutoka chini hadi juu ya mti.",
    add_btn: "Ongeza kwenye Sampuli ya Taifa",
    visual_2d: "Picha ya 2D",
    calc_co2: "Kiasi cha CO₂ Kilichohifadhiwa",
    calc_co2_sub: "Imehesabiwa kwa kutumia Chave",
    biomass_title: "Makadirio ya Biomass",
    aboveground: "Juu ya Ardhi (AGB)",
    belowground: "Chini ya Ardhi (Mizizi)",
    density_label: "Nyingine / Msongamano Maalum..."
  },
  mg: {
    title: "Fomba fikajiana ny ala tsirairay (Chave et al. 2014)",
    step1: "1. Karazan-kazo sy ny hakitry ny hazo (ρ)",
    custom_density_label: "Hakitry ny hazo manokana",
    step2: "2. Savaivon'ny vatany (DHP / DBH)",
    step2_sub: "Refesina 1.30 metatra miala amin'ny tany eo amin'ny vatan-kazo.",
    step3: "3. Haavon'ny hazo (H)",
    step3_sub: "Haavo refesina manomboka eo amin'ny fototra ka hatramin'ny tampony.",
    add_btn: "Hampiditra ao amin'ny Santionany Nasionaly",
    visual_2d: "Sary 2D",
    calc_co2: "CO₂ voatahiry",
    calc_co2_sub: "Nokajiana araka ny Chave",
    biomass_title: "Biomasse tombanana",
    aboveground: "Etsy ambony (AGB)",
    belowground: "Racinaire (Faka)",
    density_label: "Hakitry ny hazo hafa..."
  }
};

export default function TreeCalculator({ currentLang, selectedTrees, setSelectedTrees }: TreeCalculatorProps) {
  const texts = TREE_LOCAL_TEXTS[currentLang] || TREE_LOCAL_TEXTS["fr"];
  const getLoc = (key: keyof typeof TREE_LOCAL_TEXTS["fr"]) => texts[key];

  // Input states for the active tree being measured
  const [speciesKey, setSpeciesKey] = useState<string>("ayous");
  const [customDensity, setCustomDensity] = useState<number>(0.5);
  const [dbh, setDbh] = useState<number>(45); // cm
  const [height, setHeight] = useState<number>(25); // meters
  const [treeDensity, setTreeDensity] = useState<number>(200); // trees per hectare

  // Get current species info
  const speciesInfo = useMemo(() => {
    if (speciesKey === "custom") {
      return {
        key: "custom",
        name: currentLang === "mg" ? "Hazo Hafa" : currentLang === "en" ? "Custom Species" : "Espèce Personnalisée",
        scientificName: "N/A",
        woodDensity: customDensity,
        description: currentLang === "mg" ? "Hakitry ny hazo azo ovaina manokana." : currentLang === "en" ? "Density adjustable manually by the user." : "Densité réglable manuellement par l'utilisateur.",
      };
    }
    return WOOD_SPECIES_PRESETS.find((s) => s.key === speciesKey) || WOOD_SPECIES_PRESETS[0];
  }, [speciesKey, customDensity, currentLang]);

  // Live calculation of current tree
  const currentCalc = useMemo(() => {
    return calculateTreeCarbon(dbh, height, speciesInfo.woodDensity);
  }, [dbh, height, speciesInfo.woodDensity]);

  // Handle adding tree to active sample inventory
  const handleAddTree = () => {
    const newTree: TreeSample = {
      id: generateId(),
      species: speciesInfo.name,
      customName: speciesKey === "custom" ? `Perso (Density: ${customDensity})` : undefined,
      dbh,
      height,
      woodDensity: speciesInfo.woodDensity,
      agb: currentCalc.agb,
      rootBiomass: currentCalc.rootBiomass,
      totalBiomass: currentCalc.totalBiomass,
      carbonStock: currentCalc.carbonStock,
      co2Equivalent: currentCalc.co2Equivalent,
    };
    setSelectedTrees((prev) => [newTree, ...prev]);
  };

  const handleRemoveTree = (id: string) => {
    setSelectedTrees((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearInventory = () => {
    setSelectedTrees([]);
  };

  // Inventory averages
  const inventoryStats = useMemo(() => {
    if (selectedTrees.length === 0) return { avgDbh: 0, avgHeight: 0, totalCo2: 0, avgCo2: 0 };
    const total = selectedTrees.reduce(
      (acc, t) => {
        acc.dbh += t.dbh;
        acc.height += t.height;
        acc.co2 += t.co2Equivalent;
        return acc;
      },
      { dbh: 0, height: 0, co2: 0 }
    );
    return {
      avgDbh: total.dbh / selectedTrees.length,
      avgHeight: total.height / selectedTrees.length,
      totalCo2: total.co2,
      avgCo2: total.co2 / selectedTrees.length,
    };
  }, [selectedTrees]);

  // Hectare extrapolation calculations
  const extrapolatedCo2PerHa = useMemo(() => {
    if (selectedTrees.length === 0) {
      // Use current tree calculation as reference if inventory is empty
      return currentCalc.co2Equivalent * treeDensity;
    }
    // Use average of inventory as reference
    return inventoryStats.avgCo2 * treeDensity;
  }, [selectedTrees, inventoryStats, currentCalc, treeDensity]);

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Step Form & Tree Preview (7 cols) */}
        <div className="xl:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-150 pb-3">
            <Calculator className="h-5 w-5 text-green-700" />
            <h2 className="text-base font-bold text-slate-800">
              {getLoc("title")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Tree sliders and input controls (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              
              {/* Species select */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  {getLoc("step1")}
                </label>
                <select
                  value={speciesKey}
                  onChange={(e) => setSpeciesKey(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-sm py-2 px-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-700 cursor-pointer"
                >
                  {WOOD_SPECIES_PRESETS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name} (ρ = {s.woodDensity} g/cm³)
                    </option>
                  ))}
                  <option value="custom">{getLoc("density_label")}</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed italic">
                  {speciesInfo.description}
                </p>
              </div>

              {/* Custom Density slider */}
              {speciesKey === "custom" && (
                <div className="bg-green-50/50 border border-green-100 p-3 rounded-lg space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-green-800">{getLoc("custom_density_label")}</span>
                    <span className="font-mono text-green-700 font-bold">{customDensity.toFixed(2)} g/cm³</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.2"
                    step="0.01"
                    value={customDensity}
                    onChange={(e) => setCustomDensity(parseFloat(e.target.value))}
                    className="w-full accent-green-700 h-1.5 bg-slate-100 rounded"
                  />
                </div>
              )}

              {/* DBH Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  <span>{getLoc("step2")}</span>
                  <span className="font-mono bg-green-50 text-green-700 px-2 py-0.5 rounded text-sm">
                    {dbh} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="150"
                  step="1"
                  value={dbh}
                  onChange={(e) => setDbh(parseInt(e.target.value))}
                  className="w-full accent-green-700 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[10px] text-slate-400">{getLoc("step2_sub")}</span>
              </div>

              {/* Height Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  <span>{getLoc("step3")}</span>
                  <span className="font-mono bg-green-50 text-green-700 px-2 py-0.5 rounded text-sm">
                    {height} m
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  step="1"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value))}
                  className="w-full accent-green-700 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[10px] text-slate-400">{getLoc("step3_sub")}</span>
              </div>

              <button
                type="button"
                onClick={handleAddTree}
                className="w-full mt-2 bg-green-700 hover:bg-green-800 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Plus className="h-4 w-4" />
                {getLoc("add_btn")}
              </button>

            </div>

            {/* Live Tree Preview SVG (5 cols) */}
            <div className="md:col-span-5 bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col items-center justify-between min-h-[250px] relative overflow-hidden">
              <span className="absolute top-2 left-2 text-[10px] font-mono text-slate-400 uppercase">
                Visualisation 2D
              </span>

              {/* SVG Tree Drawing */}
              <div className="w-full flex justify-center items-end h-[180px] mt-4">
                <svg width="120" height="180" viewBox="0 0 120 180" className="overflow-visible">
                  {/* Soil layer */}
                  <line x1="10" y1="170" x2="110" y2="170" stroke="#8d5b4c" strokeWidth="4" strokeLinecap="round" />
                  
                  {/* Roots */}
                  <path d="M 60 170 Q 50 176 40 178 M 60 170 Q 70 176 80 178" stroke="#8d5b4c" strokeWidth="2.5" fill="none" />
                  
                  {/* Trunk width proportional to DBH (max-width scaled), height proportional to tree height (max-height scaled) */}
                  <rect
                    x={60 - Math.min(2 + dbh / 10, 10)}
                    y={170 - Math.min(10 + height * 2.2, 115)}
                    width={Math.min(4 + dbh / 5, 20)}
                    height={Math.min(10 + height * 2.2, 115)}
                    fill="#5c4033"
                    rx="1.5"
                  />
                  
                  {/* Foliage (crown) scaling with wood density (alpha/color shifts green) and height */}
                  <circle
                    cx="60"
                    cy={170 - Math.min(10 + height * 2.2, 115)}
                    r={Math.min(15 + dbh / 6, 32)}
                    fill={speciesInfo.woodDensity > 0.8 ? "#0f5132" : speciesInfo.woodDensity > 0.5 ? "#198754" : "#20c997"}
                    fillOpacity="0.85"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="48"
                    cy={165 - Math.min(10 + height * 2.2, 115)}
                    r={Math.min(10 + dbh / 8, 20)}
                    fill={speciesInfo.woodDensity > 0.8 ? "#146c43" : speciesInfo.woodDensity > 0.5 ? "#146c43" : "#198754"}
                    fillOpacity="0.75"
                  />
                  <circle
                    cx="72"
                    cy={165 - Math.min(10 + height * 2.2, 115)}
                    r={Math.min(10 + dbh / 8, 20)}
                    fill={speciesInfo.woodDensity > 0.8 ? "#146c43" : speciesInfo.woodDensity > 0.5 ? "#146c43" : "#198754"}
                    fillOpacity="0.75"
                  />

                  {/* Dimension lines */}
                  <text x="60" y="15" textAnchor="middle" fontSize="9" fill="#1e293b" className="font-mono font-bold">
                    H: {height}m | DBH: {dbh}cm
                  </text>
                </svg>
              </div>

              {/* Dynamic Carbon Badge */}
              <div className="w-full bg-slate-900 text-white p-2 rounded-xl text-center">
                <span className="block text-[10px] text-green-400 font-semibold uppercase tracking-wider">
                  Carbone Stocké (Equivalent CO₂)
                </span>
                <span className="text-sm font-extrabold font-mono text-green-400">
                  {currentCalc.co2Equivalent.toFixed(2)} tonnes CO₂
                </span>
              </div>

            </div>

          </div>

          {/* Breakdown parameters display */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">Biomasse Aérienne (AGB)</span>
              <span className="font-mono text-xs font-bold text-slate-700">{(currentCalc.agb).toFixed(1)} kg</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">Biomasse Racinaire (24%)</span>
              <span className="font-mono text-xs font-bold text-slate-700">{(currentCalc.rootBiomass).toFixed(1)} kg</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">Biomasse Totale Sèche</span>
              <span className="font-mono text-xs font-bold text-slate-700">{(currentCalc.totalBiomass / 1000).toFixed(2)} tonnes</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">Stock Carbone Pur (tC)</span>
              <span className="font-mono text-xs font-bold text-green-700">{(currentCalc.carbonStock).toFixed(2)} tC</span>
            </div>
          </div>

        </div>

        {/* Parcel Extrapolation and Stats (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Hectare Extrapolator Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-150 pb-2">
              <Layers className="h-5 w-5 text-green-700" />
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Extrapolation à l'Échelle d'une Parcelle (1 Hectare)
              </h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Extrapole le volume moyen stocké d'un arbre à une parcelle d'un hectare en fonction du taux de peuplement forestier moyen.
            </p>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 uppercase">Densité Forestière (Arbres / Hectare)</span>
                <span className="font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-sm text-slate-800">
                  {treeDensity} arbres
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="500"
                step="10"
                value={treeDensity}
                onChange={(e) => setTreeDensity(parseInt(e.target.value))}
                className="w-full accent-green-700 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2 text-xs text-slate-400">
                <span>Indicateur (Par Hectare)</span>
                <span>Valeur Estimée</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">Biomasse Totale Sèche :</span>
                <span className="font-mono font-bold text-green-400">
                  {((selectedTrees.length > 0 
                    ? selectedTrees.reduce((sum, t) => sum + t.totalBiomass, 0) / selectedTrees.length 
                    : currentCalc.totalBiomass) * treeDensity / 1000).toFixed(1)} tonnes/ha
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">Carbone Organique (tC) :</span>
                <span className="font-mono font-bold text-green-400">
                  {((selectedTrees.length > 0 
                    ? inventoryStats.avgCo2 / 3.67 
                    : currentCalc.carbonStock) * treeDensity).toFixed(1)} tC/ha
                </span>
              </div>
              <div className="flex justify-between items-center border-t border-slate-800 pt-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Potentiel de Séquestration (Equivalent CO₂) :</span>
                <span className="font-mono text-lg font-black text-green-400">
                  {extrapolatedCo2PerHa.toFixed(1)} <span className="text-xs font-normal text-slate-400">tCO₂/ha</span>
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-150 p-3 rounded-lg leading-relaxed">
              <span className="font-semibold text-slate-700">Facteur de Conversion Climat : </span>
              Un hectare stockant <span className="font-bold">{extrapolatedCo2PerHa.toFixed(0)} tonnes de CO₂</span> équivaut au carbone capturé annuellement par environ <span className="font-bold text-green-700">{(extrapolatedCo2PerHa / 11).toFixed(0)} hectares</span> de forêt de conifères nordiques moyenne, ou à la compensation des émissions de combustion d'environ <span className="font-bold text-green-700">{(extrapolatedCo2PerHa / 2.6).toFixed(0)} mille litres</span> de diesel routier.
            </div>

          </div>

        </div>

      </div>

      {/* Active Inventory List Table (12 cols) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-150 pb-3">
          <div className="flex items-center gap-2">
            <Trees className="h-5 w-5 text-green-700" />
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Inventaire Échantillon - Vérité Terrain ({selectedTrees.length} Arbres)
              </h2>
              <p className="text-xs text-slate-400">
                Arbres mesurés sur des placettes de terrain pour l'étalonnage national.
              </p>
            </div>
          </div>

          {selectedTrees.length > 0 && (
            <button
              type="button"
              onClick={handleClearInventory}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 py-1.5 px-3 rounded-lg border border-rose-200 transition-all cursor-pointer self-start sm:self-auto"
            >
              Vider l'Inventaire
            </button>
          )}
        </div>

        {selectedTrees.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <Calculator className="h-10 w-10 mx-auto text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-medium">Aucun arbre enregistré dans l'échantillon temporaire.</p>
            <p className="text-xs text-slate-400 mt-1">Configurez les paramètres ci-dessus et cliquez sur "Ajouter à l'Échantillon".</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Quick stats on inventory */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
              <div>
                <span className="block text-[10px] text-slate-400 uppercase font-bold">Moyenne DHP</span>
                <span className="font-mono text-sm font-bold text-slate-700">{inventoryStats.avgDbh.toFixed(1)} cm</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase font-bold">Moyenne Hauteur</span>
                <span className="font-mono text-sm font-bold text-slate-700">{inventoryStats.avgHeight.toFixed(1)} m</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase font-bold">Absorption Moyenne / Arbre</span>
                <span className="font-mono text-sm font-bold text-green-700">{inventoryStats.avgCo2.toFixed(2)} tCO₂</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase font-bold">Stock Cumulé de l'Échantillon</span>
                <span className="font-mono text-sm font-bold text-green-800">{inventoryStats.totalCo2.toFixed(1)} tCO₂e</span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 text-xs uppercase font-mono border-b border-slate-200">
                    <th className="py-2 px-4">Arbre ID</th>
                    <th className="py-2 px-4">Essence / Nom scientifique</th>
                    <th className="py-2 px-4 text-center">DHP (cm)</th>
                    <th className="py-2 px-4 text-center">Hauteur (m)</th>
                    <th className="py-2 px-4 text-center">Densité (g/cm³)</th>
                    <th className="py-2 px-4 text-right">Carbone (tC)</th>
                    <th className="py-2 px-4 text-right">Équivalent CO₂</th>
                    <th className="py-2 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700 font-sans">
                  {selectedTrees.map((tree, idx) => (
                    <tr key={tree.id} className="hover:bg-slate-50/50">
                      <td className="py-2 px-4 font-mono text-xs text-slate-500">#{tree.id}</td>
                      <td className="py-2 px-4">
                        <span className="font-semibold block">{tree.species}</span>
                        {tree.customName && (
                          <span className="text-[10px] text-green-700 bg-green-50 px-1 rounded font-bold uppercase">{tree.customName}</span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-center font-mono">{tree.dbh}</td>
                      <td className="py-2 px-4 text-center font-mono">{tree.height}</td>
                      <td className="py-2 px-4 text-center font-mono text-slate-500">{tree.woodDensity}</td>
                      <td className="py-2 px-4 text-right font-mono text-slate-500">{tree.carbonStock.toFixed(3)}</td>
                      <td className="py-2 px-4 text-right font-mono font-bold text-green-700">{tree.co2Equivalent.toFixed(2)} t</td>
                      <td className="py-2 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveTree(tree.id)}
                          className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition-all cursor-pointer"
                          title="Supprimer l'arbre"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
