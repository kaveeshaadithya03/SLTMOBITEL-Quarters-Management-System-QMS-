import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Eye,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from "./icons";
import { categoryColors, statusBorderColors, type Quarter } from "./qmsData";
import { Badge, Button, control } from "./QmsUI";
import { sriLankaOutline } from "./sriLankaOutline";

export { categoryColors, statusBorderColors } from "./qmsData";

// Official coordinates for Sri Lanka districts
export const districtCoordinates: Record<string, [number, number]> = {
  Colombo: [6.9271, 79.8612],
  Gampaha: [7.0917, 79.9997],
  Kandy: [7.2906, 80.6337],
  Galle: [6.0535, 80.221],
  Jaffna: [9.6615, 80.0255],
  Kurunegala: [7.4863, 80.3647],
  Batticaloa: [7.7102, 81.6924],
  Anuradhapura: [8.3114, 80.4037],
  Matara: [5.9549, 80.555],
  Badulla: [6.9934, 81.055],
  Trincomalee: [8.5874, 81.2152],
  Ratnapura: [6.6828, 80.3992],
};

type MapStyle = "streets" | "satellite";

const mapStyles: { id: MapStyle; label: string }[] = [
  { id: "streets", label: "Road Map" },
  { id: "satellite", label: "Satellite" },
];
const sriLankaBounds = L.geoJSON(sriLankaOutline).getBounds();
const esriServices: Record<MapStyle, string> = {
  streets: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer",
  satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer",
};

// Uniform Button Style Class for all Map Action Buttons
const btnBase = "h-9 px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shadow-sm border border-line cursor-pointer";

function StreetViewLink({ lat, lng, location }: { lat: number; lng: number; location: string }) {
  const params = new URLSearchParams({ api: "1", map_action: "pano", viewpoint: `${lat},${lng}` });
  return (
    <a
      href={`https://www.google.com/maps/@?${params}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Street View near ${location}`}
      className={`${btnBase} bg-white text-[#073b70] hover:bg-blue-50 hover:border-blue-200`}
    >
      <Eye size={15} /> Street View <ArrowUpRight size={13} />
    </a>
  );
}

