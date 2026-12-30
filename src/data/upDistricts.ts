export type AgroZone =
  | "Bhabhar & Tarai"
  | "Western Plain"
  | "Mid-Western Plain"
  | "South-Western Semi-Arid"
  | "Central Plain"
  | "Bundelkhand"
  | "North-Eastern Plain"
  | "Eastern Plain"
  | "Vindhyan";

export type CropId = "wheat" | "potato" | "sugarcane" | "paddy" | "mustard" | "mango" | "pulses";

export interface District {
  id: string;
  name: string;
  nameHi: string;
  division: string;
  zone: AgroZone;
  basin: string;
  lat: number;
  lon: number;
  crops: CropId[];
  coldStorageHub: boolean;
  majorMandi: string;
}

export interface CropProfile {
  id: CropId;
  name: string;
  nameHi: string;
  season: "Rabi" | "Kharif" | "Perennial";
  kcMid: number; // FAO-56 crop coefficient (mid-season)
  idealTempRange: [number, number];
  coldChainPerishable: boolean;
  q10Respiration: number; // Post-harvest respiration Q10 factor
  baseShelfHoursAt15C: number;
  primaryDisease: string;
  primaryDiseaseHi: string;
}

export const CROP_PROFILES: Record<CropId, CropProfile> = {
  wheat: {
    id: "wheat",
    name: "Wheat",
    nameHi: "गेहूँ",
    season: "Rabi",
    kcMid: 1.15,
    idealTempRange: [12, 24],
    coldChainPerishable: false,
    q10Respiration: 1.4,
    baseShelfHoursAt15C: 720,
    primaryDisease: "Yellow & Brown Rust (Puccinia striiformis)",
    primaryDiseaseHi: "पीला और भूरा रतुआ रोग"
  },
  potato: {
    id: "potato",
    name: "Potato",
    nameHi: "आलू",
    season: "Rabi",
    kcMid: 1.15,
    idealTempRange: [14, 22],
    coldChainPerishable: true,
    q10Respiration: 2.1,
    baseShelfHoursAt15C: 120,
    primaryDisease: "Late Blight (Phytophthora infestans)",
    primaryDiseaseHi: "पछेती झुलसा रोग"
  },
  sugarcane: {
    id: "sugarcane",
    name: "Sugarcane",
    nameHi: "गन्ना",
    season: "Perennial",
    kcMid: 1.25,
    idealTempRange: [20, 34],
    coldChainPerishable: true,
    q10Respiration: 2.0,
    baseShelfHoursAt15C: 48,
    primaryDisease: "Red Rot (Colletotrichum falcatum)",
    primaryDiseaseHi: "लाल सड़न रोग"
  },
  paddy: {
    id: "paddy",
    name: "Paddy / Rice",
    nameHi: "धान",
    season: "Kharif",
    kcMid: 1.20,
    idealTempRange: [22, 32],
    coldChainPerishable: false,
    q10Respiration: 1.5,
    baseShelfHoursAt15C: 480,
    primaryDisease: "Rice Blast (Magnaporthe oryzae)",
    primaryDiseaseHi: "झोंका (ब्लास्ट) रोग"
  },
  mustard: {
    id: "mustard",
    name: "Mustard",
    nameHi: "सरसों",
    season: "Rabi",
    kcMid: 1.05,
    idealTempRange: [10, 25],
    coldChainPerishable: false,
    q10Respiration: 1.5,
    baseShelfHoursAt15C: 600,
    primaryDisease: "Alternaria Blight & Aphid Infestation",
    primaryDiseaseHi: "अल्टरनेरिया झुलसा व माहू"
  },
  mango: {
    id: "mango",
    name: "Mango (Dasheri / Langra)",
    nameHi: "आम (दशहरी / लंगड़ा)",
    season: "Perennial",
    kcMid: 0.90,
    idealTempRange: [18, 35],
    coldChainPerishable: true,
    q10Respiration: 2.4,
    baseShelfHoursAt15C: 72,
    primaryDisease: "Powdery Mildew & Anthracnose",
    primaryDiseaseHi: "खर्रा (पाउडरी मिल्ड्यू) व एन्थ्रेक्नोज"
  },
  pulses: {
    id: "pulses",
    name: "Pulses (Gram / Lentil)",
    nameHi: "दलहन (चना / मसूर)",
    season: "Rabi",
    kcMid: 1.00,
    idealTempRange: [12, 26],
    coldChainPerishable: false,
    q10Respiration: 1.4,
    baseShelfHoursAt15C: 720,
    primaryDisease: "Fusarium Wilt & Ascochyta Blight",
    primaryDiseaseHi: "उकठा व एस्कोकाइटा झुलसा"
  }
};

