import { useEffect, useRef, useState } from "react";
import { CountryProfile } from "../types";
import { LanguageCode } from "../translations";
import { Globe, Search, RefreshCw, Layers, Shield, Sparkles, Database, Check, TrendingDown, Eye, HelpCircle } from "lucide-react";

interface SatelliteData {
  name: string;
  forestAreaHectares: number;
  canopyDensityPercent: number;
  averageCanopyHeight: number;
  totalBiomassMt: number;
  deforestationTrend: number;
  majorEcosystemTypes: string[];
  activeSatelliteMissions: string[];
  averageCaptureRate: number;
  emissionsScope1: number;
  emissionsScope2: number;
  emissionsScope3: number;
  carbonPrice: number;
  eligiblePercentage: number;
  sourceSatelliteDatabase: string;
  latitude: number;
  longitude: number;
  commentary: string;
}

interface SatelliteRadarProps {
  currentLang: LanguageCode;
  profile: CountryProfile;
  onApplyProfile: (newProfile: CountryProfile) => void;
}

const RADAR_LOCAL_TEXTS = {
  fr: {
    obs_data: "Données d'observation terrestre",
    live_badge: "NASA & Copernicus Live",
    radar_title: "Radar d'Évaluation Forestière & Télé-détection Spatiale",
    radar_desc: "Consultez en temps réel les bases de données d'observation de la terre (notamment le lidar spatial NASA GEDI embarqué sur l'ISS, les capteurs multi-spectraux Copernicus Sentinel-2 de l'ESA et les missions Landsat 8/9) pour évaluer la hauteur, la densité et le stock de biomasse des forêts à l'échelle d'un pays.",
    sat_esri: "Satellite Esri",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "Rechercher un pays (ex: Cameroun, Madagascar, Canada, France...)",
    shortcuts: "Raccourcis d'évaluation rapide :",
    coordinates: "Coordonnées géographiques centrales :",
    not_detected: "Non détecté",
    secure_indexing: "Indexation satellite sécurisée",
    error_title: "Erreur de connexion spatiale :",
    loading_title: "Analyse Satellitaire en cours...",
    loading_desc: "Requête en cours sur les serveurs de télédétection et les profils de vérité terrain...",
    source_label: "Source :",
    sat_status_ok: "SATELLITE OK",
    canopy_height: "Hauteur de Canopée (Lidar NASA GEDI)",
    canopy_height_desc: "Hauteur verticale moyenne mesurée par laser impulsionnel depuis l'orbite ISS.",
    canopy_density: "Densité de Canopée (Sentinel-2)",
    canopy_density_desc: "Fraction de couverture forestière au sol extrapolée par imagerie multi-spectrale 10m.",
    dry_biomass: "Biomasse Sèche",
    dry_biomass_sub: "Matière aérienne & souterraine",
    annual_trend: "Tendance Annuelle",
    annual_trend_sub: "Perte/Gain net de couvert",
    forest_ecosystems: "Écosystèmes Forestiers Identifiés :",
    space_sensors: "Capteurs Spatiaux Couvrant la Zone :",
    apply_success: "Données Appliquées avec Succès !",
    apply_btn: "Appliquer au Modèle de Bilan",
    apply_note: "Cette action remplacera les variables d'analyse (Superficie, Taux de séquestration moyenne et Scopes d'émissions) par ces relevés satellites réels dans tout le logiciel.",
    no_data_title: "Aucune donnée satellite chargée",
    no_data_desc: "Recherchez un pays ou cliquez sur un raccourci ci-contre pour charger les observations spatiales NASA / GEDI.",
    metres: "mètres",
    analyse: "Analyser"
  },
  en: {
    obs_data: "Earth Observation Data",
    live_badge: "NASA & Copernicus Live",
    radar_title: "Forest Assessment Radar & Space Remote Sensing",
    radar_desc: "Consult Earth observation databases in real-time (notably the NASA GEDI space lidar aboard the ISS, ESA Copernicus Sentinel-2 multispectral sensors, and Landsat 8/9 missions) to assess tree canopy height, forest density, and biomass carbon stocks at a national scale.",
    sat_esri: "Esri Satellite",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "Search for a country (e.g., Cameroon, Madagascar, Canada, France...)",
    shortcuts: "Quick evaluation shortcuts:",
    coordinates: "Central geographic coordinates:",
    not_detected: "Not detected",
    secure_indexing: "Secure satellite indexing",
    error_title: "Space connection error:",
    loading_title: "Satellite Analysis in progress...",
    loading_desc: "Querying remote sensing servers and ground-truth forest profiles...",
    source_label: "Source:",
    sat_status_ok: "SATELLITE OK",
    canopy_height: "Canopy Height (NASA GEDI Lidar)",
    canopy_height_desc: "Average vertical tree height measured by pulsed lasers from ISS orbit.",
    canopy_density: "Canopy Density (Sentinel-2)",
    canopy_density_desc: "Forest ground cover fraction extrapolated from 10m multispectral imagery.",
    dry_biomass: "Dry Biomass",
    dry_biomass_sub: "Aboveground & belowground matter",
    annual_trend: "Annual Trend",
    annual_trend_sub: "Net canopy loss or gain",
    forest_ecosystems: "Identified Forest Ecosystems:",
    space_sensors: "Space Sensors Covering Area:",
    apply_success: "Data Applied Successfully!",
    apply_btn: "Apply to Balance Model",
    apply_note: "This will update model parameters (Area, Average Sequestration, and Emission Scopes) with real satellite readings across the software.",
    no_data_title: "No satellite data loaded",
    no_data_desc: "Search for a country or click a shortcut to load space observation data from NASA / GEDI.",
    metres: "meters",
    analyse: "Analyze"
  },
  pt: {
    obs_data: "Dados de Observação Terrestre",
    live_badge: "NASA & Copernicus Live",
    radar_title: "Radar de Avaliação Florestal e Sensoriamento Remoto Espacial",
    radar_desc: "Consulte bancos de dados de observação da Terra em tempo real (como o lidar espacial NASA GEDI a bordo da ISS, sensores multiespectrais Copernicus Sentinel-2 da ESA e missões Landsat 8/9) para avaliar a altura, densidade e estoques de carbono de biomassa florestal em escala nacional.",
    sat_esri: "Satélite Esri",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "Pesquise um país (ex: Camarões, Madagascar, Canadá, França...)",
    shortcuts: "Atalhos de avaliação rápida:",
    coordinates: "Coordenadas geográficas centrais:",
    not_detected: "Não detectado",
    secure_indexing: "Indexação segura de satélite",
    error_title: "Erro de conexão espacial:",
    loading_title: "Análise de satélite em andamento...",
    loading_desc: "Consultando servidores de sensoriamento remoto e perfis florestais de verdade de campo...",
    source_label: "Fonte:",
    sat_status_ok: "SATÉLITE OK",
    canopy_height: "Altura do Dossel (NASA GEDI Lidar)",
    canopy_height_desc: "Altura média vertical medida por lasers pulsados a partir da órbita da ISS.",
    canopy_density: "Densidade do Dossel (Sentinel-2)",
    canopy_density_desc: "Fração de cobertura florestal terrestre extrapolada de imagens multiespectrais de 10m.",
    dry_biomass: "Biomassa Seca",
    dry_biomass_sub: "Matéria aérea e subterrânea",
    annual_trend: "Tendência Anual",
    annual_trend_sub: "Perda ou ganho líquido de dossel",
    forest_ecosystems: "Ecossistemas Florestais Identificados:",
    space_sensors: "Sensores Espaciais Cobrindo a Área:",
    apply_success: "Dados Aplicados com Sucesso!",
    apply_btn: "Aplicar ao Modelo de Balanço",
    apply_note: "Isso atualizará os parâmetros do modelo (Área, Sequestro Médio e Escopos de Emissão) com leituras reais de satélite em todo o software.",
    no_data_title: "Nenhum dado de satélite carregado",
    no_data_desc: "Pesquise um país ou clique em um atalho para carregar dados de observação espacial da NASA / GEDI.",
    metres: "metros",
    analyse: "Analisar"
  },
  zh: {
    obs_data: "地球观测数据",
    live_badge: "NASA & Copernicus 实时",
    radar_title: "森林评估雷达与空间遥感",
    radar_desc: "实时查询地球观测数据库（包括国际空间站上的 NASA GEDI 空间激光雷达、欧空局 Copernicus Sentinel-2 多光谱传感器以及 Landsat 8/9 任务），以评估国家级的森林高度、密度和生物量碳储量。",
    sat_esri: "Esri 卫星",
    nasa_blue: "NASA 蓝色弹珠",
    search_placeholder: "搜索国家（例如：喀麦隆、马达加斯加、加拿大、法国...）",
    shortcuts: "快速评估快捷方式：",
    coordinates: "中心地理坐标：",
    not_detected: "未检测到",
    secure_indexing: "安全卫星索引",
    error_title: "空间连接错误：",
    loading_title: "卫星分析进行中...",
    loading_desc: "正在查询遥感服务器和地面实况森林剖面...",
    source_label: "来源：",
    sat_status_ok: "卫星正常",
    canopy_height: "林冠高度 (NASA GEDI 激光雷达)",
    canopy_height_desc: "从国际空间站轨道通过脉冲激光测量的平均垂直树高。",
    canopy_density: "林冠密度 (Sentinel-2)",
    canopy_density_desc: "根据 10 米多光谱图像外推的森林地表覆盖比例。",
    dry_biomass: "干生物量",
    dry_biomass_sub: "地上和地下物质",
    annual_trend: "年度趋势",
    annual_trend_sub: "林冠净损失或收益",
    forest_ecosystems: "已识别的森林生态系统：",
    space_sensors: "覆盖该区域的空间传感器：",
    apply_success: "数据应用成功！",
    apply_btn: "应用到平衡模型",
    apply_note: "这将在整个软件中，将模型参数（面积、平均碳汇和排放范围）更新为真实的卫星读数。",
    no_data_title: "未加载卫星数据",
    no_data_desc: "搜索国家或点击快捷方式以加载 NASA / GEDI 的空间观测数据。",
    metres: "米",
    analyse: "分析"
  },
  ja: {
    obs_data: "地球観測データ",
    live_badge: "NASA & Copernicus ライブ",
    radar_title: "森林評価レーダー＆宇宙リモートセンシング",
    radar_desc: "国規模での林冠高、森林密度、およびバイオマス炭素蓄積量を評価するため、リアルタイムの地球観測データベース（ISS搭載のNASA GEDI宇宙ライダー、欧州宇宙機関のCopernicus Sentinel-2マルチスペクトルセンサー、Landsat 8/9ミッションなど）を参照します。",
    sat_esri: "Esri 衛星",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "国を検索（例：カメルーン、マダガスカル、カナダ、フランス...）",
    shortcuts: "迅速評価ショートカット：",
    coordinates: "中心地理座標：",
    not_detected: "検出なし",
    secure_indexing: "安全な衛星インデックス",
    error_title: "宇宙接続エラー：",
    loading_title: "衛星分析進行中...",
    loading_desc: "リモートセンシングサーバーと実測森林プロファイルを照会中...",
    source_label: "情報源：",
    sat_status_ok: "衛星稼働中",
    canopy_height: "林冠高 (NASA GEDI ライダー)",
    canopy_height_desc: "ISS軌道からのパルスレーザーによって測定された平均垂直樹高。",
    canopy_density: "林冠密度 (Sentinel-2)",
    canopy_density_desc: "10mマルチスペクトル画像から推定された森林地表被覆率。",
    dry_biomass: "乾燥バイオマス",
    dry_biomass_sub: "地上部および地下部有機物",
    annual_trend: "年間傾向",
    annual_trend_sub: "純林冠増減率",
    forest_ecosystems: "同定された森林生態系：",
    space_sensors: "エリアをカバーする宇宙センサー：",
    apply_success: "データ適用に成功しました！",
    apply_btn: "バランスモデルに適用",
    apply_note: "これにより、ソフトウェア全体のモデルパラメータ（面積、平均吸収率、および排出量範囲）が実際の衛星観測値に更新されます。",
    no_data_title: "衛星データ未読込",
    no_data_desc: "国を検索するかショートカットをクリックして、NASA / GEDIの宇宙観測データを読み込んでください。",
    metres: "メートル",
    analyse: "解析"
  },
  ko: {
    obs_data: "지구 관측 데이터",
    live_badge: "NASA & Copernicus 실시간",
    radar_title: "삼림 평가 레이더 및 우주 원격 탐사",
    radar_desc: "실시간 지구 관측 데이터베이스(ISS의 NASA GEDI 우주 라이더, ESA Copernicus Sentinel-2 다중 스펙트럼 센서, Landsat 8/9 미션 등)를 조회하여 국가 규모의 수고 높이, 삼림 밀도 및 바이오매스 탄소 저장량을 평가합니다.",
    sat_esri: "Esri 위성",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "국가 검색 (예: 카메룬, 마다가스카르, 캐나다, 프랑스...)",
    shortcuts: "빠른 평가 바로가기:",
    coordinates: "중심 지리 좌표:",
    not_detected: "감지되지 않음",
    secure_indexing: "보안 위성 인덱싱",
    error_title: "우주 연결 오류:",
    loading_title: "위성 분석 진행 중...",
    loading_desc: "원격 탐사 서버 및 지상 실측 삼림 프로필을 조회하는 중...",
    source_label: "출처:",
    sat_status_ok: "위성 상태 양호",
    canopy_height: "수고 높이 (NASA GEDI 라이더)",
    canopy_height_desc: "ISS 궤도에서 펄스 레이저를 통해 측정한 평균 수직 나무 높이.",
    canopy_density: "수관 밀도 (Sentinel-2)",
    canopy_density_desc: "10m 다중 스펙트럼 이미지를 기반으로 추정된 삼림 피복율.",
    dry_biomass: "건조 바이오매스",
    dry_biomass_sub: "지상 및 지하 물질",
    annual_trend: "연간 트렌드",
    annual_trend_sub: "수관 순 손실 또는 증가율",
    forest_ecosystems: "식별된 삼림 생태계:",
    space_sensors: "지역을 커버하는 우주 센서:",
    apply_success: "데이터 적용 완료!",
    apply_btn: "균형 모델에 적용",
    apply_note: "이 동작은 전체 소프트웨어에서 분석 매개변수(면적, 평균 흡수율, 배출 범위)를 실제 위성 판독값으로 변경합니다.",
    no_data_title: "위성 데이터 로드되지 않음",
    no_data_desc: "NASA / GEDI의 우주 관측 데이터를 로드하려면 국가를 검색하거나 단축키를 클릭하세요.",
    metres: "미터",
    analyse: "분석"
  },
  sw: {
    obs_data: "Data za Uchunguzi wa Dunia",
    live_badge: "NASA & Copernicus Live",
    radar_title: "Rada ya Tathmini ya Misitu na Sensa ya mbali ya Anga",
    radar_desc: "Angalia hifadhidata za uchunguzi wa dunia kwa wakati halisi (hasa lidar ya anga ya GEDI ya NASA iliyo kwenye ISS, sensorer za Copernicus Sentinel-2 za ESA na misheni ya Landsat 8/9) ili kutathmini urefu wa miti, msongamano wa misitu, na hifadhi za kaboni za misitu katika kiwango cha kitaifa.",
    sat_esri: "Satelaiti ya Esri",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "Tafuta nchi (k.v., Cameroon, Madagascar, Canada, Ufaransa...)",
    shortcuts: "Njia za mkato za tathmini ya haraka:",
    coordinates: "Kuratibu za kijiografia za katikati:",
    not_detected: "Haipatikani",
    secure_indexing: "Uorodheshaji salama wa satelaiti",
    error_title: "Hitilafu ya unganisho la anga:",
    loading_title: "Uchambuzi wa Satelaiti unaendelea...",
    loading_desc: "Kuuliza seva za sensorer za mbali na profaili za misitu ya ardhini...",
    source_label: "Chanzo:",
    sat_status_ok: "SATELAITI OK",
    canopy_height: "Urefu wa Mti (Lidar NASA GEDI)",
    canopy_height_desc: "Urefu wa wastani wa miti uliopimwa na lasers kutoka mzunguko wa ISS.",
    canopy_density: "Msongamano wa Misitu (Sentinel-2)",
    canopy_density_desc: "Sehemu ya ufunikaji wa misitu ardhini iliyotolewa kutoka kwa picha za Copernicus.",
    dry_biomass: "Biomass Kavu",
    dry_biomass_sub: "Vitu vya juu ya ardhi na chini ya ardhi",
    annual_trend: "Mwelekeo wa Mwaka",
    annual_trend_sub: "Kupoteza au kupata kwa msongamano wa msitu",
    forest_ecosystems: "Mifumo ya Misitu Iliyotambuliwa:",
    space_sensors: "Sensa za Anga Zinazofunika Eneo hishi:",
    apply_success: "Data Imefanikiwa Kutumika!",
    apply_btn: "Tumia kwenye Mfano wa Mizani",
    apply_note: "Hii itasasisha vigezo vya mfano (Eneo, Msongamano wa wastani, na upeo wa uzalishaji kiasi) na vipimo vya kweli vya satelaiti katika programu nzima.",
    no_data_title: "Hakuna data ya satelaiti iliyopakiwa",
    no_data_desc: "Tafuta nchi au bonyeza njia ya mkato ili kupakia data ya uchunguzi wa anga kutoka NASA / GEDI.",
    metres: "mita",
    analyse: "Changanua"
  },
  mg: {
    obs_data: "Fandinihana ny tany amin'ny alalan'ny zanabolana",
    live_badge: "NASA & Copernicus Mivantana",
    radar_title: "Radar Fandinihana ny Ala sy Fandrefesana avy amin'ny Zanabolana",
    radar_desc: "Zahao mivantana ny tahirin-kevitra fandinihana ny tany (indrindra ny lidar NASA GEDI ao amin'ny ISS, sy ny Copernicus Sentinel-2 avy amin'ny ESA ary ny Landsat 8/9) handrefesana ny haavon'ny ala sy ny hakitrony ary ny biomasse misy manerana ny firenena iray.",
    sat_esri: "Zanabolana Esri",
    nasa_blue: "NASA Blue Marble",
    search_placeholder: "Hikaroka firenena (ohatra: Cameroun, Madagascar, Canada, France...)",
    shortcuts: "Raccourcis fikarohana haingana :",
    coordinates: "Toerana ara-jeografia eo afovoany :",
    not_detected: "Tsy hita",
    secure_indexing: "Fikarohana zanabolana azo antoka",
    error_title: "Tsy fahombiazan'ny fifandraisana :",
    loading_title: "Andalana fandinihana zanabolana...",
    loading_desc: "Eo am-pikarohana ny mombamomba ny ala amin'ny zanabolana...",
    source_label: "Loharano :",
    sat_status_ok: "ZANABOLANA OK",
    canopy_height: "Haavon'ny tampon'ala (Lidar NASA GEDI)",
    canopy_height_desc: "Haavony refesina amin'ny laser avy amin'ny orbitra ISS.",
    canopy_density: "Hakitr'ala (Sentinel-2)",
    canopy_density_desc: "Haben'ny ala manarona ny tany azo avy amin'ny sary multi-spectrale 10m.",
    dry_biomass: "Biomasse maina",
    dry_biomass_sub: "Harena ambon'ny tany & ambanin'ny tany",
    annual_trend: "Fironana isan-taona",
    annual_trend_sub: "Fahaverezana na fahazoana ala",
    forest_ecosystems: "Karazan-javaboary hita ao amin'ny ala :",
    space_sensors: "Fitaovana zanabolana mijery ny faritra :",
    apply_success: "Mombamomba zanabolana nampiharina !",
    apply_btn: "Hampiditra ao amin'ny kajy",
    apply_note: "Ity hetsika ity dia hanolo ny tondro (Superficie, Tahan'ny karbônina ary ny emissions) amin'ireo tondro zanabolana tena izy ireo manerana ny rindrambaiko.",
    no_data_title: "Tsy misy mombamomba zanabolana",
    no_data_desc: "Mikaroha firenena iray na tsindrio ny raccourcis eo ankavanana handefasana ny mombamomba zanabolana NASA / GEDI.",
    metres: "metatra",
    analyse: "Handinika"
  }
};

