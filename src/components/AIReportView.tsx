import { useState } from "react";
import { CountryProfile, TreeSample } from "../types";
import { LanguageCode } from "../translations";
import Markdown from "react-markdown";
import { Sparkles, FileText, Download, Copy, Check, RefreshCw, AlertCircle } from "lucide-react";

interface AIReportViewProps {
  currentLang: LanguageCode;
  profile: CountryProfile;
  selectedTrees: TreeSample[];
  additionalSinks: {
    mangroves: number;
    soils: number;
  };
}

const LOADING_STEPS = [
  "Compilation des inventaires nationaux de GES (Scopes 1, 2, 3)...",
  "Application des équations allométriques de Chave et al. (2014) sur l'échantillon...",
  "Calibrage des puits de carbone forestiers et modélisation de la télédétection...",
  "Calcul de la part de capture éligible (additionnalité, fuites, risque d'incendie)...",
  "Analyse financière et évaluation de la Valeur Présente Net des crédits...",
  "Génération des recommandations stratégiques M&G Consulting pour la compétitivité..."
];

const LOCAL_TEXTS = {
  fr: {
    active_intel: "Intelligence Climatique Active",
    title: "Générer le Rapport d'Évaluation Stratégique National",
    desc: "Utilise le modèle de langage avancé Gemini pour analyser l'empreinte de {name}, évaluer ses puits allométriques et formuler une feuille de route gouvernementale concrète calquée sur la méthodologie de pilotage de Bilan Carbone de M&G Consulting.",
    btn_generate: "Générer le Rapport National",
    btn_regenerate: "Régénérer l'Analyse Climat",
    loading: "Génération du rapport en cours...",
    error_title: "Échec du service de diagnostic",
    error_desc: "Une erreur est survenue lors de la modélisation du rapport climatique. Veuillez réessayer.",
    official_doc: "Document Officiel — {name}",
    local_expert: "Mode Expert Local",
    copy: "Copier le texte",
    copied: "Copié !",
    print: "Imprimer / PDF",
    empty_title: "Aucun rapport d'évaluation généré",
    empty_desc: "Configurez votre profil national de gaz à effet de serre (Scopes 1, 2, 3), estimez les arbres et la valorisation carbone, puis cliquez sur le bouton ci-dessus pour lancer la synthèse IA stratégique."
  },
  en: {
    active_intel: "Active Climate Intelligence",
    title: "Generate National Strategic Evaluation Report",
    desc: "Uses advanced Gemini language model to analyze the footprint of {name}, evaluate its allometric sinks, and formulate a concrete governmental roadmap based on the M&G Consulting Carbon Footprint steering methodology.",
    btn_generate: "Generate National Report",
    btn_regenerate: "Regenerate Climate Analysis",
    loading: "Generating report...",
    error_title: "Diagnostic Service Failure",
    error_desc: "An error occurred during climate report modeling. Please try again.",
    official_doc: "Official Document — {name}",
    local_expert: "Local Expert Mode",
    copy: "Copy text",
    copied: "Copied!",
    print: "Print / PDF",
    empty_title: "No evaluation report generated",
    empty_desc: "Configure your national greenhouse gas profile (Scopes 1, 2, 3), estimate trees and carbon valuation, then click the button above to launch the strategic AI synthesis."
  },
  pt: {
    active_intel: "Inteligência Climática Ativa",
    title: "Gerar o Relatório de Avaliação Estratégica Nacional",
    desc: "Usa o modelo de linguagem avançado Gemini para analisar a pegada de {name}, avaliar seus sumidouros alométricos e formular um roteiro governamental concreto com base na metodologia de gestão de pegada de carbono da M&G Consulting.",
    btn_generate: "Gerar Relatório Nacional",
    btn_regenerate: "Regerar Análise Climática",
    loading: "Gerando relatório...",
    error_title: "Falha no serviço de diagnóstico",
    error_desc: "Ocorreu um erro durante a modelagem do relatório climático. Por favor, tente novamente.",
    official_doc: "Documento Oficial — {name}",
    local_expert: "Modo de Especialista Local",
    copy: "Copiar texto",
    copied: "Copiado!",
    print: "Imprimir / PDF",
    empty_title: "Nenhum relatório de avaliação gerado",
    empty_desc: "Configure o seu perfil nacional de gases de efeito estufa (Escopos 1, 2, 3), estime árvores e valoração de carbono, depois clique no botão acima para iniciar a síntese estratégica de IA."
  },
  zh: {
    active_intel: "活跃气候智能",
    title: "生成国家战略评估报告",
    desc: "使用先进的 Gemini 语言模型分析 {name} 的碳足迹，评估其异速生长汇，并根据 M&G Consulting 碳足迹指导方法制定具体的政府路线图。",
    btn_generate: "生成国家报告",
    btn_regenerate: "重新生成气候分析",
    loading: "正在生成报告...",
    error_title: "诊断服务失败",
    error_desc: "气候报告建模过程中发生错误。请重试。",
    official_doc: "官方文档 — {name}",
    local_expert: "本地专家模式",
    copy: "复制文本",
    copied: "已复制！",
    print: "打印 / PDF",
    empty_title: "未生成评估报告",
    empty_desc: "配置您的国家温室气体概况（范围 1、2、3），估算树木和碳估值，然后单击上面的按钮启动战略性 AI 综合。"
  },
  ja: {
    active_intel: "アクティブ気候インテリジェンス",
    title: "国家戦略評価レポートの作成",
    desc: "高度な Gemini 言語モデルを使用して {name} のフットプリントを分析し、アロメトリック沈み込みを評価し、M&G Consulting カーボンフットプリント管理方法に基づいて具体的な政府ロードマップを作成します。",
    btn_generate: "国家レポート作成",
    btn_regenerate: "気候分析を再作成",
    loading: "レポート作成中...",
    error_title: "診断サービスエラー",
    error_desc: "気候レポート作成中にエラーが発生しました。もう一度お試しください。",
    official_doc: "公式文書 — {name}",
    local_expert: "ローカルエキスパートモード",
    copy: "テキストをコピー",
    copied: "コピーしました！",
    print: "印刷 / PDF",
    empty_title: "評価レポートは生成されていません",
    empty_desc: "国家温室効果ガスプロファイル（スコープ 1、2、3）を設定し、樹木と炭素評価を見積もり、上のボタンをクリックして戦略的AI合成を開始します。"
  },
  ko: {
    active_intel: "액티브 기후 인텔리전스",
    title: "국가 전략 평가 보고서 생성",
    desc: "고급 Gemini 언어 모델을 사용하여 {name}의 발자국을 분석하고, 이속 성장 흡수원을 평가하고, M&G Consulting 탄소 발자국 제어 방법론을 기반으로 구체적인 정부 로드맵을 작성합니다.",
    btn_generate: "국가 보고서 생성",
    btn_regenerate: "기후 분석 재생성",
    loading: "보고서 생성 중...",
    error_title: "진단 서비스 실패",
    error_desc: "기후 보고서 모델링 중 오류가 발생했습니다. 다시 시도하십시오.",
    official_doc: "공식 문서 — {name}",
    local_expert: "로컬 전문가 모드",
    copy: "텍스트 복사",
    copied: "복사됨!",
    print: "인쇄 / PDF",
    empty_title: "생성된 평가 보고서 없음",
    empty_desc: "국가 온실가스 프로필(스코프 1, 2, 3)을 구성하고, 나무와 탄소 가치를 평가한 다음, 위의 버튼을 클릭하여 전략적 AI 종합을 시작하십시오."
  },
  sw: {
    active_intel: "Akili ya Hali ya Hewa",
    title: "Zalisha Ripoti ya Tathmini ya Kimkakati ya Kitaifa",
    desc: "Inatumia modeli ya lugha ya juu ya Gemini kuchambua alama ya kaboni ya {name}, kutathmini vifyonza vya allometric, na kuunda mkakati thabiti wa serikali kulingana na mbinu ya M&G Consulting ya kudhibiti Alama ya Kaboni.",
    btn_generate: "Zalisha Ripoti ya Taifa",
    btn_regenerate: "Zalisha Tena Uchambuzi",
    loading: "Inatengeneza ripoti...",
    error_title: "Hitilafu ya Huduma ya Utambuzi",
    error_desc: "Hitilafu ilitokea wakati wa kuunda ripoti ya hali ya hewa. Tafadhali jaribu tena.",
    official_doc: "Hati Rasmi — {name}",
    local_expert: "Njia ya Mtaalamu wa Ndani",
    copy: "Copy maandishi",
    copied: "Imecopywa!",
    print: "Chapa / PDF",
    empty_title: "Hakuna ripoti ya tathmini iliyozalishwa",
    empty_desc: "Sanidi wasifu wako vya kitaifa vya gesi ya chafu (Scopes 1, 2, 3), kadiria miti na thamani ya kaboni, kisha ubofye kitufe kilicho hapo juu ili kuzalisha ripoti."
  },
  mg: {
    active_intel: "Fahalalana momba ny toetrandro",
    title: "Hampiditra ny Tatitra Stratejika Nasionaly",
    desc: "Mampiasa ny modely Gemini handinihana ny dian-karbônina an'i {name}, hanombanana ny ala, ary hamolavolana paikady mazava mifototra amin'ny fomba fiasan'ny M&G Consulting.",
    btn_generate: "Hampiditra ny Tatitra",
    btn_regenerate: "Kajiana indray ny toetrandro",
    loading: "Am-panamboarana ny tatitra...",
    error_title: "Tsy nahomby ny fikarohana",
    error_desc: "Nisy olana teo am-pikajiana ny tatitra. Manandrama indray azafady.",
    official_doc: "Taratasy Ofisialy — {name}",
    local_expert: "Fomba Expert Toerana",
    copy: "Adika ny soratra",
    copied: "Voadika soa aman-tsara !",
    print: "Inprime / PDF",
    empty_title: "Tsy mbola nisy tatitra natao",
    empty_desc: "Amboary ny bilaonao (Scope 1, 2, 3), tombano ny hazo, ary tsindrio ny bokotra eo ambony mba hanombohana ny tatitra AI."
  }
};

