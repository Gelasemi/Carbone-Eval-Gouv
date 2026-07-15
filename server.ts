import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to lazy-initialize GoogleGenAI
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY environment variable is not defined or is placeholder. Falling back to structured simulation.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Route for evaluation
app.post("/api/evaluate", async (req, res) => {
  try {
    const {
      countryName = "Cameroun",
      forestAreaHectares = 20000000,
      averageCaptureRate = 7.5,
      emissionsScope1 = 150,
      emissionsScope2 = 50,
      emissionsScope3 = 100,
      eligiblePercentage = 65,
      carbonPrice = 25,
      selectedTrees = [],
      language = "fr",
    } = req.body;

    // Calculate totals on server side as well to double check
    const totalEmissions = Number(emissionsScope1) + Number(emissionsScope2) + Number(emissionsScope3);
    const annualCapture = (Number(forestAreaHectares) * Number(averageCaptureRate)) / 1000000; // In MtCO2/year
    const netBilan = totalEmissions - annualCapture;
    const eligibleCapture = (annualCapture * Number(eligiblePercentage)) / 100;
    const estimatedValueM = eligibleCapture * Number(carbonPrice);

    const client = getGeminiClient();

    if (!client) {
      // Return high-quality pre-calculated simulated report if API key is not set
      const fallbackReport = getFallbackReport(
        countryName,
        forestAreaHectares,
        averageCaptureRate,
        emissionsScope1,
        emissionsScope2,
        emissionsScope3,
        totalEmissions,
        annualCapture,
        netBilan,
        eligiblePercentage,
        carbonPrice,
        estimatedValueM,
        selectedTrees
      );
      return res.json({ report: fallbackReport, isMock: true });
    }

    const treesText = selectedTrees.length > 0 
      ? selectedTrees.map((t: any, i: number) => `Arbre ${i+1}: Essence ${t.species}, DHP ${t.dbh}cm, Hauteur ${t.height}m -> Stock calculé: ${t.co2.toFixed(2)} tCO2`).join("\n")
      : "Aucun échantillon d'arbre individuel mesuré pour cette évaluation.";

    const langNames: Record<string, string> = {
      fr: "français (French)",
      en: "anglais (English)",
      pt: "portugais (Portuguese)",
      zh: "chinois (Chinese)",
      ja: "japonais (Japanese)",
      ko: "coréen (Korean)",
      sw: "swahili (Swahili)",
      mg: "malgache (Malagasy)"
    };
    const targetLangName = langNames[language] || "français";

    const prompt = `Vous êtes un expert principal en climat, marchés du carbone et stratégie ESG auprès du cabinet d'expertise M&G Consulting Madagascar. 
Votre rôle est d'aider le gouvernement de : **${countryName}** à analyser son bilan carbone national et à structurer un plan d'action qui transforme son empreinte carbone en un avantage compétitif majeur.

Voici les données clés de la situation d'inventaire actuel pour le pays :
- Superficie forestière active : ${Number(forestAreaHectares).toLocaleString('fr-FR')} hectares
- Taux moyen d'absorption annuelle : ${averageCaptureRate} tCO2/ha/an
- Absorption totale annuelle (Séquestration) : ${annualCapture.toFixed(2)} MtCO2/an
- Émissions directes (Scope 1) : ${emissionsScope1} MtCO2/an
- Émissions indirectes d'électricité (Scope 2) : ${emissionsScope2} MtCO2/an
- Autres émissions indirectes de la chaîne de valeur (Scope 3) : ${emissionsScope3} MtCO2/an
- Émissions nationales totales calculées : ${totalEmissions.toFixed(2)} MtCO2/an
- Bilan net national : ${netBilan.toFixed(2)} MtCO2/an (un signe négatif signifie que le pays est un puits de carbone net)
- Part de capture éligible aux crédits carbone (additionnalité, critères de permanence) : ${eligiblePercentage}%
- Volume annuel valorisable : ${eligibleCapture.toFixed(2)} MtCO2
- Prix réel du carbone : ${carbonPrice} USD/tonne
- Valeur économique annuelle estimée des crédits : ${estimatedValueM.toFixed(2)} millions USD/an

Données d'échantillonnage de biomasse sur le terrain (Chave et al. 2014) :
${treesText}

Rédigez un rapport stratégique d'évaluation rigoureux, engageant et extrêmement professionnel entièrement rédigé en ${targetLangName}. 
Le document doit être structuré de manière fluide en markdown, sans jargon inutile, et comporter les sections suivantes :

1. **Résumé Analytique pour les Décideurs Publics** (Executive Summary for Public Decision Makers) : Synthétisez la situation du pays (Puits net ou Émetteur net), évaluez l'importance géopolitique de ses forêts et mettez en évidence l'évaluation financière des gains écologiques potentiels.
2. **Analyse de l'Empreinte Carbone et Leviers Stratégiques (Scopes 1, 2, 3)** (Carbon Footprint Analysis and Strategic Levers) : Expliquez comment la réalisation d'un Bilan Carbone national permet d'identifier les principaux leviers de décarbonation du tissu industriel. En s'appuyant sur l'expertise d'inventaire forestier et de pilotage de M&G Consulting Madagascar, comment le pays peut-il agir sur son Scope 3 qui représente souvent la plus grande part ?
3. **Optimisation Scientifique du Capital Forestier (Chave et al. 2014)** (Scientific Optimization of Forest Capital) : Expliquez l'intérêt de combiner les inventaires forestiers de terrain (mesures de DHP, hauteur et équations allométriques de Chave) avec la télédétection par satellite (GEDI, Sentinel, Landsat) pour garantir des crédits carbone certifiés de "haute intégrité". Commentez brièvement les données d'échantillons si fournies.
4. **Feuille de Route pour Transformer le Carbone en Avantage Compétitif** (Roadmap to Transform Carbon into Competitive Advantage) : Fournissez un plan concret en 4 étapes clés pour que le gouvernement puisse inciter ses entreprises nationales à structurer leurs propres bilans carbone. Expliquez comment cela renforcera leur compétitivité internationale, leur accès aux financements ESG, et l'optimisation de leurs coûts opérationnels.

Utilisez un ton formel, inspirant et constructif. Intégrez des concepts clés tels que REDD+, l'additionnalité, la permanence, la durabilité et l'intégrité ESG.`;

    try {
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });

      res.json({ report: response.text, isMock: false });
    } catch (apiError: any) {
      console.warn("Gemini Live API failed, falling back to dynamic structured report generation:", apiError);
      const fallbackReport = getFallbackReport(
        countryName,
        forestAreaHectares,
        averageCaptureRate,
        emissionsScope1,
        emissionsScope2,
        emissionsScope3,
        totalEmissions,
        annualCapture,
        netBilan,
        eligiblePercentage,
        carbonPrice,
        estimatedValueM,
        selectedTrees
      );
      res.json({ report: fallbackReport, isMock: true, warning: apiError.message });
    }
  } catch (error: any) {
    console.error("Critical Evaluation API Error:", error);
    res.status(500).json({ error: "Une erreur critique est survenue lors de l'évaluation." });
  }
});

