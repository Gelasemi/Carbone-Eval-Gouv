import { useMemo, useState } from "react";
import { CountryProfile } from "../types";
import { LanguageCode } from "../translations";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Coins, TrendingUp, Landmark, ShieldCheck, BadgeAlert, Sparkles } from "lucide-react";

interface EconomicValuationProps {
  currentLang: LanguageCode;
  profile: CountryProfile;
  onChange: (updated: CountryProfile) => void;
  additionalSinks: {
    mangroves: number;
    soils: number;
  };
}

const ECO_LOCAL_TEXTS = {
  fr: {
    title: "Paramètres du Modèle Économique Carbone",
    eligibility_label: "Éligibilité des Crédits Carbone",
    eligibility_desc: "Taux de séquestration nationale qualifié après application des réserves de risque, fuites et critères d'additionnalité REDD+.",
    price_label: "Prix de la Tonne de CO₂ équivalent",
    price_desc: "Prix indicatif d'échange sur les marchés volontaires internationaux (ex: standard Verra / Gold Standard).",
    strat_adj: "Ajustements Financiers Stratégiques",
    discount_label: "Taux d'Actualisation",
    inflation_label: "Croissance Annuelle du Prix",
    proj_title: "Projection des Gains Carbone à 10 ans",
    net_present_val: "Valeur Actuelle Nette (VAN)",
    val_vol: "Volume Valorisable",
    std_val: "Valorisation Standard",
    high_integrity: "Haute Intégrité",
    premium: "PREMIUM",
    cum_std: "Revenus Cumulés Standards",
    cum_prem: "Revenus Cumulés (Haute Intégrité)",
    premium_title: "Le Premium de Haute Intégrité Forestière :",
    premium_desc: "Les crédits carbone issus de projets certifiés par des mesures de vérité terrain rigoureuses (comme les inventaires de DHP et de hauteur que nous mesurons avec l'équation allométrique de Chave) bénéficient d'un premium de prix d'environ +20% sur les marchés d'échange de gré à gré, car ils offrent de meilleures garanties d'additionnalité et de permanence pour les investisseurs et acheteurs ESG exigeants.",
    rev_annuel: "Revenu Annuel",
    rev_cumule: "Revenu Cumulé",
    prem_cumule: "Premium Cumulé (Haute Qualité)"
  },
  en: {
    title: "Carbon Economic Model Parameters",
    eligibility_label: "Carbon Credit Eligibility",
    eligibility_desc: "National sequestration rate qualified after applying risk reserves, leakage and REDD+ additionality criteria.",
    price_label: "CO₂ Equivalent Price per Tonne",
    price_desc: "Indicative exchange price on international voluntary markets (e.g. Verra / Gold Standard).",
    strat_adj: "Strategic Financial Adjustments",
    discount_label: "Discount Rate",
    inflation_label: "Annual Price Growth",
    proj_title: "10-Year Carbon Gains Projection",
    net_present_val: "Net Present Value (NPV)",
    val_vol: "Valuable Volume",
    std_val: "Standard Valuation",
    high_integrity: "High Integrity",
    premium: "PREMIUM",
    cum_std: "Standard Cumulative Revenues",
    cum_prem: "Cumulative Revenues (High Integrity)",
    premium_title: "The High Forest Integrity Premium:",
    premium_desc: "Carbon credits from projects certified with rigorous ground-truth measurements (such as DBH and height inventories measured via Chave's allometric equation) benefit from a price premium of about +20% on over-the-counter markets because they offer stronger additionality and permanence guarantees for demanding ESG investors and buyers.",
    rev_annuel: "Annual Revenue",
    rev_cumule: "Cumulative Revenue",
    prem_cumule: "Cumulative Premium (High Quality)"
  },
  pt: {
    title: "Parâmetros do Modelo Econômico de Carbono",
    eligibility_label: "Elegibilidade de Créditos de Carbono",
    eligibility_desc: "Taxa de sequestro nacional qualificada após aplicação de reservas de risco, vazamento e critérios de adicionalidade REDD+.",
    price_label: "Preço da Tonelada de CO₂ Equivalente",
    price_desc: "Preço indicativo de troca nos mercados voluntários internacionais (ex: padrão Verra / Gold Standard).",
    strat_adj: "Ajustes Financeiros Estratégicos",
    discount_label: "Taxa de Desconto",
    inflation_label: "Crescimento Anual do Preço",
    proj_title: "Projeção de Ganhos de Carbono a 10 Anos",
    net_present_val: "Valor Presente Líquido (VPL)",
    val_vol: "Volume Valorizável",
    std_val: "Valoração Padrão",
    high_integrity: "Alta Integridade",
    premium: "PREMIUM",
    cum_std: "Receitas Cumulativas Padrão",
    cum_prem: "Receitas Cumulativas (Alta Integridade)",
    premium_title: "O Prêmio de Alta Integridade Florestal:",
    premium_desc: "Os créditos de carbono de projetos certificados com medições rigorosas de verdade de campo (como inventários de DAP e altura medidos pela equação alométrica de Chave) beneficiam de um prêmio de preço de cerca de +20% nos mercados de balcão porque oferecem maiores garantias de adicionalidade e permanência para investidores e compradores ESG exigentes.",
    rev_annuel: "Receita Anual",
    rev_cumule: "Receita Acumulada",
    prem_cumule: "Prêmio Acumulado (Alta Qualidade)"
  },
  zh: {
    title: "碳经济模型参数",
    eligibility_label: "碳信用额度资格",
    eligibility_desc: "在应用风险准备金、泄漏和 REDD+ 额外性标准后合格的国家碳汇率。",
    price_label: "等效二氧化碳每吨价格",
    price_desc: "国际自愿市场上的指导性交易价格（如：Verra / Gold Standard）。",
    strat_adj: "战略性财务调整",
    discount_label: "贴贴现率",
    inflation_label: "价格年增长率",
    proj_title: "10 年碳收益预测",
    net_present_val: "净现值 (NPV)",
    val_vol: "可开发量",
    std_val: "标准估值",
    high_integrity: "高完整性",
    premium: "溢价",
    cum_std: "标准累计收入",
    cum_prem: "累计收入（高完整性）",
    premium_title: "高森林完整性溢价：",
    premium_desc: "通过严格的地面实况测量（例如使用 Chave 异速生长方程测量的胸径和高度调查）认证的项目的碳信用额度，在场外交易市场上享受约 +20% 的价格溢价，因为它们为苛刻的 ESG 投资者和买家提供了更强的额外性和持久性保证。",
    rev_annuel: "年收入",
    rev_cumule: "累计收入",
    prem_cumule: "累计溢价（高质量）"
  },
  ja: {
    title: "炭素経済モデルパラメータ",
    eligibility_label: "炭素クレジット適格性",
    eligibility_desc: "リスク留保、リーケージ、およびREDD+追加性基準を適用した後に適格とされる国家吸収率。",
    price_label: "CO₂換算トンあたり価格",
    price_desc: "国際自願炭素市場における目安取引価格（例：Verra / Gold Standard）。",
    strat_adj: "戦略的財務調整",
    discount_label: "割引率",
    inflation_label: "価格の年間成長率",
    proj_title: "10年間の炭素収益予測",
    net_present_val: "正味現在価値 (NPV)",
    val_vol: "評価可能量",
    std_val: "標準評価額",
    high_integrity: "高い信頼性",
    premium: "プレミアム",
    cum_std: "標準累積収益",
    cum_prem: "累積収益（高い信頼性）",
    premium_title: "高い森林信頼性プレミアム：",
    premium_desc: "厳格な実測値（Chave等のアロメトリック方程式で測定された胸高直径や樹高の調査など）によって認証されたプロジェクトからの炭素クレジットは、要求の厳しいESG投資家や購入者に高い追加性と永久性の保証を提供するため、店頭市場で約 +20% の価格プレミアムを享受できます。",
    rev_annuel: "年間収益",
    rev_cumule: "累積収益",
    prem_cumule: "累積プレミアム（高品質）"
  },
  ko: {
    title: "탄소 경제 모델 매개변수",
    eligibility_label: "탄소 크레딧 적격성",
    eligibility_desc: "위험 예비금, 누출 및 REDD+ 추가성 기준을 적용한 후 적격을 획득한 국가 탄소 흡수율.",
    price_label: "CO₂ 등가 톤당 가격",
    price_desc: "국제 자발적 시장의 표준 거래 가격 (예: Verra / Gold Standard).",
    strat_adj: "전략적 재무 조정",
    discount_label: "할인율",
    inflation_label: "가격 연간 성장률",
    proj_title: "10개년 탄소 수익 예측",
    net_present_val: "순현재가치 (NPV)",
    val_vol: "가치화 가능 용량",
    std_val: "표준 가치 평가",
    high_integrity: "높은 무결성",
    premium: "프리미엄",
    cum_std: "표준 누적 수익",
    cum_prem: "누적 수익 (높은 무결성)",
    premium_title: "높은 삼림 무결성 프리미엄:",
    premium_desc: "엄격한 현장 측정(예: Chave 이속 성장 공식을 통해 측정된 흉고직경 및 수고 조사)으로 인증된 프로젝트의 탄소 크레딧은 까다로운 ESG 투자자와 구매자에게 향상된 추가성 및 영속성 보장을 제공하므로 장외 시장에서 약 +20%의 가격 프리미엄을 받습니다.",
    rev_annuel: "연간 수익",
    rev_cumule: "누적 수익",
    prem_cumule: "누적 프리미엄 (고품질)"
  },
  sw: {
    title: "Vigezo vya Mfano wa Kiuchumi wa Kaboni",
    eligibility_label: "Uhalali wa Mikopo ya Kaboni",
    eligibility_desc: "Kiwango cha kitaifa cha vifyonza baada ya kuweka akiba ya hatari, kuvuja na vigezo vya kuongeza thamani vya REDD+.",
    price_label: "Bei ya Tani ya CO₂ ya Kijani",
    price_desc: "Bei ya dalili ya soko la hiari la kimataifa (k.v. standard Verra / Gold Standard).",
    strat_adj: "Marekebisho ya Kifedha ya Kimkakati",
    discount_label: "Kiwango cha Punguzo",
    inflation_label: "Kukua kwa Bei kwa Mwaka",
    proj_title: "Utabiri wa Gari la Kaboni kwa Miaka 10",
    net_present_val: "Thamani ya Sasa ya Thamani (NPV)",
    val_vol: "Kiasi Kinachoweza Kuthaminiwa",
    std_val: "Tathmini ya Kawaida",
    high_integrity: "Uaminifu wa Juu",
    premium: "PREMIUM",
    cum_std: "Mapato ya Kawaida ya Jumla",
    cum_prem: "Mapato ya Uaminifu wa Juu ya Jumla",
    premium_title: "Thamani ya Ziada ya Uaminifu wa Juu:",
    premium_desc: "Mikopo ya kaboni kutoka kwa miradi iliyoidhinishwa na vipimo vikali vya ardhini (kama vile DBH na urefu uliopimwa kupitia Chave) hunufaika na ongezeko la bei la takriban +20% kwa sababu wanatoa udhibitisho thabiti zaidi kwa wawekezaji vya ESG.",
    rev_annuel: "Mapato ya Mwaka",
    rev_cumule: "Mapato ya Jumla",
    prem_cumule: "Premium ya Jumla (Ubora wa Juu)"
  },
  mg: {
    title: "Parametran'ny Bilaon'ny Toekarena Karbônina",
    eligibility_label: "Fahafahana mahazo Crédit Karbônina",
    eligibility_desc: "Tahan'ny karbônina azo ampiasaina rehefa avy nanalana ny risika, ny fahaverezana ary ny fepetra REDD+.",
    price_label: "Vidin'ny taonina CO₂ iray",
    price_desc: "Tombana vidiny amin'ny tsena iraisam-pirenena (ohatra: Verra / Gold Standard).",
    strat_adj: "Fanitsiana ara-bola stratejika",
    discount_label: "Tahan'ny fihenam-bidy",
    inflation_label: "Fiakaran'ny vidiny isan-taona",
    proj_title: "Tombana fahazoana tombony mandritra ny 10 taona",
    net_present_val: "Valeur Actuelle Nette (VAN)",
    val_vol: "Haben'ny Karbônina",
    std_val: "Tombana tsotra",
    high_integrity: "Haute Intégrité (Avo lenta)",
    premium: "PREMIUM",
    cum_std: "Tombony tsotra mitambatra",
    cum_prem: "Tombony avo lenta mitambatra",
    premium_title: "Ny Premium avy amin'ny Ala Avo Lenta :",
    premium_desc: "Ny crédit karbônina azo avy amin'ny tetikasa voamarina tsara amin'ny alalan'ny fandrefesana ny hazo (ohatra: savaivo sy haavon'ny hazo amin'ny fampiasana ny Chave) dia mahazo tombony amin'ny vidiny izay misondrotra +20% eo amin'ny tsena satria manome antoka tsara kokoa ho an'ny mpampiasa vola ESG.",
    rev_annuel: "Tombony isan-taona",
    rev_cumule: "Tombony mitambatra",
    prem_cumule: "Tombony Premium mitambatra"
  }
};