export default function SatelliteRadar({ currentLang, profile, onApplyProfile }: SatelliteRadarProps) {
  const texts = RADAR_LOCAL_TEXTS[currentLang] || RADAR_LOCAL_TEXTS["fr"];
  const getLoc = (key: keyof typeof RADAR_LOCAL_TEXTS["fr"]) => texts[key];

  const [searchTerm, setSearchTerm] = useState(profile.name);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [satelliteData, setSatelliteData] = useState<SatelliteData | null>(null);
  const [applied, setApplied] = useState(false);
  const [mapType, setMapType] = useState<"esri" | "nasa">("esri");

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);

  // Suggested countries for quick access
  const QUICK_SUGGESTIONS = [
    { name: "Cameroun", desc: "Bassin du Congo" },
    { name: "Gabon", desc: "88% de couvert" },
    { name: "RDC", desc: "Deuxième poumon" },
    { name: "Brésil", desc: "Amazonie" },
    { name: "Indonésie", desc: "Tourbières" },
    { name: "Madagascar", desc: "Endémisme" },
    { name: "France", desc: "Forêt tempérée" },
  ];

  // Fetch satellite data for a country
  const fetchSatelliteData = async (countryName: string) => {
    setLoading(true);
    setError(null);
    setApplied(false);
    try {
      const response = await fetch("/api/satellite-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countryName }),
      });
      if (!response.ok) {
        throw new Error("Impossible de récupérer les données satellites.");
      }
      const result = await response.json();
      if (result.data) {
        setSatelliteData(result.data);
        setSearchTerm(result.data.name);
      } else {
        throw new Error("Aucun résultat exploitable retourné par les bases satellitaires.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Une erreur est survenue lors de la connexion aux bases satellitaires.");
    } finally {
      setLoading(false);
    }
  };

  // On mount, load Kamerun as default satellite profile
  useEffect(() => {
    fetchSatelliteData(profile.name);
  }, []);

  // Dynamically load Leaflet CDN and handle Map Initialization
  useEffect(() => {
    let isMounted = true;

    // Load Leaflet CSS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // Load Leaflet JS
    const initLeaflet = () => {
      const L = (window as any).L;
      if (!L || !mapContainerRef.current || !isMounted) return;

      // If map is already initialized, don't re-init
      if (!mapRef.current) {
        // Initialize map
        const initialLat = satelliteData?.latitude || 5.5;
        const initialLng = satelliteData?.longitude || 12.5;

        mapRef.current = L.map(mapContainerRef.current, {
          center: [initialLat, initialLng],
          zoom: 5,
          zoomControl: true,
          attributionControl: false
        });

        // Add ESRI Satellite Layer by default
        const tileUrl = mapType === "esri" 
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://map1.vis.earthdata.nasa.gov/wmts-webmerc/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg";

        tileLayerRef.current = L.tileLayer(tileUrl, {
          maxZoom: 18,
        }).addTo(mapRef.current);

        // Add custom marker
        markerRef.current = L.marker([initialLat, initialLng]).addTo(mapRef.current);
      }
    };

    if (!(window as any).L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = initLeaflet;
      document.body.appendChild(script);
    } else {
      initLeaflet();
    }

    return () => {
      isMounted = false;
    };
  }, [satelliteData === null]);

  // Handle map center panning on satelliteData changes
  useEffect(() => {
    const L = (window as any).L;
    if (L && mapRef.current && satelliteData) {
      const { latitude, longitude } = satelliteData;
      mapRef.current.setView([latitude, longitude], 5);
      
      if (markerRef.current) {
        markerRef.current.setLatLng([latitude, longitude]);
        markerRef.current.bindPopup(`<b>${satelliteData.name}</b><br/>Surveillance Satellite Active`).openPopup();
      }

      // Update tile layers if toggled
      if (tileLayerRef.current) {
        const tileUrl = mapType === "esri"
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://map1.vis.earthdata.nasa.gov/wmts-webmerc/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg";
        
        tileLayerRef.current.setUrl(tileUrl);
      }
    }
  }, [satelliteData, mapType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      fetchSatelliteData(searchTerm.trim());
    }
  };

  const handleApplyProfile = () => {
    if (!satelliteData) return;
    
    const newProfile: CountryProfile = {
      name: satelliteData.name,
      forestAreaHectares: satelliteData.forestAreaHectares,
      averageCaptureRate: satelliteData.averageCaptureRate,
      emissionsScope1: satelliteData.emissionsScope1,
      emissionsScope2: satelliteData.emissionsScope2,
      emissionsScope3: satelliteData.emissionsScope3,
      eligiblePercentage: satelliteData.eligiblePercentage,
      carbonPrice: satelliteData.carbonPrice,
    };

    onApplyProfile(newProfile);
    setApplied(true);
    setTimeout(() => setApplied(false), 3000);
  };

  return (
    <div id="satellite-radar-section" className="space-y-6">
      
      {/* Introduction Card */}
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-white shadow-md">
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-green-700 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                {getLoc("obs_data")}
              </span>
              <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-500/30 font-mono">
                {getLoc("live_badge")}
              </span>
            </div>
            <h2 className="text-xl font-black font-sans tracking-tight flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-400 animate-spin-slow" />
              {getLoc("radar_title")}
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              {getLoc("radar_desc")}
            </p>
          </div>
          
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMapType("esri")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                mapType === "esri"
                  ? "bg-green-700 text-white shadow-md"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {getLoc("sat_esri")}
            </button>
            <button
              type="button"
              onClick={() => setMapType("nasa")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                mapType === "nasa"
                  ? "bg-green-700 text-white shadow-md"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {getLoc("nasa_blue")}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Map & Search (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Search Box */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={getLoc("search_placeholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm py-3 pl-10 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700 font-medium"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-5 rounded-xl text-sm font-bold shadow transition-all flex items-center gap-2 cursor-pointer"
              >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : getLoc("analyse")}
              </button>
            </form>

            {/* Suggested Shortcuts */}
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">
                {getLoc("shortcuts")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SUGGESTIONS.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setSearchTerm(s.name);
                      fetchSatelliteData(s.name);
                    }}
                    className="bg-slate-100 hover:bg-green-50 hover:text-green-800 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg border border-slate-200 hover:border-green-300 transition-all cursor-pointer font-medium"
                  >
                    {s.name} <span className="text-[10px] text-slate-400 font-normal">({s.desc})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Map Container */}
          <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-sm overflow-hidden">
            <div 
              ref={mapContainerRef} 
              className="h-[420px] w-full rounded-xl z-10 border border-slate-200 shadow-inner bg-slate-950" 
            />
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 px-1 font-mono">
              <span>{getLoc("coordinates")} {satelliteData ? `${satelliteData.latitude.toFixed(2)}°N, ${satelliteData.longitude.toFixed(2)}°E` : getLoc("not_detected")}</span>
              <span className="flex items-center gap-1 text-green-700 font-bold">
                <Shield className="h-3 w-3" />
                {getLoc("secure_indexing")}
              </span>
            </div>
          </div>

        </div>

        {/* Right Column: Telemetry & Results (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {error && (
            <div className="bg-rose-50 border border-rose-150 p-4 rounded-2xl text-rose-800 text-xs space-y-1">
              <span className="font-bold block">{getLoc("error_title")}</span>
              <p>{error}</p>
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center space-y-4 h-[590px] flex flex-col justify-center items-center">
              <div className="w-12 h-12 border-4 border-green-100 border-t-green-700 rounded-full animate-spin" />
              <div className="space-y-1.5 max-w-xs mx-auto">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                  {getLoc("loading_title")}
                </h4>
                <p className="text-xs text-slate-500 italic">
                  {getLoc("loading_desc")}
                </p>
              </div>
            </div>
          ) : satelliteData ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6 flex flex-col justify-between min-h-[590px]">
              
              <div className="space-y-5">
                {/* Header Profile Name */}
                <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 font-sans">
                      {satelliteData.name}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <Database className="h-3.5 w-3.5" />
                      {getLoc("source_label")} {satelliteData.sourceSatelliteDatabase}
                    </span>
                  </div>
                  <span className="bg-green-50 text-green-800 border border-green-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                    {getLoc("sat_status_ok")}
                  </span>
                </div>

                {/* Commentary */}
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-150 p-3 rounded-xl leading-relaxed italic">
                  « {satelliteData.commentary} »
                </p>

                {/* Core Lidar & Satellite metrics */}
                <div className="space-y-4">
                  
                  {/* NASA GEDI Canopy Height (m) */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                        {getLoc("canopy_height")}
                      </span>
                      <span className="font-mono bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                        {satelliteData.averageCanopyHeight.toFixed(1)} {getLoc("metres")}
                      </span>
                    </div>
                    {/* Gauge bar */}
                    <div className="w-full bg-slate-150 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-500 h-full transition-all duration-1000"
                        style={{ width: `${Math.min((satelliteData.averageCanopyHeight / 50) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-[9px] text-slate-400">
                      {getLoc("canopy_height_desc")}
                    </p>
                  </div>

                  {/* Copernicus Sentinel-2 Density (%) */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-green-600" />
                        {getLoc("canopy_density")}
                      </span>
                      <span className="font-mono bg-green-50 text-green-700 px-1.5 py-0.5 rounded font-bold">
                        {satelliteData.canopyDensityPercent.toFixed(1)}%
                      </span>
                    </div>
                    {/* Gauge bar */}
                    <div className="w-full bg-slate-150 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-green-600 h-full transition-all duration-1000"
                        style={{ width: `${satelliteData.canopyDensityPercent}%` }}
                      />
                    </div>
                    <p className="text-[9px] text-slate-400">
                      {getLoc("canopy_density_desc")}
                    </p>
                  </div>

                  {/* Deforestation Trend and Biomass */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    
                    <div className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl text-center">
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">{getLoc("dry_biomass")}</span>
                      <span className="font-mono text-sm font-black text-slate-800">
                        {satelliteData.totalBiomassMt.toLocaleString(currentLang === "en" ? "en-US" : "fr-FR")} Mt
                      </span>
                      <p className="text-[8px] text-slate-400 mt-0.5 leading-tight">{getLoc("dry_biomass_sub")}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl text-center">
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">{getLoc("annual_trend")}</span>
                      <span className={`font-mono text-sm font-black flex items-center justify-center gap-1 ${
                        satelliteData.deforestationTrend < 0 ? "text-rose-600" : "text-green-700"
                      }`}>
                        {satelliteData.deforestationTrend > 0 ? "+" : ""}
                        {satelliteData.deforestationTrend.toFixed(2)}%
                      </span>
                      <p className="text-[8px] text-slate-400 mt-0.5 leading-tight">{getLoc("annual_trend_sub")}</p>
                    </div>

                  </div>

                </div>

                {/* Major Ecosystems and Active Missions */}
                <div className="space-y-3.5 border-t border-slate-100 pt-4">
                  
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1 font-mono">
                      {getLoc("forest_ecosystems")}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {satelliteData.majorEcosystemTypes.map((eco) => (
                        <span key={eco} className="bg-slate-100 text-slate-700 text-[10px] py-1 px-2 rounded-lg font-medium">
                          {eco}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1 font-mono">
                      {getLoc("space_sensors")}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {satelliteData.activeSatelliteMissions.map((sat) => (
                        <span key={sat} className="bg-blue-50 text-blue-700 text-[10px] py-1 px-2 rounded-lg font-bold border border-blue-100">
                          🛰️ {sat}
                        </span>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* Action Button: Apply profile data globally */}
              <div className="border-t border-slate-100 pt-4 mt-auto">
                <button
                  type="button"
                  onClick={handleApplyProfile}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    applied
                      ? "bg-green-700 text-white animate-pulse"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {applied ? (
                    <>
                      <Check className="h-4 w-4" />
                      {getLoc("apply_success")}
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4 text-green-400" />
                      {getLoc("apply_btn")}
                    </>
                  )}
                </button>
                <p className="text-[9px] text-slate-400 text-center mt-2 leading-relaxed">
                  {getLoc("apply_note")}
                </p>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center space-y-4 h-[590px] flex flex-col justify-center items-center">
              <Globe className="h-12 w-12 text-slate-300" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-700">{getLoc("no_data_title")}</h4>
                <p className="text-xs text-slate-500 max-w-xs">
                  {getLoc("no_data_desc")}
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