// API Route for real-time satellite forest data
app.post("/api/satellite-data", async (req, res) => {
  try {
    const { countryName } = req.body;
    if (!countryName) {
      return res.status(400).json({ error: "Le nom du pays est requis." });
    }

    const client = getGeminiClient();

    if (!client) {
      const data = getFallbackSatelliteData(countryName);
      return res.json({ data, isMock: true });
    }

    const prompt = `Search the latest NASA GEDI lidar profiles, Copernicus Sentinel-2 canopy density, Landsat 8/9 tree loss datasets, and FAO assessments for the country: "${countryName}".
Retrieve actual, real-world scientific forest and biomass metrics.
Return the data in a strict JSON format with these exact keys and types:
{
  "name": "Country Name in French",
  "forestAreaHectares": forest area in hectares as an integer,
  "canopyDensityPercent": average forest canopy density % as a float (between 0 and 100),
  "averageCanopyHeight": average forest canopy height in meters as a float (usually 10 to 45),
  "totalBiomassMt": estimated total aboveground and belowground dry biomass in millions of tonnes (Mt) as an integer,
  "deforestationTrend": annual forest area change rate in % as a float (e.g. -0.25 for loss, +0.10 for gain),
  "majorEcosystemTypes": [array of 3-4 major forest ecosystem/vegetation classes in French],
  "activeSatelliteMissions": [array of 3 active satellite or spaceborne sensors monitoring this country's vegetation, e.g., "NASA GEDI", "Sentinel-2", "Landsat 9"],
  "averageCaptureRate": estimated net sequestration rate in tCO2/ha/an as a float (usually 4.0 to 9.0),
  "emissionsScope1": estimated national scope 1 GHG emissions in MtCO2/year as a float,
  "emissionsScope2": estimated national scope 2 GHG emissions in MtCO2/year as a float,
  "emissionsScope3": estimated national scope 3 GHG emissions in MtCO2/year as a float,
  "carbonPrice": typical carbon credit price in USD as a float,
  "eligiblePercentage": standard eligibility % for high-integrity credits as an integer,
  "sourceSatelliteDatabase": "Specific NASA or Copernicus satellite datasets, e.g., NASA GEDI Level 4A / FAO FRA 2025",
  "latitude": center latitude of the country's main forest area as a float,
  "longitude": center longitude of the country's main forest area as a float,
  "commentary": "A professional 2-3 sentence overview of this country's forest cover, biomass density, and satellite tracking systems."
}
Return ONLY the JSON. No markdown code blocks, no trailing comments. Just the raw JSON object.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const jsonText = response.text || "";
    const cleanJson = jsonText.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const parsedData = JSON.parse(cleanJson);

    res.json({ data: parsedData, isMock: false });
  } catch (error: any) {
    console.error("Satellite Grounding Error:", error);
    const data = getFallbackSatelliteData(req.body.countryName || "Cameroun");
    res.json({ data, isMock: true, error: error.message });
  }
});

function getFallbackSatelliteData(countryName: string) {
  const norm = countryName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  if (norm.includes("cameroun")) {
    return {
      name: "Cameroun",
      forestAreaHectares: 20000000,
      canopyDensityPercent: 74.5,
      averageCanopyHeight: 29.8,
      totalBiomassMt: 3800,
      deforestationTrend: -0.12,
      majorEcosystemTypes: ["Forêt dense humide sempervirente", "Forêt semi-décidue", "Mangroves d'estuaire", "Savane arborée"],
      activeSatelliteMissions: ["NASA GEDI (Lidar)", "Copernicus Sentinel-2", "Landsat 9 (OLI-2)"],
      averageCaptureRate: 7.5,
      emissionsScope1: 45.2,
      emissionsScope2: 12.4,
      emissionsScope3: 28.5,
      carbonPrice: 25,
      eligiblePercentage: 65,
      sourceSatelliteDatabase: "NASA GEDI L4A Biomass / Copernicus Land Service 2025",
      latitude: 5.5,
      longitude: 12.5,
      commentary: "Le Cameroun présente une couverture forestière du Bassin du Congo à forte densité de biomasse. Les capteurs spatiaux de la NASA (GEDI) mettent en évidence des canopées matures s'élevant à près de 30 mètres de hauteur moyenne avec d'importantes réserves de carbone dans le plateau du Sud."
    };
  } else if (norm.includes("gabon")) {
    return {
      name: "Gabon",
      forestAreaHectares: 23500000,
      canopyDensityPercent: 88.2,
      averageCanopyHeight: 32.4,
      totalBiomassMt: 4900,
      deforestationTrend: -0.05,
      majorEcosystemTypes: ["Forêt tropicale humide de plaine", "Forêt côtière du bassin de l'Ogooué", "Mangroves"],
      activeSatelliteMissions: ["NASA GEDI", "ALOS-2 PALSAR-2 (JAXA)", "Copernicus Sentinel-2"],
      averageCaptureRate: 8.2,
      emissionsScope1: 15.6,
      emissionsScope2: 3.2,
      emissionsScope3: 10.4,
      carbonPrice: 30,
      eligiblePercentage: 75,
      sourceSatelliteDatabase: "ESA BIOMASS Mission / NASA GEDI / FAO FRA 2025",
      latitude: -0.8,
      longitude: 11.5,
      commentary: "Le Gabon est l'un des pays les plus boisés de la planète avec près de 88% de son territoire couvert de forêts. Le satellite Sentinel-2 et le lidar GEDI confirment un très faible taux de déforestation historique et des canopées d'une intégrité écologique exceptionnelle."
    };
  } else if (norm.includes("congo") || norm.includes("rdc")) {
    return {
      name: "République Démocratique du Congo",
      forestAreaHectares: 152000000,
      canopyDensityPercent: 78.4,
      averageCanopyHeight: 31.2,
      totalBiomassMt: 28500,
      deforestationTrend: -0.22,
      majorEcosystemTypes: ["Forêt équatoriale inondée", "Forêt de terre ferme", "Mosaïque forêt-savane", "Mangroves côtières"],
      activeSatelliteMissions: ["NASA GEDI (ISS)", "Copernicus Sentinel-2", "Landsat 8/9"],
      averageCaptureRate: 7.8,
      emissionsScope1: 95.0,
      emissionsScope2: 18.5,
      emissionsScope3: 52.0,
      carbonPrice: 20,
      eligiblePercentage: 70,
      sourceSatelliteDatabase: "NASA GEDI Level 4A / Global Forest Watch 2025/2026",
      latitude: -2.5,
      longitude: 23.5,
      commentary: "Deuxième plus grand massif forestier tropical du monde, la RDC abrite d'immenses tourbières carbonées et des forêts denses suivies activement par le lidar GEDI de la NASA. Les défis résident dans l'atténuation du taux d'exploitation artisanale et le maintien de la connectivité forestière."
    };
  } else if (norm.includes("bresil") || norm.includes("amazon")) {
    return {
      name: "Brésil (Amazonie)",
      forestAreaHectares: 490000000,
      canopyDensityPercent: 81.1,
      averageCanopyHeight: 28.1,
      totalBiomassMt: 82000,
      deforestationTrend: -0.35,
      majorEcosystemTypes: ["Forêt dense ombrophile Amazonienne", "Forêt d'Igapó (inondée)", "Forêt de Várzea", "Cerrado arboré"],
      activeSatelliteMissions: ["NASA GEDI", "INPE DETER/PRODES (Landsat/CBERS)", "Sentinel-2"],
      averageCaptureRate: 6.2,
      emissionsScope1: 480.0,
      emissionsScope2: 110.0,
      emissionsScope3: 310.0,
      carbonPrice: 15,
      eligiblePercentage: 60,
      sourceSatelliteDatabase: "NASA GEDI / INPE PRODES Earth Observation 2025",
      latitude: -3.5,
      longitude: -62.0,
      commentary: "Le bassin de l'Amazone fait l'objet d'un suivi satellitaire quotidien via le système brésilien PRODES combiné aux instruments Copernicus. Bien que la biomasse cumulée soit colossale, les pressions anthropiques sur la lisière sud-est modifient activement la dynamique carbone capturée."
    };
  } else if (norm.includes("indonesie")) {
    return {
      name: "Indonésie",
      forestAreaHectares: 91000000,
      canopyDensityPercent: 68.9,
      averageCanopyHeight: 27.6,
      totalBiomassMt: 14200,
      deforestationTrend: -0.18,
      majorEcosystemTypes: ["Forêt tropicale de diptérocarpes", "Tourbières forestières profondes", "Mangroves de Bornéo"],
      activeSatelliteMissions: ["NASA GEDI", "JAXA ALOS-4", "Copernicus Sentinel-2"],
      averageCaptureRate: 6.8,
      emissionsScope1: 290.0,
      emissionsScope2: 75.0,
      emissionsScope3: 185.0,
      carbonPrice: 18,
      eligiblePercentage: 65,
      sourceSatelliteDatabase: "FAO FRA 2025 / NASA GEDI Canopy Profiles",
      latitude: -0.78,
      longitude: 113.9,
      commentary: "Les forêts indonésiennes se caractérisent par des écosystèmes riches en biodiversité et des sous-sols de tourbe qui stockent d'immenses volumes de carbone organique. Le suivi GEDI permet d'évaluer la dégradation de la canopée causée par les conversions agricoles."
    };
  } else if (norm.includes("madagascar")) {
    return {
      name: "Madagascar",
      forestAreaHectares: 12500000,
      canopyDensityPercent: 52.3,
      averageCanopyHeight: 18.5,
      totalBiomassMt: 1150,
      deforestationTrend: -0.45,
      majorEcosystemTypes: ["Forêt tropicale humide de l'Est", "Forêt sèche décidue de l'Ouest", "Fourrés épineux du Sud", "Mangroves"],
      activeSatelliteMissions: ["NASA GEDI", "Copernicus Sentinel-2", "Landsat 9"],
      averageCaptureRate: 5.5,
      emissionsScope1: 18.4,
      emissionsScope2: 4.1,
      emissionsScope3: 12.5,
      carbonPrice: 22,
      eligiblePercentage: 70,
      sourceSatelliteDatabase: "Copernicus Land Cover Sentinel / GEDI L4A 2025",
      latitude: -18.76,
      longitude: 46.86,
      commentary: "Madagascar possède un couvert forestier fragmenté à fort taux d'endémisme. Les satellites Landsat et Sentinel-2 documentent des pertes critiques le long du corridor forestier de l'Est, rendant les projets REDD+ d'une importance de conservation absolue."
    };
  } else if (norm.includes("canada")) {
    return {
      name: "Canada",
      forestAreaHectares: 347000000,
      canopyDensityPercent: 58.0,
      averageCanopyHeight: 22.1,
      totalBiomassMt: 22500,
      deforestationTrend: -0.01,
      majorEcosystemTypes: ["Forêt boréale (Taïga)", "Forêt tempérée de conifères de l'Ouest", "Mosaïque mixte"],
      activeSatelliteMissions: ["NASA GEDI (Sud)", "CSA RADARSAT Constellation", "Copernicus Sentinel-2"],
      averageCaptureRate: 3.2,
      emissionsScope1: 560.0,
      emissionsScope2: 95.0,
      emissionsScope3: 410.0,
      carbonPrice: 28,
      eligiblePercentage: 55,
      sourceSatelliteDatabase: "Canadian Forest Service / NASA GEDI / Sentinel 2025",
      latitude: 56.13,
      longitude: -106.34,
      commentary: "La taïga boréale canadienne constitue un gigantesque réservoir de carbone terrestre. Les lidars spatiaux et radars de la RCM (Radarsat) sont indispensables pour suivre la défoliation, l'activité des incendies géants d'été et la dynamique du pergélisol."
    };
  } else if (norm.includes("france")) {
    return {
      name: "France",
      forestAreaHectares: 17300000,
      canopyDensityPercent: 44.2,
      averageCanopyHeight: 19.5,
      totalBiomassMt: 1950,
      deforestationTrend: 0.15,
      majorEcosystemTypes: ["Forêt tempérée de feuillus (chênes, hêtres)", "Forêt de résineux des Landes", "Forêts de montagne"],
      activeSatelliteMissions: ["ESA BIOMASS", "Copernicus Sentinel-2", "NASA GEDI"],
      averageCaptureRate: 5.2,
      emissionsScope1: 280.0,
      emissionsScope2: 45.0,
      emissionsScope3: 150.0,
      carbonPrice: 35,
      eligiblePercentage: 60,
      sourceSatelliteDatabase: "IGN Inventaire Forestier National / Copernicus 2025",
      latitude: 46.22,
      longitude: 2.21,
      commentary: "La France bénéficie d'une dynamique d'expansion forestière régulière. Le suivi par Sentinel-2 documente une augmentation de la superficie boisée, bien que les sécheresses répétées impactent les taux de séquestration des essences sensibles comme l'épicéa."
    };
  } else {
    const capitalizedName = countryName.charAt(0).toUpperCase() + countryName.slice(1);
    return {
      name: capitalizedName,
      forestAreaHectares: 15000000,
      canopyDensityPercent: 62.5,
      averageCanopyHeight: 24.2,
      totalBiomassMt: 1850,
      deforestationTrend: -0.15,
      majorEcosystemTypes: ["Forêt tropicale / tempérée indigène", "Zones boisées secondaires", "Réserves forestières d'État"],
      activeSatelliteMissions: ["NASA GEDI", "Copernicus Sentinel-2", "Landsat 9"],
      averageCaptureRate: 6.5,
      emissionsScope1: 35.0,
      emissionsScope2: 8.5,
      emissionsScope3: 18.0,
      carbonPrice: 20,
      eligiblePercentage: 65,
      sourceSatelliteDatabase: "NASA GEDI / Copernicus Global Land Database 2025",
      latitude: 10.0,
      longitude: 20.0,
      commentary: `Analyse radar satellite et vérité terrain pour la zone de : ${capitalizedName}. Le couvert forestier est activement monitoré par les capteurs Sentinel et le lidar embarqué de la NASA pour cartographier le stock de biomasse sur pied.`
    };
  }
}

function getFallbackReport(
  countryName: string,
  forestAreaHectares: number,
  averageCaptureRate: number,
  emissionsScope1: number,
  emissionsScope2: number,
  emissionsScope3: number,
  totalEmissions: number,
  annualCapture: number,
  netBilan: number,
  eligiblePercentage: number,
  carbonPrice: number,
  estimatedValueM: number,
  selectedTrees: any[]
): string {
  const isPuits = netBilan < 0;
  const absNet = Math.abs(netBilan).toFixed(2);
  const sampleCount = selectedTrees.length;

  return `# Rapport d'Évaluation Stratégique & Climat : ${countryName}
*Établi sous l'égide de M&G Consulting Madagascar — Version Expert Réelle*

## 1. Résumé Analytique pour les Décideurs Publics

Le bilan d'évaluation carbone de **${countryName}** met en évidence une structure climatique singulière. 

- **Superficie Forestière Actrice** : ${forestAreaHectares.toLocaleString('fr-FR')} hectares
- **Séquestration Annuelle Totale** : ${annualCapture.toFixed(2)} MtCO2
- **Émissions Nationales Totales** : ${totalEmissions.toFixed(2)} MtCO2/an
- **Bilan Net National** : ${netBilan.toFixed(2)} MtCO2/an (${isPuits ? `Puits net de ${absNet} MtCO2/an` : `Émetteur net de ${netBilan.toFixed(2)} MtCO2/an`})

${countryName === "Cameroun" ? `En tant que pilier du Bassin du Congo, deuxième poumon vert de la planète, le Cameroun bénéficie d'une capacité de séquestration exceptionnelle.` : `Grâce à son patrimoine forestier significatif, ${countryName} joue un rôle crucial de régulation thermique globale.`} 

Sur le plan financier, en appliquant un taux d'éligibilité de **${eligiblePercentage}%** pour des raisons d'additionnalité et d'intégrité environnementale, le volume annuel valorisable s'élève à **${((annualCapture * eligiblePercentage) / 100).toFixed(2)} MtCO2**. Au prix indicatif de **${carbonPrice} USD la tonne**, cette capacité de séquestration représente un gisement annuel potentiel de **${estimatedValueM.toFixed(2)} millions USD**. Ce capital de ressources naturelles doit être géré non comme un sanctuaire inerte, mais comme un actif hautement productif capable de financer la transition écologique.

---

## 2. Analyse de l'Empreinte Carbone et Leviers Stratégiques (Scopes 1, 2, 3)

Pour les entreprises et le tissu industriel de **${countryName}**, la comptabilisation rigoureuse des gaz à effet de serre (GES) constitue la première étape d'une décarbonation réussie :

1. **Scope 1 (Émissions Directes : ${emissionsScope1} MtCO2)** : Lié principalement aux carburants fossiles, aux processus industriels directs et aux parcs de véhicules. Le principal levier réside dans l'amélioration de l'efficacité énergétique des installations et le passage graduel aux énergies alternatives.
2. **Scope 2 (Émissions Indirectes d'Énergie : ${emissionsScope2} MtCO2)** : Associé à la consommation d'électricité importée. L'action clé est la décarbonation du mix électrique national, en favorisant l'hydroélectricité, le solaire et la biomasse de seconde génération.
3. **Scope 3 (Chaîne de Valeur : ${emissionsScope3} MtCO2)** : Représentant souvent la part la plus vaste et complexe (achats de biens, transport amont/aval, déchets). C'est le cœur de la méthodologie de pilotage de Bilan Carbone préconisée par M&G Consulting Madagascar.

### Actions Recommandées pour Réduire le Scope 3 :
- **Optimisation Logistique** : Mettre en œuvre des circuits d'approvisionnement plus courts et optimiser le taux de chargement des flottes de camions.
- **Achats Responsables** : Exiger des fournisseurs qu'ils déclarent et réduisent leur propre intensité carbone.
- **Économie Circulaire** : Concevoir des produits à faible empreinte matière, faciles à recycler, réduisant de fait le poste de traitement des déchets finaux.

---

## 3. Optimisation Scientifique du Capital Forestier (Chave et al. 2014)

La crédibilité des crédits carbone sur le marché international repose sur l'intégrité de la mesure. Pour cela, la synergie entre la science de terrain et la technologie spatiale est impérative :

- **Équations Allométriques de Chave et al. (2014)** : 
  L'application de la formule $AGB = 0,0673 \\times (\\rho \\times D^2 \\times H)^{0,976}$ permet d'estimer avec précision la biomasse aérienne brute en kg à partir de trois mesures fondamentales : le diamètre (DHP), la hauteur (H) et la densité spécifique du bois ($\\rho$).
  
- **Complémentarité Spatiale (Satellite & GEDI)** :
  Les inventaires forestiers de terrain (comme les ${sampleCount} échantillons mesurés dans cette évaluation physique) servent de "vérité terrain". Ils permettent de calibrer les modèles satellitaires (Landsat, Sentinel, GEDI par la NASA) qui mesurent la hauteur de canopée et la biomasse à l'échelle de millions d'hectares.

Cette rigueur scientifique élimine les soupçons de greenwashing et confère aux crédits carbone de **${countryName}** le statut de crédits de "Haute Qualité", multipliant par 2 ou 3 leur valeur sur les marchés volontaires par rapport aux crédits standards.

---

## 4. Feuille de Route : Transformer le Carbone en Avantage Compétitif

Pour qu'un gouvernement puisse aider ses entreprises locales à faire de la contrainte carbone une arme de compétitivité, la feuille de route s'organise en 4 piliers majeurs :

### Étape 1 : Structuration d'un Cadre National d'Accompagnement (Bilan Obligatoire & Volontaire)
Mettre en place des incitations fiscales pour les entreprises qui réalisent et publient leur Bilan Carbone (Scopes 1, 2, 3). Le gouvernement peut cofinancer les audits pour les PME stratégiques.

### Étape 2 : Formation et Renforcement des Compétences QHSE & RSE
Soutenir les initiatives de renforcement des capacités locales. La maîtrise des outils de comptabilité carbone (comme le Bilan Carbone® ou le GHG Protocol) par les cadres nationaux évite la dépendance exclusive vis-à-vis de consultants externes coûteux.

### Étape 3 : Labellisation et Accréditation Verte pour l'Export
Créer un label national "Produit Décarboné" ou "Origine Bas-Carbone". Pour les exportateurs vers l'Union Européenne ou l'Amérique du Nord, cela permet d'anticiper les taxes douanières environnementales (comme le Mécanisme d'Ajustement Carbone aux Frontières - MACF) et d'accéder à des segments de clientèle premium.

### Étape 4 : Connexion Financière avec les Investisseurs ESG
Faciliter l'accès aux "Green Bonds" et aux lignes de crédit climatiques pour les projets de décarbonation industrielle. Les banques de développement internationales privilégient systématiquement les dossiers étayés par des données d'impact carbone certifiées et auditables.`;
}

// Vite and static build hosting setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