export function SriLankaQuartersMap({
  quarters,
  selectedQuarter,
  onSelectQuarter,
  onNavigatePage,
  compactMapFooter = false,
}: {
  quarters: Quarter[];
  selectedQuarter: Quarter | null;
  onSelectQuarter: (quarter: Quarter) => void;
  onNavigatePage: (page: string, unitId?: string) => void;
  compactMapFooter?: boolean;
}) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapPanel = useRef<HTMLDialogElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markerLayer = useRef<L.LayerGroup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapStyle, setMapStyle] = useState<MapStyle>("streets");
  const [mapViewMode, setMapViewMode] = useState<"category" | "availability" | "heatmap" | "inspectors">("category");
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [rtomFilter, setRtomFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const streetViewTarget = districtCoordinates[districtFilter]
    ? { lat: districtCoordinates[districtFilter][0], lng: districtCoordinates[districtFilter][1], location: districtFilter }
    : selectedQuarter
      ? { lat: selectedQuarter.lat, lng: selectedQuarter.lng, location: selectedQuarter.name }
      : { lat: districtCoordinates.Colombo[0], lng: districtCoordinates.Colombo[1], location: "Colombo" };

  const onSelectRef = useRef(onSelectQuarter);
  useEffect(() => {
    onSelectRef.current = onSelectQuarter;
  }, [onSelectQuarter]);

  const filteredQuarters = useMemo(() => {
    return quarters.filter((q) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        q.name.toLowerCase().includes(query) ||
        q.reference.toLowerCase().includes(query) ||
        q.district.toLowerCase().includes(query) ||
        q.rtom.toLowerCase().includes(query) ||
        q.address.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (!districtFilter || q.district === districtFilter) &&
        (!rtomFilter || q.rtom === rtomFilter) &&
        (!categoryFilter || q.category === categoryFilter) &&
        (!statusFilter || q.status === statusFilter)
      );
    });
  }, [quarters, searchQuery, districtFilter, rtomFilter, categoryFilter, statusFilter]);

  useLayoutEffect(() => {
    const panel = mapPanel.current;
    if (!panel) return;

    if (isFullscreen && !panel.matches(":modal")) {
      panel.removeAttribute("open");
      panel.showModal();
      fullscreenButton.current?.focus();
    } else if (!isFullscreen && panel.matches(":modal")) {
      panel.close();
      panel.setAttribute("open", "");
      fullscreenButton.current?.focus();
    } else if (!isFullscreen && !panel.open) {
      panel.setAttribute("open", "");
    }
  }, [isFullscreen]);

  useEffect(() => {
    const element = mapElement.current;
    if (!element) return;

    const map = L.map(element, {
      zoomControl: false,
      attributionControl: false,
      maxZoom: 19,
      minZoom: 6,
    }).fitBounds(sriLankaBounds, { padding: [24, 24], maxZoom: 9 });

    map.createPane("islandOverview").style.zIndex = "190";
    L.geoJSON(sriLankaOutline, {
      pane: "islandOverview",
      interactive: false,
      style: { color: "#638980", weight: 2, fillColor: "#dcebd6", fillOpacity: 1 },
    }).addTo(map);
    L.control.zoom({ position: "topleft" }).addTo(map);
    mapInstance.current = map;
    markerLayer.current = L.layerGroup().addTo(map);
    setMapReady(true);

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ debounceMoveend: true });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      map.remove();
      mapInstance.current = null;
      markerLayer.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstance.current;
    if (!mapReady || !map) return;
    setTilesUnavailable(false);

    const layer = L.tileLayer(`${esriServices[mapStyle]}/tile/{z}/{y}/{x}`, {
      maxZoom: 19,
    });

    let failed = false;
    layer.on("loading", () => { failed = false; });
    layer.on("tileerror", () => {
      failed = true;
      setTilesUnavailable(true);
    });
    layer.on("load", () => setTilesUnavailable(failed));

    layer.addTo(map);

    return () => {
      layer.off();
      layer.remove();
    };
  }, [mapReady, mapStyle]);

  // Update map markers
  useEffect(() => {
    const layer = markerLayer.current;
    if (!mapReady || !layer) return;
    layer.clearLayers();

    filteredQuarters.forEach((quarter) => {
      let catColor = categoryColors[quarter.category] || "#2563EB";
      let statusColor = statusBorderColors[quarter.status] || "#059669";
      const isSelected = selectedQuarter?.id === quarter.id;

      if (mapViewMode === "availability") {
        catColor = quarter.available > 0 ? "#059669" : "#DC2626";
      } else if (mapViewMode === "heatmap") {
        catColor = quarter.occupied > 10 ? "#DC2626" : quarter.occupied > 5 ? "#F97316" : "#10B981";
      }

      const iconHtml = `
        <div style="position: relative; display: flex; items-center; justify-content: center;">
          <div style="
            position: absolute;
            inset: -6px;
            border-radius: 50%;
            background: ${catColor};
            opacity: 0.35;
            animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
            pointer-events: none;
          "></div>
          <div style="
            position: relative;
            width: ${isSelected ? "38px" : "30px"};
            height: ${isSelected ? "38px" : "30px"};
            background: ${catColor};
            border: 3px solid ${statusColor};
            border-radius: 50%;
            display: grid;
            place-items: center;
            color: white;
            font-weight: 800;
            font-size: 11px;
            box-shadow: ${mapViewMode === "heatmap" ? "0 0 16px " + catColor : "0 4px 12px rgba(0,0,0,0.35)"};
            transition: transform 0.2s ease;
          ">
            <span>${mapViewMode === "heatmap" ? quarter.occupied : quarter.units}</span>
            <div style="
              position: absolute;
              bottom: -2px;
              right: -2px;
              width: 10px;
              height: 10px;
              border-radius: 50%;
              background: ${statusColor};
              border: 1.5px solid white;
            "></div>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: "custom-quarter-marker",
        iconSize: [isSelected ? 38 : 30, isSelected ? 38 : 30],
        iconAnchor: [isSelected ? 19 : 15, isSelected ? 19 : 15],
      });

      const marker = L.marker([quarter.lat, quarter.lng], { icon: customIcon });

      const popupContent = document.createElement("div");
      popupContent.className = "text-xs font-sans p-1 space-y-2 min-w-[210px]";
      popupContent.innerHTML = `
        <div class="relative h-20 w-full overflow-hidden rounded-lg bg-slate-900 border border-line">
          <img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80" alt="${quarter.name}" class="h-full w-full object-cover opacity-85" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
          <span style="background:${catColor};" class="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-white font-extrabold text-xs shadow-sm">${quarter.category}</span>
          <span style="border: 1px solid ${statusColor}; background:rgba(255,255,255,0.9); color:${statusColor};" class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-md font-extrabold text-xs shadow-sm">${quarter.status}</span>
        </div>
        <div>
          <strong style="color:#073b70; font-size:13px;" class="block font-extrabold truncate">${quarter.name}</strong>
          <p class="text-slate-600 font-bold text-xs">${quarter.reference} · ${quarter.district} (${quarter.rtom})</p>
        </div>
        <div class="grid grid-cols-2 gap-1.5 p-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-800">
          <div><span class="text-slate-500 block">Available:</span><strong class="text-emerald-700">${quarter.available} Units</strong></div>
          <div><span class="text-slate-500 block">Occupied:</span><strong class="text-blue-900">${quarter.occupied} Units</strong></div>
        </div>
        <button id="map-btn-${quarter.id}" class="w-full text-xs font-extrabold bg-[#073b70] text-white py-1.5 rounded-lg hover:bg-[#0066b3] transition-colors shadow-sm flex items-center justify-center gap-1">
          <span>View Property Details</span> →
        </button>
      `;

      marker.bindPopup(popupContent, { offset: [0, -10] });

      marker.on("popupopen", () => {
        const btn = document.getElementById(`map-btn-${quarter.id}`);
        if (btn) {
          btn.onclick = () => {
            onSelectRef.current(quarter);
            onNavigatePage("Property Register");
          };
        }
      });

      marker.on("click", () => {
        onSelectRef.current(quarter);
        setDrawerOpen(true);
      });

      marker.addTo(layer);
    });

    if (mapViewMode === "inspectors") {
      const inspectorLocations = [
        { name: "Kasun Jayasinghe (RTOM Kandy Inspector)", lat: 7.295, lng: 80.638, district: "Kandy" },
        { name: "K. L. Perera (RTOM Negombo Inspector)", lat: 7.215, lng: 79.840, district: "Gampaha" },
        { name: "M. N. Ahamed (RTOM Galle Inspector)", lat: 6.058, lng: 80.225, district: "Galle" },
      ];

      inspectorLocations.forEach((insp) => {
        const inspHtml = `
          <div style="
            background: #7C3AED;
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: 800;
            border: 2px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.4);
            white-space: nowrap;
          ">
            👷 ${insp.name.split(" ")[0]} (Field)
          </div>
        `;
        const inspIcon = L.divIcon({ html: inspHtml, className: "custom-inspector-marker" });
        const inspMarker = L.marker([insp.lat, insp.lng], { icon: inspIcon });
        inspMarker.bindPopup(`<strong class="text-xs text-[#073b70]">${insp.name}</strong><br/><span class="text-xs text-emerald-700">Active Field Inspector · On-Site</span>`);
        inspMarker.addTo(layer);
      });
    }
  }, [filteredQuarters, mapReady, selectedQuarter, mapViewMode]);

  // Dedicated 2-step smooth flight animation (Zoom Out -> Zoom In) when any filter changes
  const prevMapFilterKey = useRef<string>('');
  const isMapInitial = useRef<boolean>(true);
  const mapFlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const map = mapInstance.current;
    if (!mapReady || !map) return;

    const currentKey = `${districtFilter}|${rtomFilter}|${categoryFilter}|${statusFilter}|${searchQuery}|${filteredQuarters.map(q => q.id).sort().join(',')}`;

    if (isMapInitial.current) {
      isMapInitial.current = false;
      prevMapFilterKey.current = currentKey;
      return;
    }

    if (prevMapFilterKey.current !== currentKey) {
      prevMapFilterKey.current = currentKey;

      if (mapFlightTimer.current) clearTimeout(mapFlightTimer.current);

      let targetBounds: L.LatLngBoundsExpression = sriLankaBounds;
      let singleTarget: [number, number] | null = null;

      if (districtFilter && districtCoordinates[districtFilter]) {
        singleTarget = districtCoordinates[districtFilter];
      } else if (filteredQuarters.length > 0) {
        if (filteredQuarters.length === 1) {
          singleTarget = [filteredQuarters[0].lat, filteredQuarters[0].lng];
        } else {
          targetBounds = filteredQuarters.map(q => [q.lat, q.lng]) as [number, number][];
        }
      }

      // Step 1: Smooth Zoom Out to island overview
      map.flyToBounds(sriLankaBounds, { duration: 0.75, padding: [24, 24] });

      // Step 2: Smooth Zoom In to target location
      mapFlightTimer.current = setTimeout(() => {
        if (!mapInstance.current) return;
        if (singleTarget) {
          mapInstance.current.flyTo(singleTarget, 11, { duration: 1.1 });
        } else {
          mapInstance.current.flyToBounds(targetBounds, { duration: 1.1, padding: [36, 36], maxZoom: 12 });
        }
      }, 800);

      return () => {
        if (mapFlightTimer.current) clearTimeout(mapFlightTimer.current);
      };
    }
  }, [mapReady, filteredQuarters, districtFilter, rtomFilter, categoryFilter, statusFilter, searchQuery]);

  const handleSelectDistrict = (districtName: string) => {
    setDistrictFilter(districtName);
  };

  const handleResetView = () => {
    setSearchQuery("");
    setDistrictFilter("");
    setRtomFilter("");
    setCategoryFilter("");
    setStatusFilter("");
    if (mapInstance.current) {
      mapInstance.current.fitBounds(sriLankaBounds, { padding: [24, 24], maxZoom: 8 });
    }
  };

  return (
    <dialog
      ref={mapPanel}
      aria-label="Sri Lanka Quarters Interactive Map"
      onCancel={(event) => {
        event.preventDefault();
        setIsFullscreen(false);
      }}
      className={`m-0 w-full max-w-none max-h-none isolate bg-white text-ink shadow-md ${isFullscreen ? "fixed inset-0 open:flex h-dvh flex-col overflow-y-auto" : "relative rounded-2xl border border-line overflow-hidden"}`}
    >
      {/* MAP HEADER BAR */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-[#072d55] to-[#074b78] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <MapPin size={20} className="text-[#50b748]" />
          <div>
            <h3 className="text-sm font-extrabold tracking-tight">Sri Lanka Quarters Interactive Map</h3>
            <p className="text-xs text-blue-100">Live geographic quarters monitoring & RTOM spatial inventory</p>
          </div>
        </div>

        {/* UNIFORM CONTROL BUTTONS (Road Map, Satellite, Street View, Reset View) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Map Style switch (Road Map / Satellite) */}
          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl">
            {mapStyles.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMapStyle(id)}
                aria-pressed={mapStyle === id}
                className={`${btnBase} ${mapStyle === id ? "bg-white text-[#073b70] border-white" : "bg-transparent text-white hover:bg-white/10 border-transparent"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <StreetViewLink {...streetViewTarget} />

          <button
            type="button"
            onClick={handleResetView}
            className={`${btnBase} bg-white/10 text-white hover:bg-white/20 border-white/20`}
            title="Reset to Full Sri Lanka View"
          >
            <RotateCcw size={15} /> Reset View
          </button>

          <button
            ref={fullscreenButton}
            type="button"
            onClick={() => setIsFullscreen((expanded) => !expanded)}
            className="grid size-9 place-items-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors border border-white/20"
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {/* FILTER BAR OVERLAY */}
      <div className={`grid shrink-0 gap-2 border-b border-line bg-canvas p-3 sm:grid-cols-2 lg:grid-cols-5 ${isFullscreen ? "grid-cols-2" : "grid-cols-1"}`}>
        <div className={`relative ${isFullscreen ? "col-span-2 lg:col-span-1" : ""}`}>
          <Search size={16} className="pointer-events-none absolute top-3 left-3 text-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search quarter, district, RTOM..."
            className={`${control} pl-9 text-xs py-2 min-h-9`}
          />
        </div>

        <select
          value={districtFilter}
          onChange={(e) => handleSelectDistrict(e.target.value)}
          className={`${control} text-xs py-1.5 min-h-9 font-bold`}
        >
          <option value="">All Districts ({Object.keys(districtCoordinates).length})</option>
          {Object.keys(districtCoordinates).map((d) => (
            <option key={d} value={d}>
              {d} District
            </option>
          ))}
        </select>

        <select
          value={rtomFilter}
          onChange={(e) => setRtomFilter(e.target.value)}
          className={`${control} text-xs py-1.5 min-h-9 font-bold`}
        >
          <option value="">All RTOM Offices</option>
          {[...new Set(quarters.map((q) => q.rtom))].map((rtom) => (
            <option key={rtom} value={rtom}>
              {rtom} RTOM
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`${control} text-xs py-1.5 min-h-9 font-bold`}
        >
          <option value="">All Categories (A, B, C, D)</option>
          {Object.keys(categoryColors).map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${control} text-xs py-1.5 min-h-9 font-bold`}
        >
          <option value="">All Operational Statuses</option>
          {Object.keys(statusBorderColors).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* MAP CANVAS CONTAINER WITH FLOATING OVERLAY BUTTONS */}
      <div className={`relative isolate w-full ${isFullscreen ? "min-h-64 flex-1" : "h-[520px]"}`}>
        {/* LEAFLET CANVAS */}
        <div ref={mapElement} className="absolute inset-0 z-10 bg-[#dbeaf3]!" />

        {/* FLOATING VIEW MODE BUTTONS INSIDE MAP CANVAS (Category, Vacancy, Heatmap, Inspectors) */}
        <div className="absolute top-3 right-3 z-20 flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white/95 border border-line shadow-lg backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setMapViewMode("category")}
            className={`${btnBase} ${mapViewMode === "category" ? "bg-[#073b70] text-white border-[#073b70]" : "bg-white text-ink hover:bg-canvas border-line"}`}
          >
            Category
          </button>
          <button
            type="button"
            onClick={() => setMapViewMode("availability")}
            className={`${btnBase} ${mapViewMode === "availability" ? "bg-[#073b70] text-white border-[#073b70]" : "bg-white text-ink hover:bg-canvas border-line"}`}
          >
            Vacancy
          </button>
          <button
            type="button"
            onClick={() => setMapViewMode("heatmap")}
            className={`${btnBase} ${mapViewMode === "heatmap" ? "bg-[#073b70] text-white border-[#073b70]" : "bg-white text-ink hover:bg-canvas border-line"}`}
          >
            Heatmap
          </button>
          <button
            type="button"
            onClick={() => setMapViewMode("inspectors")}
            className={`${btnBase} ${mapViewMode === "inspectors" ? "bg-[#073b70] text-white border-[#073b70]" : "bg-white text-ink hover:bg-canvas border-line"}`}
          >
            Inspectors
          </button>
        </div>

        {tilesUnavailable && (
          <p role="status" className="absolute top-3 left-14 right-3 z-20 w-fit max-w-[calc(100%-4.25rem)] rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink shadow-sm">
            {mapStyle === "streets" ? "Some road map tiles couldn’t load." : "Some satellite tiles couldn’t load."} Quarter markers remain visible on the Sri Lanka overview.
          </p>
        )}

        {/* MAP LEGEND OVERLAY */}
        <div className={`absolute ${compactMapFooter ? "bottom-14" : "bottom-4"} left-4 z-20 max-w-xs rounded-xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur-xs text-xs space-y-2`}>
          <strong className="block font-extrabold text-[#073b70] text-xs uppercase tracking-wider">Map Legend & Indicators</strong>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {Object.entries(categoryColors).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <span className="size-3 rounded-full shrink-0" style={{ background: color }} />
                <span>{cat}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-line pt-1.5 grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-muted">
            {Object.entries(statusBorderColors).map(([st, color]) => (
              <div key={st} className="flex items-center gap-1 font-semibold">
                <span className="size-2 rounded-full shrink-0" style={{ background: color }} />
                <span>{st}</span>
              </div>
            ))}
          </div>
        </div>

        {compactMapFooter && (
          <div className="absolute bottom-0 right-0 z-20 flex flex-wrap items-center gap-x-3 rounded-tl-lg border border-line bg-white px-3 text-xs text-ink">
            <a className="inline-flex min-h-11 items-center underline focus-visible:outline-brand" href={esriServices[mapStyle]} target="_blank" rel="noopener noreferrer">
              © Esri
            </a>
            {mapStyle === "streets" && (
              <a className="inline-flex min-h-11 items-center underline focus-visible:outline-brand" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                © OpenStreetMap
              </a>
            )}
          </div>
        )}

        {/* PROPERTY INFORMATION DRAWER */}
        {drawerOpen && selectedQuarter && (
          <div className="absolute top-0 right-0 z-30 h-full w-[min(380px,100%)] border-l border-line bg-white p-5 shadow-2xl overflow-y-auto font-sans text-xs space-y-4 animate-[qms-reveal_180ms_ease-out]">
            <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
              <div>
                <span className="text-xs font-extrabold text-brand uppercase tracking-wider">{selectedQuarter.reference}</span>
                <h4 className="text-base font-extrabold text-[#073b70]">{selectedQuarter.name}</h4>
                <p className="text-muted text-xs font-semibold">{selectedQuarter.district} District · {selectedQuarter.rtom} RTOM</p>
              </div>
              <button onClick={() => setDrawerOpen(false)} aria-label="Close details drawer" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas">
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-canvas p-3 border border-line">
              <div>
                <span className="text-xs text-muted block font-bold">Quarter Category</span>
                <span className="font-extrabold text-sm" style={{ color: categoryColors[selectedQuarter.category] }}>
                  {selectedQuarter.category}
                </span>
              </div>
              <Badge tone={selectedQuarter.status === "Available" ? "green" : selectedQuarter.status === "Occupied" ? "blue" : "amber"}>
                {selectedQuarter.status}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-blue-50/70 p-2.5 border border-blue-100">
                <span className="text-xs font-bold text-blue-900 block">Total Units</span>
                <strong className="text-base font-extrabold text-[#073b70]">{selectedQuarter.units}</strong>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-2.5 border border-emerald-100">
                <span className="text-xs font-bold text-emerald-900 block">Available</span>
                <strong className="text-base font-extrabold text-emerald-700">{selectedQuarter.available}</strong>
              </div>
              <div className="rounded-xl bg-slate-100 p-2.5 border border-slate-200">
                <span className="text-xs font-bold text-slate-700 block">Occupied</span>
                <strong className="text-base font-extrabold text-slate-800">{selectedQuarter.occupied}</strong>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-line pt-3">
              <strong className="block text-ink font-bold">Property Details</strong>
              <div className="space-y-1.5 text-slate-700">
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Full Address:</span>
                  <span className="font-semibold text-right max-w-[200px]">{selectedQuarter.address}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Property Type:</span>
                  <span className="font-semibold">{selectedQuarter.propertyType || "Staff Quarters"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Tenure / Ownership:</span>
                  <span className="font-semibold">{selectedQuarter.ownership || "SLT Owned"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Avg Floor Area:</span>
                  <span className="font-semibold">{selectedQuarter.floorAreaSqFt ? `${selectedQuarter.floorAreaSqFt} sq ft` : "1,100 sq ft"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Condition:</span>
                  <span className="font-semibold text-brand">{selectedQuarter.condition}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Last Verified Date:</span>
                  <span className="font-semibold text-emerald-700">{selectedQuarter.verified}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-muted">Responsible Officer:</span>
                  <span className="font-semibold">{selectedQuarter.verifiedBy || "RTOM Officer"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-line pt-3">
              <StreetViewLink lat={selectedQuarter.lat} lng={selectedQuarter.lng} location={selectedQuarter.name} />            
            </div>

            <div className="space-y-2 border-t border-line pt-3">
              <strong className="block text-ink font-bold">Management Actions</strong>
              <div className="grid gap-2">
                <Button variant="primary" className="w-full text-xs!" onClick={() => onNavigatePage("Quarters / Units", selectedQuarter.reference)}>
                  <Building2 size={15} /> Manage Units & Hierarchy
                </Button>
                <Button variant="secondary" className="w-full text-xs!" onClick={() => onNavigatePage("Allocation Management", selectedQuarter.reference)}>
                  <CheckCircle2 size={15} /> Allocate Vacant Unit
                </Button>
                <Button variant="secondary" className="w-full text-xs!" onClick={() => onNavigatePage("Inventory Verification", selectedQuarter.name)}>
                  <ShieldAlert size={15} /> Initiate Inventory Verification
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      {compactMapFooter ? (
        <div aria-hidden="true" className="h-[10px] shrink-0 border-t border-line bg-canvas" />
      ) : (
        <div className="shrink-0 border-t border-line bg-canvas px-3 py-1 text-right text-xs text-muted">
          <a className="inline-flex min-h-11 items-center underline focus-visible:outline-brand" href={esriServices[mapStyle]} target="_blank" rel="noopener noreferrer">
            Tiles © Esri and data providers
          </a>
          {mapStyle === "streets" && (
            <> · <a className="inline-flex min-h-11 items-center underline focus-visible:outline-brand" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></>
          )}
        </div>
      )}
    </dialog>
  );
}