export const AGRO_ZONES: AgroZone[] = [
  "Bhabhar & Tarai",
  "Western Plain",
  "Mid-Western Plain",
  "South-Western Semi-Arid",
  "Central Plain",
  "Bundelkhand",
  "North-Eastern Plain",
  "Eastern Plain",
  "Vindhyan"
];

export const UP_DISTRICTS: District[] = [
  {
    "id": "agra",
    "name": "Agra",
    "nameHi": "आगरा",
    "division": "Agra",
    "zone": "South-Western Semi-Arid",
    "basin": "Yamuna",
    "lat": 27.1767,
    "lon": 78.0081,
    "crops": [
      "potato",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Agra Navin Mandi"
  },
  {
    "id": "firozabad",
    "name": "Firozabad",
    "nameHi": "फिरोजाबाद",
    "division": "Agra",
    "zone": "South-Western Semi-Arid",
    "basin": "Yamuna",
    "lat": 27.1591,
    "lon": 78.3957,
    "crops": [
      "potato",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Shikohabad Mandi"
  },
  {
    "id": "mainpuri",
    "name": "Mainpuri",
    "nameHi": "मैनपुरी",
    "division": "Agra",
    "zone": "South-Western Semi-Arid",
    "basin": "Ganga-Yamuna",
    "lat": 27.2352,
    "lon": 79.0279,
    "crops": [
      "potato",
      "wheat",
      "paddy"
    ],
    "coldStorageHub": true,
    "majorMandi": "Mainpuri Krishi Mandi"
  },
  {
    "id": "mathura",
    "name": "Mathura",
    "nameHi": "मथुरा",
    "division": "Agra",
    "zone": "South-Western Semi-Arid",
    "basin": "Yamuna",
    "lat": 27.4924,
    "lon": 77.6737,
    "crops": [
      "wheat",
      "mustard",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Mathura Mandi Samiti"
  },
  {
    "id": "aligarh",
    "name": "Aligarh",
    "nameHi": "अलीगढ़",
    "division": "Aligarh",
    "zone": "South-Western Semi-Arid",
    "basin": "Ganga-Yamuna",
    "lat": 27.8974,
    "lon": 78.088,
    "crops": [
      "wheat",
      "potato",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Dhanipur Mandi Aligarh"
  },
  {
    "id": "etah",
    "name": "Etah",
    "nameHi": "एटा",
    "division": "Aligarh",
    "zone": "South-Western Semi-Arid",
    "basin": "Ganga",
    "lat": 27.5588,
    "lon": 78.6659,
    "crops": [
      "wheat",
      "potato",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Etah Mandi"
  },
  {
    "id": "hathras",
    "name": "Hathras",
    "nameHi": "हाथरस",
    "division": "Aligarh",
    "zone": "South-Western Semi-Arid",
    "basin": "Yamuna",
    "lat": 27.5983,
    "lon": 78.0504,
    "crops": [
      "potato",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Hathras Krishi Mandi"
  },
  {
    "id": "kasganj",
    "name": "Kasganj",
    "nameHi": "कासगंज",
    "division": "Aligarh",
    "zone": "Mid-Western Plain",
    "basin": "Ganga",
    "lat": 27.8085,
    "lon": 78.6458,
    "crops": [
      "wheat",
      "potato",
      "sugarcane"
    ],
    "coldStorageHub": true,
    "majorMandi": "Kasganj Mandi"
  },
  {
    "id": "ambedkar-nagar",
    "name": "Ambedkar Nagar",
    "nameHi": "अंबेडकर नगर",
    "division": "Ayodhya",
    "zone": "Eastern Plain",
    "basin": "Ghaghara",
    "lat": 26.4059,
    "lon": 82.5359,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Akbarpur Mandi"
  },
  {
    "id": "amethi",
    "name": "Amethi",
    "nameHi": "अमेठी",
    "division": "Ayodhya",
    "zone": "Central Plain",
    "basin": "Gomti",
    "lat": 26.1541,
    "lon": 81.8142,
    "crops": [
      "wheat",
      "paddy",
      "potato"
    ],
    "coldStorageHub": false,
    "majorMandi": "Jais-Gauriganj Mandi"
  },
  {
    "id": "ayodhya",
    "name": "Ayodhya",
    "nameHi": "अयोध्या",
    "division": "Ayodhya",
    "zone": "Eastern Plain",
    "basin": "Ghaghara",
    "lat": 26.7922,
    "lon": 82.1998,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane",
      "mango"
    ],
    "coldStorageHub": true,
    "majorMandi": "Naveen Mandi Ayodhya"
  },
  {
    "id": "barabanki",
    "name": "Barabanki",
    "nameHi": "बाराबंकी",
    "division": "Ayodhya",
    "zone": "Central Plain",
    "basin": "Gomti",
    "lat": 26.924,
    "lon": 81.1844,
    "crops": [
      "potato",
      "paddy",
      "wheat",
      "mango"
    ],
    "coldStorageHub": true,
    "majorMandi": "Barabanki Krishi Mandi"
  },
  {
    "id": "sultanpur",
    "name": "Sultanpur",
    "nameHi": "सुल्तानपुर",
    "division": "Ayodhya",
    "zone": "Eastern Plain",
    "basin": "Gomti",
    "lat": 26.2648,
    "lon": 82.0727,
    "crops": [
      "wheat",
      "paddy",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Sultanpur Mandi"
  },
  {
    "id": "azamgarh",
    "name": "Azamgarh",
    "nameHi": "आज़मगढ़",
    "division": "Azamgarh",
    "zone": "Eastern Plain",
    "basin": "Ghaghara",
    "lat": 26.0739,
    "lon": 83.1859,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Azamgarh Naveen Mandi"
  },
  {
    "id": "ballia",
    "name": "Ballia",
    "nameHi": "बलिया",
    "division": "Azamgarh",
    "zone": "Eastern Plain",
    "basin": "Ganga-Ghaghara",
    "lat": 25.7581,
    "lon": 84.1497,
    "crops": [
      "paddy",
      "wheat",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Ballia Mandi Samiti"
  },
  {
    "id": "mau",
    "name": "Mau",
    "nameHi": "मऊ",
    "division": "Azamgarh",
    "zone": "Eastern Plain",
    "basin": "Ghaghara",
    "lat": 25.9417,
    "lon": 83.5611,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Mau Krishi Mandi"
  },
  {
    "id": "budaun",
    "name": "Budaun",
    "nameHi": "बदायूँ",
    "division": "Bareilly",
    "zone": "Mid-Western Plain",
    "basin": "Ganga",
    "lat": 28.0362,
    "lon": 79.1265,
    "crops": [
      "wheat",
      "potato",
      "sugarcane",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Budaun Mandi"
  },
  {
    "id": "bareilly",
    "name": "Bareilly",
    "nameHi": "बरेली",
    "division": "Bareilly",
    "zone": "Mid-Western Plain",
    "basin": "Ramganga",
    "lat": 28.367,
    "lon": 79.4304,
    "crops": [
      "sugarcane",
      "wheat",
      "paddy"
    ],
    "coldStorageHub": true,
    "majorMandi": "Delapeer Mandi Bareilly"
  },
  {
    "id": "pilibhit",
    "name": "Pilibhit",
    "nameHi": "पीलीभीत",
    "division": "Bareilly",
    "zone": "Bhabhar & Tarai",
    "basin": "Sharda-Gomti",
    "lat": 28.6312,
    "lon": 79.8044,
    "crops": [
      "sugarcane",
      "paddy",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Pilibhit Mandi"
  },
  {
    "id": "shahjahanpur",
    "name": "Shahjahanpur",
    "nameHi": "शाहजहाँपुर",
    "division": "Bareilly",
    "zone": "Mid-Western Plain",
    "basin": "Ramganga",
    "lat": 27.8837,
    "lon": 79.9122,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": true,
    "majorMandi": "Roza Mandi Shahjahanpur"
  },
  {
    "id": "basti",
    "name": "Basti",
    "nameHi": "बस्ती",
    "division": "Basti",
    "zone": "North-Eastern Plain",
    "basin": "Ghaghara",
    "lat": 26.814,
    "lon": 82.763,
    "crops": [
      "paddy",
      "sugarcane",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Basti Mandi Samiti"
  },
  {
    "id": "sant-kabir-nagar",
    "name": "Sant Kabir Nagar",
    "nameHi": "संत कबीर नगर",
    "division": "Basti",
    "zone": "North-Eastern Plain",
    "basin": "Rapti",
    "lat": 26.783,
    "lon": 83.0706,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Khalilabad Mandi"
  },
  {
    "id": "siddharthnagar",
    "name": "Siddharthnagar",
    "nameHi": "सिद्धार्थनगर",
    "division": "Basti",
    "zone": "North-Eastern Plain",
    "basin": "Rapti",
    "lat": 27.2584,
    "lon": 83.0975,
    "crops": [
      "paddy",
      "wheat",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Naugarh Mandi"
  },
  {
    "id": "banda",
    "name": "Banda",
    "nameHi": "बाँदा",
    "division": "Chitrakoot",
    "zone": "Bundelkhand",
    "basin": "Ken-Yamuna",
    "lat": 25.4763,
    "lon": 80.3395,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Banda Krishi Mandi"
  },
  {
    "id": "chitrakoot",
    "name": "Chitrakoot",
    "nameHi": "चित्रकूट",
    "division": "Chitrakoot",
    "zone": "Bundelkhand",
    "basin": "Yamuna",
    "lat": 25.2011,
    "lon": 80.9167,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Karwi Mandi"
  },
  {
    "id": "hamirpur",
    "name": "Hamirpur",
    "nameHi": "हमीरपुर",
    "division": "Chitrakoot",
    "zone": "Bundelkhand",
    "basin": "Betwa-Yamuna",
    "lat": 25.957,
    "lon": 80.1503,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Rath-Hamirpur Mandi"
  },
  {
    "id": "mahoba",
    "name": "Mahoba",
    "nameHi": "महोबा",
    "division": "Chitrakoot",
    "zone": "Bundelkhand",
    "basin": "Betwa",
    "lat": 25.2921,
    "lon": 79.8722,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Mahoba Mandi"
  },
  {
    "id": "bahraich",
    "name": "Bahraich",
    "nameHi": "बहराइच",
    "division": "Devipatan",
    "zone": "North-Eastern Plain",
    "basin": "Ghaghara",
    "lat": 27.5705,
    "lon": 81.5977,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Bahraich Krishi Mandi"
  },
  {
    "id": "balrampur",
    "name": "Balrampur",
    "nameHi": "बलरामपुर",
    "division": "Devipatan",
    "zone": "North-Eastern Plain",
    "basin": "Rapti",
    "lat": 27.431,
    "lon": 82.1811,
    "crops": [
      "sugarcane",
      "paddy",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Balrampur Mandi"
  },
  {
    "id": "gonda",
    "name": "Gonda",
    "nameHi": "गोंडा",
    "division": "Devipatan",
    "zone": "North-Eastern Plain",
    "basin": "Ghaghara",
    "lat": 27.134,
    "lon": 81.9619,
    "crops": [
      "sugarcane",
      "paddy",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Gonda Naveen Mandi"
  },
  {
    "id": "shravasti",
    "name": "Shravasti",
    "nameHi": "श्रावस्ती",
    "division": "Devipatan",
    "zone": "North-Eastern Plain",
    "basin": "Rapti",
    "lat": 27.5096,
    "lon": 82.0507,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Bhinga Mandi"
  },
  {
    "id": "deoria",
    "name": "Deoria",
    "nameHi": "देवरिया",
    "division": "Gorakhpur",
    "zone": "North-Eastern Plain",
    "basin": "Ghaghara",
    "lat": 26.5024,
    "lon": 83.7791,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Deoria Mandi"
  },
  {
    "id": "gorakhpur",
    "name": "Gorakhpur",
    "nameHi": "गोरखपुर",
    "division": "Gorakhpur",
    "zone": "North-Eastern Plain",
    "basin": "Rapti",
    "lat": 26.7606,
    "lon": 83.3732,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": true,
    "majorMandi": "Mahewa Mandi Gorakhpur"
  },
  {
    "id": "kushinagar",
    "name": "Kushinagar",
    "nameHi": "कुशीनगर",
    "division": "Gorakhpur",
    "zone": "North-Eastern Plain",
    "basin": "Gandak",
    "lat": 26.7403,
    "lon": 83.8889,
    "crops": [
      "sugarcane",
      "paddy",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Padrauna Mandi"
  },
  {
    "id": "maharajganj",
    "name": "Maharajganj",
    "nameHi": "महराजगंज",
    "division": "Gorakhpur",
    "zone": "North-Eastern Plain",
    "basin": "Rapti-Gandak",
    "lat": 27.1449,
    "lon": 83.562,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": false,
    "majorMandi": "Anandnagar Mandi"
  },
  {
    "id": "jalaun",
    "name": "Jalaun",
    "nameHi": "जालौन",
    "division": "Jhansi",
    "zone": "Bundelkhand",
    "basin": "Betwa-Yamuna",
    "lat": 26.1447,
    "lon": 79.3364,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Orai Mandi"
  },
  {
    "id": "jhansi",
    "name": "Jhansi",
    "nameHi": "झांसी",
    "division": "Jhansi",
    "zone": "Bundelkhand",
    "basin": "Betwa",
    "lat": 25.4484,
    "lon": 78.5685,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Jhansi Krishi Mandi"
  },
  {
    "id": "lalitpur",
    "name": "Lalitpur",
    "nameHi": "ललितपुर",
    "division": "Jhansi",
    "zone": "Bundelkhand",
    "basin": "Betwa",
    "lat": 24.6912,
    "lon": 78.4138,
    "crops": [
      "pulses",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": false,
    "majorMandi": "Lalitpur Mandi"
  },
  {
    "id": "auraiya",
    "name": "Auraiya",
    "nameHi": "औरैया",
    "division": "Kanpur",
    "zone": "Central Plain",
    "basin": "Yamuna",
    "lat": 26.4648,
    "lon": 79.5089,
    "crops": [
      "wheat",
      "potato",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Auraiya Mandi"
  },
  {
    "id": "etawah",
    "name": "Etawah",
    "nameHi": "इटावा",
    "division": "Kanpur",
    "zone": "South-Western Semi-Arid",
    "basin": "Yamuna-Chambal",
    "lat": 26.7855,
    "lon": 79.0215,
    "crops": [
      "potato",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Etawah Naveen Mandi"
  },
  {
    "id": "farrukhabad",
    "name": "Farrukhabad",
    "nameHi": "फर्रुखाबाद",
    "division": "Kanpur",
    "zone": "Central Plain",
    "basin": "Ganga",
    "lat": 27.3881,
    "lon": 79.58,
    "crops": [
      "potato",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Satanpur Potato Mandi"
  },
  {
    "id": "kannauj",
    "name": "Kannauj",
    "nameHi": "कन्नौज",
    "division": "Kanpur",
    "zone": "Central Plain",
    "basin": "Ganga",
    "lat": 27.0514,
    "lon": 79.9137,
    "crops": [
      "potato",
      "wheat",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Chhibramau Potato Mandi"
  },
  {
    "id": "kanpur-dehat",
    "name": "Kanpur Dehat",
    "nameHi": "कानपुर देहात",
    "division": "Kanpur",
    "zone": "Central Plain",
    "basin": "Yamuna",
    "lat": 26.405,
    "lon": 79.954,
    "crops": [
      "wheat",
      "potato",
      "pulses"
    ],
    "coldStorageHub": true,
    "majorMandi": "Pukhrayan Mandi"
  },
  {
    "id": "kanpur-nagar",
    "name": "Kanpur Nagar",
    "nameHi": "कानपुर नगर",
    "division": "Kanpur",
    "zone": "Central Plain",
    "basin": "Ganga",
    "lat": 26.4499,
    "lon": 80.3319,
    "crops": [
      "wheat",
      "potato",
      "paddy"
    ],
    "coldStorageHub": true,
    "majorMandi": "Naubasta Mandi Kanpur"
  },
  {
    "id": "hardoi",
    "name": "Hardoi",
    "nameHi": "हरदोई",
    "division": "Lucknow",
    "zone": "Central Plain",
    "basin": "Ganga-Gomti",
    "lat": 27.3943,
    "lon": 80.1311,
    "crops": [
      "wheat",
      "sugarcane",
      "paddy",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Hardoi Krishi Mandi"
  },
  {
    "id": "lakhimpur-kheri",
    "name": "Lakhimpur Kheri",
    "nameHi": "लखीमपुर खीरी",
    "division": "Lucknow",
    "zone": "Bhabhar & Tarai",
    "basin": "Sharda-Ghaghara",
    "lat": 27.9462,
    "lon": 80.7787,
    "crops": [
      "sugarcane",
      "paddy",
      "wheat"
    ],
    "coldStorageHub": true,
    "majorMandi": "Lakhimpur Mandi"
  },
  {
    "id": "lucknow",
    "name": "Lucknow",
    "nameHi": "लखनऊ",
    "division": "Lucknow",
    "zone": "Central Plain",
    "basin": "Gomti",
    "lat": 26.8467,
    "lon": 80.9462,
    "crops": [
      "mango",
      "wheat",
      "potato",
      "paddy"
    ],
    "coldStorageHub": true,
    "majorMandi": "Dubagga Mango & Sabzi Mandi"
  },
  {
    "id": "raebareli",
    "name": "Raebareli",
    "nameHi": "रायबरेली",
    "division": "Lucknow",
    "zone": "Central Plain",
    "basin": "Ganga",
    "lat": 26.2345,
    "lon": 81.2409,
    "crops": [
      "wheat",
      "paddy",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Raebareli Mandi"
  },
  {
    "id": "sitapur",
    "name": "Sitapur",
    "nameHi": "सीतापुर",
    "division": "Lucknow",
    "zone": "Central Plain",
    "basin": "Gomti-Ghaghara",
    "lat": 27.5619,
    "lon": 80.6827,
    "crops": [
      "sugarcane",
      "wheat",
      "paddy",
      "mango"
    ],
    "coldStorageHub": true,
    "majorMandi": "Sitapur Naveen Mandi"
  },
  {
    "id": "unnao",
    "name": "Unnao",
    "nameHi": "उन्नाव",
    "division": "Lucknow",
    "zone": "Central Plain",
    "basin": "Ganga",
    "lat": 26.5393,
    "lon": 80.4878,
    "crops": [
      "wheat",
      "potato",
      "mango"
    ],
    "coldStorageHub": true,
    "majorMandi": "Unnao Mandi"
  },
  {
    "id": "baghpat",
    "name": "Baghpat",
    "nameHi": "बागपत",
    "division": "Meerut",
    "zone": "Western Plain",
    "basin": "Yamuna-Hindon",
    "lat": 28.9428,
    "lon": 77.2276,
    "crops": [
      "sugarcane",
      "wheat",
      "potato"
    ],
    "coldStorageHub": false,
    "majorMandi": "Baraut Mandi"
  },
  {
    "id": "bulandshahr",
    "name": "Bulandshahr",
    "nameHi": "बुलंदशहर",
    "division": "Meerut",
    "zone": "Western Plain",
    "basin": "Ganga",
    "lat": 28.407,
    "lon": 77.8498,
    "crops": [
      "wheat",
      "sugarcane",
      "potato",
      "mango"
    ],
    "coldStorageHub": true,
    "majorMandi": "Bulandshahr Krishi Mandi"
  },
  {
    "id": "gautam-buddha-nagar",
    "name": "Gautam Buddha Nagar",
    "nameHi": "गौतम बुद्ध नगर",
    "division": "Meerut",
    "zone": "Western Plain",
    "basin": "Yamuna-Hindon",
    "lat": 28.4744,
    "lon": 77.504,
    "crops": [
      "wheat",
      "paddy",
      "mustard"
    ],
    "coldStorageHub": true,
    "majorMandi": "Dadri-Noida Mandi"
  },
  {
    "id": "ghaziabad",
    "name": "Ghaziabad",
    "nameHi": "गाजियाबाद",
    "division": "Meerut",
    "zone": "Western Plain",
    "basin": "Hindon",
    "lat": 28.6692,
    "lon": 77.4538,
    "crops": [
      "wheat",
      "sugarcane",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Sahibabad Sabzi Mandi"
  },
  {
    "id": "hapur",
    "name": "Hapur",
    "nameHi": "हापुड़",
    "division": "Meerut",
    "zone": "Western Plain",
    "basin": "Ganga",
    "lat": 28.7306,
    "lon": 77.7759,
    "crops": [
      "sugarcane",
      "wheat",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Hapur Grain Mandi"
  },
  {
    "id": "meerut",
    "name": "Meerut",
    "nameHi": "मेरठ",
    "division": "Meerut",
    "zone": "Western Plain",
    "basin": "Ganga-Hindon",
    "lat": 28.9845,
    "lon": 77.7064,
    "crops": [
      "sugarcane",
      "wheat",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Naveen Mandi Meerut"
  },
  {
    "id": "bhadohi",
    "name": "Bhadohi",
    "nameHi": "भदोही",
    "division": "Mirzapur",
    "zone": "Eastern Plain",
    "basin": "Ganga",
    "lat": 25.3948,
    "lon": 82.5701,
    "crops": [
      "paddy",
      "wheat",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Gyanpur Mandi"
  },
  {
    "id": "mirzapur",
    "name": "Mirzapur",
    "nameHi": "मिर्जापुर",
    "division": "Mirzapur",
    "zone": "Vindhyan",
    "basin": "Ganga",
    "lat": 25.1337,
    "lon": 82.5644,
    "crops": [
      "paddy",
      "wheat",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Mirzapur Mandi"
  },
  {
    "id": "sonbhadra",
    "name": "Sonbhadra",
    "nameHi": "सोनभद्र",
    "division": "Mirzapur",
    "zone": "Vindhyan",
    "basin": "Son",
    "lat": 24.685,
    "lon": 83.0684,
    "crops": [
      "paddy",
      "pulses",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Robertsganj Mandi"
  },
  {
    "id": "amroha",
    "name": "Amroha",
    "nameHi": "अमरोहा",
    "division": "Moradabad",
    "zone": "Mid-Western Plain",
    "basin": "Ganga",
    "lat": 28.9044,
    "lon": 78.4673,
    "crops": [
      "sugarcane",
      "mango",
      "wheat"
    ],
    "coldStorageHub": true,
    "majorMandi": "Amroha Mandi"
  },
  {
    "id": "bijnor",
    "name": "Bijnor",
    "nameHi": "बिजनौर",
    "division": "Moradabad",
    "zone": "Bhabhar & Tarai",
    "basin": "Ganga",
    "lat": 29.3724,
    "lon": 78.1358,
    "crops": [
      "sugarcane",
      "wheat",
      "paddy"
    ],
    "coldStorageHub": false,
    "majorMandi": "Bijnor Krishi Mandi"
  },
  {
    "id": "moradabad",
    "name": "Moradabad",
    "nameHi": "मुरादाबाद",
    "division": "Moradabad",
    "zone": "Mid-Western Plain",
    "basin": "Ramganga",
    "lat": 28.8386,
    "lon": 78.7733,
    "crops": [
      "sugarcane",
      "wheat",
      "paddy"
    ],
    "coldStorageHub": true,
    "majorMandi": "Moradabad Naveen Mandi"
  },
  {
    "id": "rampur",
    "name": "Rampur",
    "nameHi": "रामपुर",
    "division": "Moradabad",
    "zone": "Bhabhar & Tarai",
    "basin": "Ramganga",
    "lat": 28.803,
    "lon": 79.025,
    "crops": [
      "paddy",
      "wheat",
      "sugarcane"
    ],
    "coldStorageHub": true,
    "majorMandi": "Rampur Mandi"
  },
  {
    "id": "sambhal",
    "name": "Sambhal",
    "nameHi": "संभल",
    "division": "Moradabad",
    "zone": "Mid-Western Plain",
    "basin": "Ganga",
    "lat": 28.5844,
    "lon": 78.5718,
    "crops": [
      "potato",
      "sugarcane",
      "wheat"
    ],
    "coldStorageHub": true,
    "majorMandi": "Chandausi-Sambhal Mandi"
  },
  {
    "id": "fatehpur",
    "name": "Fatehpur",
    "nameHi": "फतेहपुर",
    "division": "Prayagraj",
    "zone": "Central Plain",
    "basin": "Ganga-Yamuna",
    "lat": 25.9285,
    "lon": 80.8122,
    "crops": [
      "wheat",
      "paddy",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Fatehpur Mandi"
  },
  {
    "id": "kaushambi",
    "name": "Kaushambi",
    "nameHi": "कौशांबी",
    "division": "Prayagraj",
    "zone": "Central Plain",
    "basin": "Ganga-Yamuna",
    "lat": 25.5318,
    "lon": 81.3752,
    "crops": [
      "wheat",
      "paddy",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Manjhanpur Mandi"
  },
  {
    "id": "pratapgarh",
    "name": "Pratapgarh",
    "nameHi": "प्रतापगढ़",
    "division": "Prayagraj",
    "zone": "Eastern Plain",
    "basin": "Ganga",
    "lat": 25.8972,
    "lon": 81.9453,
    "crops": [
      "wheat",
      "paddy",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Pratapgarh Mandi"
  },
  {
    "id": "prayagraj",
    "name": "Prayagraj",
    "nameHi": "प्रयागराज",
    "division": "Prayagraj",
    "zone": "Vindhyan",
    "basin": "Ganga-Yamuna",
    "lat": 25.4358,
    "lon": 81.8463,
    "crops": [
      "wheat",
      "paddy",
      "pulses",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Mundera Mandi Prayagraj"
  },
  {
    "id": "muzaffarnagar",
    "name": "Muzaffarnagar",
    "nameHi": "मुजफ्फरनगर",
    "division": "Saharanpur",
    "zone": "Western Plain",
    "basin": "Ganga-Yamuna",
    "lat": 29.4727,
    "lon": 77.7085,
    "crops": [
      "sugarcane",
      "wheat",
      "paddy"
    ],
    "coldStorageHub": false,
    "majorMandi": "Muzaffarnagar Gur Mandi"
  },
  {
    "id": "saharanpur",
    "name": "Saharanpur",
    "nameHi": "सहारनपुर",
    "division": "Saharanpur",
    "zone": "Bhabhar & Tarai",
    "basin": "Yamuna",
    "lat": 29.968,
    "lon": 77.551,
    "crops": [
      "sugarcane",
      "mango",
      "wheat",
      "paddy"
    ],
    "coldStorageHub": true,
    "majorMandi": "Saharanpur Fruit & Grain Mandi"
  },
  {
    "id": "shamli",
    "name": "Shamli",
    "nameHi": "शामली",
    "division": "Saharanpur",
    "zone": "Western Plain",
    "basin": "Yamuna",
    "lat": 29.4493,
    "lon": 77.3128,
    "crops": [
      "sugarcane",
      "wheat"
    ],
    "coldStorageHub": false,
    "majorMandi": "Shamli Krishi Mandi"
  },
  {
    "id": "chandauli",
    "name": "Chandauli",
    "nameHi": "चंदौली",
    "division": "Varanasi",
    "zone": "Eastern Plain",
    "basin": "Ganga",
    "lat": 25.2577,
    "lon": 83.2683,
    "crops": [
      "paddy",
      "wheat",
      "pulses"
    ],
    "coldStorageHub": false,
    "majorMandi": "Chandauli Rice Bowl Mandi"
  },
  {
    "id": "ghazipur",
    "name": "Ghazipur",
    "nameHi": "गाजीपुर",
    "division": "Varanasi",
    "zone": "Eastern Plain",
    "basin": "Ganga",
    "lat": 25.5878,
    "lon": 83.5783,
    "crops": [
      "paddy",
      "wheat",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Ghazipur Mandi"
  },
  {
    "id": "jaunpur",
    "name": "Jaunpur",
    "nameHi": "जौनपुर",
    "division": "Varanasi",
    "zone": "Eastern Plain",
    "basin": "Gomti",
    "lat": 25.7464,
    "lon": 82.6837,
    "crops": [
      "wheat",
      "paddy",
      "potato"
    ],
    "coldStorageHub": true,
    "majorMandi": "Jaunpur Naveen Mandi"
  },
  {
    "id": "varanasi",
    "name": "Varanasi",
    "nameHi": "वाराणसी",
    "division": "Varanasi",
    "zone": "Eastern Plain",
    "basin": "Ganga",
    "lat": 25.3176,
    "lon": 82.9739,
    "crops": [
      "paddy",
      "wheat",
      "potato",
      "mango"
    ],
    "coldStorageHub": true,
    "majorMandi": "Paharia Mandi Varanasi"
  }
];
