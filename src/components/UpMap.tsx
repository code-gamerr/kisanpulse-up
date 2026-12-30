import { useEffect, useRef } from "react";
import L from "leaflet";
import { District } from "../data/upDistricts";
import { DISTRICT_LIVE_SNAPSHOT } from "../data/liveSnapshot";
import { computeDistrictStressIndex } from "../engine/agronomy";
import { Lang } from "../i18n/translations";

interface UpMapProps {
  districts: District[];
  selectedId: string;
  onSelect: (district: District) => void;
  lang: Lang;
}

export function UpMap({ districts, selectedId, onSelect, lang }: UpMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [27.05, 80.75],
      zoom: 6,
      minZoom: 5,
      maxZoom: 11,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 18,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    for (const d of districts) {
      const snap = DISTRICT_LIVE_SNAPSHOT[d.id];
      const stress = computeDistrictStressIndex(snap);
      const isSelected = d.id === selectedId;

      const color =
        stress.band === "high" ? "#f43f5e" : stress.band === "moderate" ? "#f59e0b" : "#10b981";

      const marker = L.circleMarker([d.lat, d.lon], {
        radius: isSelected ? 10 : 6.5,
        color: isSelected ? "#ffffff" : color,
        weight: isSelected ? 2.5 : 1.5,
        fillColor: color,
        fillOpacity: isSelected ? 0.95 : 0.72,
      });

      const title = lang === "hi" ? `${d.nameHi} (${d.name})` : d.name;
      marker.bindTooltip(
        `<div style="font-size:12px;line-height:1.4">
          <strong>${title}</strong> · <span style="color:#94a3b8">${d.zone}</span><br/>
          Temp: <b>${snap.tempC}°C</b> · RH: <b>${snap.humidityPct}%</b> · AQI: <b>${snap.usAqi}</b><br/>
          Stress: <b style="color:${color}">${stress.score}/100</b> (${stress.dominantFactor})
        </div>`,
        { direction: "top", offset: [0, -6] }
      );

      marker.on("click", () => onSelect(d));
      marker.addTo(group);
    }
  }, [districts, selectedId, onSelect, lang]);

  return <div ref={containerRef} className="h-[390px] w-full rounded-xl overflow-hidden border border-slate-800" />;
}