export default function AIReportView({ currentLang, profile, selectedTrees, additionalSinks }: AIReportViewProps) {
  const [report, setReport] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [isMock, setIsMock] = useState<boolean>(false);

  const texts = LOCAL_TEXTS[currentLang] || LOCAL_TEXTS["fr"];
  const getLoc = (key: keyof typeof LOCAL_TEXTS["fr"], placeholderName = profile.name) => {
    return texts[key].replace("{name}", placeholderName);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setReport("");
    setError("");
    setLoadingStepIdx(0);

    // Rotate through loading messages to provide a beautiful professional loading experience
    const interval = setInterval(() => {
      setLoadingStepIdx((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryName: profile.name,
          forestAreaHectares: profile.forestAreaHectares,
          averageCaptureRate: profile.averageCaptureRate,
          emissionsScope1: profile.emissionsScope1,
          emissionsScope2: profile.emissionsScope2,
          emissionsScope3: profile.emissionsScope3,
          eligiblePercentage: profile.eligiblePercentage,
          carbonPrice: profile.carbonPrice,
          language: currentLang,
          selectedTrees: selectedTrees.map(t => ({
            species: t.species,
            dbh: t.dbh,
            height: t.height,
            co2: t.co2Equivalent
          }))
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible de joindre le serveur de diagnostic climat.");
      }

      const data = await response.json();
      setReport(data.report || "Aucun rapport généré.");
      setIsMock(!!data.isMock);
    } catch (err: any) {
      console.error(err);
      setError(getLoc("error_desc"));
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!report) return;
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Action Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-green-950 rounded-2xl p-6 text-white border border-green-800/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest font-mono">
              {getLoc("active_intel")}
            </span>
          </div>
          <h2 className="text-xl font-black font-sans tracking-tight">
            {getLoc("title")}
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            {getLoc("desc")}
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGenerate}
          className="bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {report ? getLoc("btn_regenerate") : getLoc("btn_generate")}
        </button>
      </div>

      {/* Loading Screen */}
      {loading && (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-16 h-16 border-4 border-green-100 border-t-green-700 rounded-full animate-spin mx-auto" />
          <h3 className="text-base font-bold text-slate-800">{getLoc("loading")}</h3>
          <p className="text-xs text-slate-500 italic font-mono transition-all duration-300">
            {LOADING_STEPS[loadingStepIdx]}
          </p>
          <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div 
              className="bg-green-700 h-full transition-all duration-500" 
              style={{ width: `${((loadingStepIdx + 1) / LOADING_STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">{getLoc("error_title")}</h4>
            <p className="text-xs text-rose-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Report Display Container */}
      {report && !loading && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in print:border-none print:shadow-none">
          
          {/* Action Toolbar */}
          <div className="bg-slate-50 border-b border-slate-200 py-3 px-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-slate-500" />
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider font-mono">
                {getLoc("official_doc")}
              </span>
              {isMock && (
                <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-300">
                  {getLoc("local_expert")}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white py-1.5 px-3 rounded-lg border border-slate-200 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-green-700" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? getLoc("copied") : getLoc("copy")}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white py-1.5 px-3 rounded-lg border border-slate-200 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                {getLoc("print")}
              </button>
            </div>
          </div>

          {/* Actual Report Document Wrapper */}
          <div className="p-8 md:p-12 max-w-4xl mx-auto prose prose-slate prose-headings:font-black prose-p:leading-relaxed prose-li:my-1 prose-img:rounded-xl">
            
            {/* Header Badge print-only */}
            <div className="hidden print:block text-center border-b-2 border-slate-800 pb-4 mb-8">
              <p className="text-sm font-bold uppercase tracking-widest text-slate-600">République du Carbone — Evaluation Gouvernementale</p>
              <h1 className="text-3xl font-black mt-1">Rapport d'Évaluation Climat & Séquestration</h1>
              <p className="text-xs font-mono text-slate-500 mt-1">Généré le {new Date().toLocaleDateString('fr-FR')} | Modèle : Chave et al. (2014) & M&G Consulting</p>
            </div>

            <div className="markdown-body">
              <Markdown>{report}</Markdown>
            </div>

            <div className="mt-12 pt-6 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono print:mt-24">
              <span>Signé numériquement par CarbonEval National Climat Service</span>
              <span>M&G Consulting Madagascar © 2026</span>
            </div>
          </div>

        </div>
      )}

      {/* Empty State Prompt */}
      {!report && !loading && (
        <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center max-w-lg mx-auto">
          <FileText className="h-12 w-12 mx-auto text-slate-300 stroke-1 mb-3" />
          <h3 className="text-sm font-bold text-slate-700">{getLoc("empty_title")}</h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {getLoc("empty_desc")}
          </p>
        </div>
      )}

    </div>
  );
}