export default function EconomicValuation({ currentLang, profile, onChange, additionalSinks }: EconomicValuationProps) {
  const texts = ECO_LOCAL_TEXTS[currentLang] || ECO_LOCAL_TEXTS["fr"];
  const getLoc = (key: keyof typeof ECO_LOCAL_TEXTS["fr"]) => texts[key];

  const [discountRate, setDiscountRate] = useState<number>(5); // 5% standard financial discount rate
  const [inflationRate, setInflationRate] = useState<number>(2); // 2% carbon price inflation

  const forestAbsorption = (profile.forestAreaHectares * profile.averageCaptureRate) / 1000000; // in MtCO2
  const totalAbsorption = forestAbsorption + additionalSinks.mangroves + additionalSinks.soils;

  // Calculates financial outputs
  const financialMetrics = useMemo(() => {
    const annualEligibleMt = (totalAbsorption * profile.eligiblePercentage) / 100;
    const grossAnnualRevenueM = annualEligibleMt * profile.carbonPrice;
    
    // High-integrity premium (field calibrated using Chave et al. equation gets +20% higher market price)
    const premiumRevenueM = grossAnnualRevenueM * 0.20;
    const totalWithPremiumM = grossAnnualRevenueM + premiumRevenueM;

    return {
      annualEligibleMt,
      grossAnnualRevenueM,
      premiumRevenueM,
      totalWithPremiumM,
    };
  }, [totalAbsorption, profile.eligiblePercentage, profile.carbonPrice]);

  // Generates 10-year dynamic financial forecast data for Recharts
  const chartData = useMemo(() => {
    const data = [];
    let cumulativeRevenueStandard = 0;
    let cumulativeRevenuePremium = 0;

    const yearPrefix = currentLang === "en" ? "Year" : currentLang === "mg" ? "Taona" : "An";

    for (let year = 1; year <= 10; year++) {
      // Carbon price increases due to market inflation/scarcity
      const inflatedPrice = profile.carbonPrice * Math.pow(1 + inflationRate / 100, year - 1);
      
      // Standard gross revenue for the year (undiscounted)
      const annualStandard = financialMetrics.annualEligibleMt * inflatedPrice;
      const annualPremium = annualStandard * 1.20; // 20% high-integrity premium

      // Discounted values (representing present value)
      const discountFactor = Math.pow(1 + discountRate / 100, year);
      const discountedStandard = annualStandard / discountFactor;
      const discountedPremium = annualPremium / discountFactor;

      cumulativeRevenueStandard += discountedStandard;
      cumulativeRevenuePremium += discountedPremium;

      data.push({
        name: `${yearPrefix} ${year}`,
        "Revenu Annuel": parseFloat(annualStandard.toFixed(1)),
        "Revenu Cumulé": parseFloat(cumulativeRevenueStandard.toFixed(1)),
        "Premium Cumulé (Haute Qualité)": parseFloat(cumulativeRevenuePremium.toFixed(1)),
      });
    }
    return data;
  }, [profile.carbonPrice, financialMetrics.annualEligibleMt, discountRate, inflationRate, currentLang]);

  const handleSliderChange = (field: keyof CountryProfile, value: number) => {
    onChange({
      ...profile,
      [field]: value,
    });
  };

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Economic Parameter Sliders (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-150 pb-3">
            <Coins className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-800">
              {getLoc("title")}
            </h2>
          </div>

          <div className="space-y-5">
            {/* Eligible Percentage */}
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                <span className="flex items-center gap-1">
                  {getLoc("eligibility_label")}
                </span>
                <span className="font-mono bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-sm">
                  {profile.eligiblePercentage}%
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={profile.eligiblePercentage}
                onChange={(e) => handleSliderChange("eligiblePercentage", parseInt(e.target.value))}
                className="w-full accent-amber-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {getLoc("eligibility_desc")}
              </p>
            </div>

            {/* Price Per Tonne */}
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                <span>{getLoc("price_label")}</span>
                <span className="font-mono bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-sm">
                  {profile.carbonPrice} USD
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="1"
                value={profile.carbonPrice}
                onChange={(e) => handleSliderChange("carbonPrice", parseInt(e.target.value))}
                className="w-full accent-amber-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {getLoc("price_desc")}
              </p>
            </div>

            <div className="border-t border-slate-150 pt-4 space-y-4">
              <span className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                {getLoc("strat_adj")}
              </span>

              {/* Discount Rate */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-500 font-semibold">{getLoc("discount_label")}</span>
                  <span className="font-mono font-bold text-slate-700">{discountRate}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="0.5"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(parseFloat(e.target.value))}
                  className="w-full accent-slate-500 h-1.5 bg-slate-100 rounded"
                />
              </div>

              {/* Inflation Rate */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-500 font-semibold">{getLoc("inflation_label")}</span>
                  <span className="font-mono font-bold text-slate-700">+{inflationRate}% / {currentLang === "en" ? "yr" : currentLang === "mg" ? "taona" : "an"}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={inflationRate}
                  onChange={(e) => setInflationRate(parseFloat(e.target.value))}
                  className="w-full accent-slate-500 h-1.5 bg-slate-100 rounded"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Projection Financial Scorecard & Recharts Forecast (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-150 pb-3 justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-700" />
              <h2 className="text-base font-bold text-slate-800">
                {getLoc("proj_title")}
              </h2>
            </div>
            <span className="bg-green-50 text-green-700 text-xs font-mono font-bold px-2 py-0.5 rounded-full border border-green-100">
              {getLoc("net_present_val")}
            </span>
          </div>

          {/* Quick Metrics Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">{getLoc("val_vol")}</span>
              <span className="font-mono text-base font-black text-slate-800">
                {financialMetrics.annualEligibleMt.toFixed(2)} <span className="text-[10px] font-normal text-slate-500">MtCO₂</span>
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">{getLoc("std_val")}</span>
              <span className="font-mono text-base font-black text-slate-800">
                {financialMetrics.grossAnnualRevenueM.toFixed(1)}M USD<span className="text-[10px] font-normal text-slate-500">/{currentLang === "en" ? "yr" : currentLang === "mg" ? "taona" : "an"}</span>
              </span>
            </div>

            <div className="bg-amber-50/50 rounded-xl p-3 border border-amber-100 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-500 text-[8px] font-bold text-white px-1.5 py-0.5 rounded-bl">
                {getLoc("premium")}
              </div>
              <span className="block text-[10px] text-amber-600 uppercase font-bold flex items-center justify-center gap-0.5">
                <Sparkles className="h-2.5 w-2.5" />
                {getLoc("high_integrity")}
              </span>
              <span className="font-mono text-base font-black text-green-700">
                {financialMetrics.totalWithPremiumM.toFixed(1)}M USD<span className="text-[10px] font-normal text-slate-500">/{currentLang === "en" ? "yr" : currentLang === "mg" ? "taona" : "an"}</span>
              </span>
            </div>
          </div>

          {/* Recharts Area Chart */}
          <div className="h-[240px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorStandard" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPremium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "10px", color: "#fff" }}
                  labelClassName="font-bold text-xs"
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Area 
                  type="monotone" 
                  dataKey="Revenu Cumulé" 
                  stroke="#16a34a" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorStandard)" 
                  name={getLoc("cum_std")}
                />
                <Area 
                  type="monotone" 
                  dataKey="Premium Cumulé (Haute Qualité)" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPremium)" 
                  name={getLoc("cum_prem")}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl flex items-start gap-3 text-xs leading-relaxed text-slate-600">
            <Landmark className="h-5 w-5 text-green-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800">{getLoc("premium_title")}</span>
              <p className="mt-0.5">
                {getLoc("premium_desc")}
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
