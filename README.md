# KisanPulse UP (किसानपल्स यूपी)

**Real-Time 75-District Agri-Climate Intelligence, FAO-56 Irrigation Scheduler, Crop Disease-Pressure Forecaster & Cold-Chain Harvest Advisor for Uttar Pradesh**

- **Hackathon**: Hack Uttar Pradesh 2026 (Riwa Creatives)
- **Track / Arena**: AgriTech & Climate Resilience
- **Team**: Team Zenith — Arnav Singh (B.Sc. CS, BITS Pilani & Scaler School of Technology)
- **Live Demo**: https://code-gamerr.github.io/kisanpulse-up/
- **Presentation**: [View the 9-slide project presentation (PDF)](docs/KisanPulse_UP_HackUP2026.pdf)

---

## Problem Statement

Uttar Pradesh is India's largest agricultural producer—accounting for roughly a third of India's potato output, a third of its wheat, and over 40% of its sugarcane across **75 districts** spanning **9 distinct Agro-Climatic Zones**. Yet smallholder farmers, FPOs, and mandi operators still rely on coarse state-level weather bulletins rather than actionable, crop-specific field intelligence. The result:
- **Preventable fungal outbreaks** (e.g., Potato Late Blight across Agra, Farrukhabad, Kannauj, Hathras; Wheat Yellow Rust across Western & Central UP) when multi-hour humidity and dewpoint thresholds go undetected.
- **Over-irrigation or water stress** because daily crop evapotranspiration ($ET_c$) is rarely balanced against effective rainfall and topsoil moisture.
- **Post-harvest cold-chain losses** for perishable crops (potato, mango, sugarcane) when harvest and mandi-dispatch timing ignores ambient $Q_{10}$ respiration kinetics.
- **River-basin flood & Indo-Gangetic Plain smog blind spots** affecting both field operations and crop photosynthesis.

## Solution

**KisanPulse UP** turns live open satellite, meteorological, air-quality, and hydrological telemetry into instant, bilingual (**English / हिन्दी**) field decisions—including **Web Speech API voice briefings**—for every one of Uttar Pradesh's 75 districts.

### Key Capabilities
1. **75-District Interactive GIS Stress Map**: Live Leaflet map covering all 75 districts and 9 official UP Agro-Climatic Zones, color-coded by a composite climate-stress index (thermal stress, disease-favorable humidity, US AQI smog load, and GloFAS river discharge anomaly).
2. **FAO-56 Penman-Monteith Irrigation Engine**: Computes daily reference evapotranspiration ($ET_0$), vapor pressure deficit (VPD), 7-day crop water demand ($ET_c = K_c \times ET_0$), effective rainfall, and exact net irrigation depth in **mm** and **liters/acre**.
3. **Epidemiological Disease-Pressure Forecaster**: Scans 72-hour hourly temperature, relative humidity, and dew-point spread against crop-specific infection rules (Smith Period Late Blight for Potato, *Puccinia* Rust for Wheat, *Alternaria* for Mustard, Red Rot for Sugarcane, Blast for Paddy, Powdery Mildew for Mango).
4. **Cold-Chain & Mandi Dispatch Optimizer**: Uses $Q_{10}$ respiration kinetics to calculate safe unrefrigerated ambient transit hours and recommends cold-chamber dispatch windows to each district's major mandi.
5. **24-Hour Spray & Harvest Window Scorer**: Flags hour-by-hour optimal, caution, and avoid windows based on wind drift (>15–18 km/h), precipitation wash-off, and dense winter fog.
6. **Offline-First & Accessible**: Bilingual English/Hindi UI, browser voice synthesis (`hi-IN` / `en-IN`), and 30-minute `localStorage` telemetry caching for patchy rural connectivity.

---

## Architecture

```
+-----------------------------------------------------------------------+
|                    KisanPulse UP (React + TypeScript)                 |
|  [75-District Leaflet Map]  [Recharts Analytics]  [EN/HI + Voice UI]  |
+----------------------------------+------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
|               Agronomic Computation Engine (src/engine)               |
|  • FAO-56 Penman-Monteith ET0 & VPD   • Epidemiological Disease Model |
|  • Q10 Cold-Chain Spoilage Kinetics   • 24h Spray/Harvest Scorer      |
+----------------------------------+------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
|       Resilient Multi-Provider Live Telemetry (src/services)          |
|  1. Open-Meteo Forecast API  --> fallback --> MET Norway 2.0          |
|  2. NASA POWER Satellite Agroclimatology (Solar Rn + Soil GWETTOP)    |
|  3. Open-Meteo Air Quality API (CAMS/ECMWF PM2.5, PM10, US AQI)       |
|  4. Open-Meteo Global Flood API (Copernicus GloFAS River Discharge)   |
+-----------------------------------------------------------------------+
```

---

## Public APIs & Open-Source Citations (Zero Mock Data)

All data displayed in KisanPulse UP is fetched from open public scientific APIs:
- **MET Norway Locationforecast 2.0** (`https://api.met.no/weatherapi/locationforecast/2.0/`) — Real-time hourly weather forecasts
- **Open-Meteo Weather Forecast API** (`https://api.open-meteo.com/v1/forecast`) — High-resolution hourly & daily forecast and FAO-56 ET0
- **NASA POWER Agroclimatology API** (`https://power.larc.nasa.gov/api/temporal/daily/point`, community `AG`) — Satellite solar irradiance (`ALLSKY_SFC_SW_DWN`) and surface soil wetness (`GWETTOP`)
- **Open-Meteo Air Quality API** (`https://air-quality-api.open-meteo.com/v1/air-quality`) — CAMS/ECMWF PM2.5, PM10, US AQI, and ozone
- **Open-Meteo Global Flood API / GloFAS** (`https://flood-api.open-meteo.com/v1/flood`) — Copernicus GloFAS river discharge (m³/s)
- **CARTO / OpenStreetMap** — Map tiles via Leaflet

Open-source packages: React 18, TypeScript, Vite, Tailwind CSS v4, Leaflet, Recharts, Lucide React, Vitest.

---

## Local Setup & Testing

```bash
npm install
npm test        # Runs unit tests for FAO-56 ET0, disease risk, irrigation & cold-chain models
npm run dev     # Starts local dev server
npm run build   # Type-checks and builds production bundle
```
