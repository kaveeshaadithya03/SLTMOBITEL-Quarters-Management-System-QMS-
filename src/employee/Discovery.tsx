import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import { ArrowRight, BedDouble, Building2, Check, Columns3, Compass, Eye, Filter, Grid2X2, Hand, Heart, Info, Layers, List, MapPin, MapPinned, Navigation, RefreshCw, RotateCcw, Satellite, Scan, ShieldCheck, Sparkles, Tag, X } from 'lucide-react'
import { date, districts, getQuarterCommuteInfo, getQuarterMatchScore, image, money, profileSeed, quarters, regions } from './portal-data'
import type { Go, Quarter } from './portal-data'
import { Badge, Button, card, Empty, Facts, FloorPlanView, Heading, InspectionBookingView, Modal, NeighborhoodAmenitiesView, Panel, SalaryDeductionCalculator, SearchBox, Select, Table } from './portal-ui'
import { sriLankaCoastline } from './sri-lanka-coastline'

const sriLankaBounds: L.LatLngBoundsExpression = [[5.87, 79.62], [9.86, 82.05]]

const districtBounds: Record<string, L.LatLngBoundsExpression> = {
  'Colombo': [[6.75, 79.80], [6.99, 80.08]],
  'Kandy': [[7.15, 80.45], [7.42, 80.78]],
  'Galle': [[5.95, 80.10], [6.20, 80.38]],
  'Kurunegala': [[7.30, 80.15], [7.65, 80.55]],
  'Matara': [[5.90, 80.35], [6.12, 80.68]],
  'Jaffna': [[9.50, 79.85], [9.88, 80.30]],
  'Anuradhapura': [[8.10, 80.15], [8.55, 80.60]],
}

const regionBounds: Record<string, L.LatLngBoundsExpression> = {
  'Western Region': [[6.65, 79.75], [7.20, 80.20]],
  'Central Region': [[6.70, 80.35], [7.55, 80.95]],
  'Southern Region': [[5.85, 80.05], [6.45, 81.35]],
  'North Western Region': [[7.15, 79.70], [8.15, 80.65]],
  'Northern Region': [[8.65, 79.65], [9.90, 80.95]],
  'North Central Region': [[7.75, 79.95], [8.95, 81.25]],
}

const mapKey = (import.meta.env.VITE_MAPTILER_KEY?.trim() || import.meta.env.VITE_MAPTILER_API_KEY?.trim() || '')
const pinColor = (status: string) => status === 'Available' ? '#087555' : status === 'Maintenance' ? '#9f2c38' : '#174fa6'
const osmDataCredit = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
const openFreeMapCredit = `<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">© OpenMapTiles</a> · ${osmDataCredit}`
const gibs = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best'
const basemapOptions = [['Streets', MapPinned], ['Satellite', Satellite]] as const

function QuarterPhoto({ q, className = '', position }: { q: Quarter; className?: string; position?: string }) {
  const src = q.photo || q.photos?.[0] || image
  const [failed, setFailed] = useState('')
  return <div className={`relative grid place-items-center overflow-hidden bg-blue-50 text-brand ${className}`}>
    {failed === src ? <span className="flex flex-col items-center gap-1 text-sm font-semibold"><Building2 size={24} aria-hidden="true" />Photo unavailable</span> :
      <img src={src} alt={q.photo || q.photos?.length ? `Photo of ${q.name}` : 'Illustrative residential exterior'} className="absolute inset-0 size-full object-cover" style={{ objectPosition: position }} onError={() => setFailed(src)} />}
  </div>
}

function GeoMap({
  items,
  open,
  activeDistrict,
  activeRegion,
  activeCategory,
  activeStatus,
  activeRent,
  searchQuery,
  onResetView,
}: {
  items: Quarter[]
  open: (q: Quarter) => void
  activeDistrict?: string
  activeRegion?: string
  activeCategory?: string
  activeStatus?: string
  activeRent?: string
  searchQuery?: string
  onResetView: () => void
}) {
  const el = useRef<HTMLDivElement>(null), mapRef = useRef<L.Map | null>(null), callback = useRef(open)
  const closeTimer = useRef<number | undefined>(undefined)
  const [view, setView] = useState<'Satellite' | 'Streets'>('Satellite')
  const [attempt, setAttempt] = useState(0)
  const [basemap, setBasemap] = useState('Loading map…')
  const [offline, setOffline] = useState(false)
  const [touchMap, setTouchMap] = useState(false), [touchPan, setTouchPan] = useState(false)
  const [preview, setPreview] = useState<{ q: Quarter; point: L.Point; trigger: HTMLButtonElement } | null>(null)
  const mapHeight = mapRef.current?.getSize().y ?? 460
  const previewBelow = preview ? preview.point.y < mapHeight / 2 : false
  callback.current = open

  const holdPreview = () => window.clearTimeout(closeTimer.current)
  const hidePreview = () => { holdPreview(); setPreview(null) }
  const scheduleHide = () => { holdPreview(); closeTimer.current = window.setTimeout(() => setPreview(null), 220) }

  useEffect(() => {
    if (!el.current) return
    const touch = window.matchMedia('(pointer: coarse)').matches
    setTouchMap(touch)
    const map = L.map(el.current, { scrollWheelZoom: false, dragging: !touch, touchZoom: true, fadeAnimation: true, zoomAnimation: true, minZoom: 5, maxZoom: 19, zoomControl: false })
    mapRef.current = map
    map.attributionControl.setPrefix(false)
    map.fitBounds(sriLankaBounds, { padding: [24, 24], animate: false })
    map.on('movestart zoomstart resize', hidePreview)
    let resizeTimer: number | undefined
    const observer = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => map.invalidateSize({ debounceMoveend: true }), 100)
    })
    observer.observe(el.current)
    const onEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') hidePreview() }
    document.addEventListener('keydown', onEscape)
    return () => {
      holdPreview()
      window.clearTimeout(resizeTimer)
      document.removeEventListener('keydown', onEscape)
      observer.disconnect()
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Dedicated 2-step smooth flight animation (Zoom Out -> Zoom In) when any filter changes
  const prevFilterKey = useRef<string>('')
  const isInitialMount = useRef<boolean>(true)
  const flightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const currentKey = `${activeDistrict || ''}|${activeRegion || ''}|${activeCategory || ''}|${activeStatus || ''}|${activeRent || ''}|${searchQuery || ''}|${items.map(i => i.id).sort().join(',')}`

    if (isInitialMount.current) {
      isInitialMount.current = false
      prevFilterKey.current = currentKey
      if (items.length > 0) {
        const bounds = L.latLngBounds(items.map(i => [i.lat, i.lng]))
        map.fitBounds(bounds, { padding: [32, 32], maxZoom: 12, animate: false })
      }
      return
    }

    if (prevFilterKey.current !== currentKey) {
      prevFilterKey.current = currentKey

      if (flightTimerRef.current) clearTimeout(flightTimerRef.current)

      let targetBounds: L.LatLngBoundsExpression = sriLankaBounds
      let singleTarget: [number, number] | null = null

      if (activeDistrict && districtBounds[activeDistrict]) {
        targetBounds = districtBounds[activeDistrict]
      } else if (activeRegion && regionBounds[activeRegion]) {
        targetBounds = regionBounds[activeRegion]
      } else if (items.length > 0) {
        if (items.length === 1) {
          singleTarget = [items[0].lat, items[0].lng]
        } else {
          targetBounds = items.map(i => [i.lat, i.lng]) as [number, number][]
        }
      }

      // Step 1: Smooth Zoom Out to island overview first
      map.flyToBounds(sriLankaBounds, { duration: 0.8, padding: [20, 20] })

      // Step 2: Smooth Zoom In to target quarters location after Zoom Out flight completes
      flightTimerRef.current = setTimeout(() => {
        if (!mapRef.current) return
        if (singleTarget) {
          mapRef.current.flyTo(singleTarget, 13, { duration: 1.1 })
        } else {
          mapRef.current.flyToBounds(targetBounds, { duration: 1.1, padding: [36, 36], maxZoom: 13 })
        }
      }, 820)

      return () => {
        if (flightTimerRef.current) clearTimeout(flightTimerRef.current)
      }
    }
  }, [items, activeDistrict, activeRegion, activeCategory, activeStatus, activeRent, searchQuery])
  }, [items, activeDistrict, activeRegion, searchQuery])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const outline = L.polygon(sriLankaCoastline, {
      interactive: false, pane: 'tilePane', color: '#688a7d', weight: 1.5, fillColor: '#d1e5d9', fillOpacity: 1,
      attribution: 'Coastline: <a href="https://www.naturalearthdata.com/">Natural Earth</a>',
    }).addTo(map)
    let active = true
    let clearLayer = () => { }
    setBasemap(`Loading ${view.toLowerCase()}…`)
    setOffline(false)
    const ready = (label: string) => {
      if (!active) return
      outline.remove()
      setBasemap(label)
    }
    const unavailable = () => {
      if (!active) return
      clearLayer()
      outline.addTo(map)
      setBasemap('Offline coastline view')
      setOffline(true)
    }
    const raster = (url: string, label: string, attribution: string, maxNativeZoom: number, onFailure: () => void) => {
      const tile = L.tileLayer(url, { maxZoom: 19, maxNativeZoom, attribution, referrerPolicy: 'strict-origin-when-cross-origin' })
      let loaded = 0, errors = 0
      let timeout: number | undefined
      const fail = () => { if (active) onFailure() }
      tile.on('loading', () => { loaded = 0; errors = 0; window.clearTimeout(timeout); timeout = window.setTimeout(() => { if (!loaded) fail() }, 8000) })
      tile.on('tileload', () => { if (!loaded++) ready(label) })
      tile.on('tileerror', () => { errors++ })
      tile.on('load', () => { window.clearTimeout(timeout); if (!loaded && errors) fail() })
      clearLayer = () => { window.clearTimeout(timeout); tile.off(); tile.remove() }
      tile.addTo(map)
    }
    const fallback = async () => {
      if (!active) return
      clearLayer()
      if (view === 'Satellite') {
        const credit = '<a href="https://www.earthdata.nasa.gov/data/tools/gibs">NASA Earthdata GIBS</a>'
        raster(`${gibs}/Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual/default/2000-12-01/GoogleMapsCompatible_Level12/{z}/{y}/{x}.jpeg`, 'NASA Landsat · archive imagery', credit, 12, () => {
          clearLayer()
          raster(`${gibs}/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg`, 'NASA Blue Marble · overview imagery', credit, 8, unavailable)
        })
        return
      }
      const esriCredit = 'Tiles © Esri — Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, METI, TomTom'
      raster('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', 'Esri · World Street Map', esriCredit, 19, () => {
        raster('https://tile.openstreetmap.org/{z}/{x}/{y}.png', 'OpenStreetMap · Streets', osmDataCredit, 19, unavailable)
      })
    }
    if (mapKey) {
      const style = view === 'Satellite' ? 'satellite' : 'streets-v2'
      raster(`https://api.maptiler.com/maps/${style}/256/{z}/{x}/{y}.${view === 'Satellite' ? 'jpg' : 'png'}?key=${encodeURIComponent(mapKey)}`,
        `MapTiler · ${view.toLowerCase()}`, `<a href="https://www.maptiler.com/copyright/">© MapTiler</a>${view === 'Streets' ? ` · ${osmDataCredit}` : ''}`, 19, fallback)
    } else void fallback()
    return () => { active = false; clearLayer(); outline.remove() }
  }, [view, attempt])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    hidePreview()
    const cluster = new MarkerClusterGroup<L.Marker>({
      showCoverageOnHover: false,
      animate: true,
      maxClusterRadius: 34,
      clusterLabel: group => `Zoom in to ${group.getChildCount()} quarters locations`,
      iconCreateFunction: (group) => L.divIcon({
        className: 'grid place-items-center rounded-full border-2 border-white bg-brand text-sm font-extrabold text-white shadow-md focus-visible:outline-2 focus-visible:outline-brand',
        html: String(group.getChildCount()), iconSize: [44, 44],
      }),
    })
    items.forEach(q => {
      const button = document.createElement('button'), dot = document.createElement('span')
      button.type = 'button'
      button.className = 'grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand'
      button.setAttribute('aria-label', `View details for ${q.name}, ${q.status}`)
      button.setAttribute('aria-haspopup', 'dialog')
      dot.className = 'block size-5 rounded-full border-[3px] border-white shadow-[0_1px_6px_#152f57]'
      dot.style.backgroundColor = pinColor(q.status)
      button.append(dot)
      const icon = L.divIcon({ className: '', html: button, iconSize: [44, 44], iconAnchor: [22, 22] })
      const marker = L.marker([q.lat, q.lng], { icon, keyboard: false, riseOnHover: true })
      const show = () => {
        holdPreview()
        setPreview({ q, point: map.latLngToContainerPoint(marker.getLatLng()), trigger: button })
      }
      button.onpointerenter = e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') show() }
      button.onpointerleave = () => { if (document.activeElement !== button) scheduleHide() }
      button.onfocus = show
      button.onblur = scheduleHide
      button.onclick = e => { e.stopPropagation(); button.focus({ preventScroll: true }); hidePreview(); callback.current(q) }
      cluster.addLayer(marker)
    })
    const clusterLayer = cluster as unknown as L.Layer
    map.addLayer(clusterLayer)
    return () => { holdPreview(); map.removeLayer(clusterLayer) }
  }, [items])

  return <div className={`${card} overflow-hidden shadow-md`}>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg bg-blue-100 text-brand">
          <MapPinned size={16} />
        </span>
        <div>
          <h2 className="font-extrabold text-ink text-sm">Sri Lanka Interactive Quarters Map</h2>
          <p role="status" className="text-xs text-muted">{basemap} · {items.length} quarter markers shown</p>
        </div>
      </div>
      <div role="group" aria-label="Basemap" className="flex flex-wrap items-center gap-1.5">
        <Button variant="secondary" className="px-2.5! py-1! text-xs! font-extrabold text-[#073b70] hover:bg-blue-50 cursor-pointer" title="Reset View" onClick={() => { hidePreview(); mapRef.current?.flyToBounds(sriLankaBounds, { duration: 1.1, padding: [24, 24] }); onResetView() }}>
          <RotateCcw size={14} aria-hidden="true" /> Reset View
        </Button>
        {basemapOptions.map(([option, Icon]) => (
          <Button key={option} variant={option === view ? 'primary' : 'secondary'} className="px-2.5! py-1! text-xs!" aria-pressed={option === view} onClick={() => { hidePreview(); if (option !== view) setView(option); else if (offline) setAttempt(n => n + 1) }}>
            <Icon size={14} aria-hidden="true" />{option}
          </Button>
        ))}
      </div>
    </div>
    <div className="relative isolate">
      <div ref={el} role="region" aria-label="Interactive Sri Lanka map with sample quarters locations" className="z-0 h-[420px] bg-[#e8f0f5] sm:h-[540px]" />

      {/* Map controls */}
      <div role="group" aria-label="Map controls" className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
        <Button aria-label="Zoom in" title="Zoom in" className="size-10 px-0! text-lg! shadow-sm" onClick={() => mapRef.current?.zoomIn()}>+</Button>
        <Button aria-label="Zoom out" title="Zoom out" className="size-10 px-0! text-lg! shadow-sm" onClick={() => mapRef.current?.zoomOut()}>−</Button>
        <Button aria-label="Reset Map View" title="Reset View to Sri Lanka bounds" className="h-10 px-2.5! text-xs! font-extrabold shadow-sm flex items-center gap-1 bg-white hover:bg-blue-50 text-[#073b70] cursor-pointer" onClick={() => { hidePreview(); mapRef.current?.flyToBounds(sriLankaBounds, { duration: 1.1, padding: [24, 24] }); onResetView() }}>
          <RotateCcw size={15} aria-hidden="true" /> Reset View
        </Button>
        {touchMap && <Button aria-label="Pan map with one finger" aria-pressed={touchPan} variant={touchPan ? 'primary' : 'secondary'} className="size-10 px-0! shadow-sm" onClick={() => {
          const dragging = mapRef.current?.dragging
          if (!dragging) return
          if (touchPan) dragging.disable()
          else dragging.enable()
          setTouchPan(!touchPan)
        }}><Hand size={17} aria-hidden="true" /></Button>}
      </div>

      {/* Active Search Area Banner Overlay */}
      {(activeDistrict || activeRegion || searchQuery) && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white/95 px-3 py-1.5 text-xs font-extrabold text-brand shadow-md backdrop-blur-xs">
          <MapPin size={14} />
          <span>Showing: <strong>{activeDistrict || activeRegion || searchQuery}</strong> ({items.length} quarters)</span>
        </div>
      )}

      {/* Map Marker Preview Card */}
      {preview && <div onPointerEnter={holdPreview} onPointerLeave={scheduleHide} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) scheduleHide() }} onFocus={holdPreview}
        style={{ left: `clamp(min(116px, 50%), ${preview.point.x}px, max(calc(100% - 116px), 50%))`, top: preview.point.y + (previewBelow ? 22 : -22) }}
        className={`absolute z-20 w-[calc(100%-16px)] max-w-[235px] -translate-x-1/2 ${previewBelow ? '' : '-translate-y-full'}`}>
        <div style={{ maxHeight: (previewBelow ? mapHeight - preview.point.y : preview.point.y) - 30 }} className="overflow-y-auto rounded-xl border border-line bg-white text-xs shadow-2xl">
          <QuarterPhoto q={preview.q} className="h-[88px]" />
          <div className="grid gap-1 px-3 pt-2 pb-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <Badge>{preview.q.status}</Badge>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 border border-emerald-200">
                <Sparkles size={11}/> {getQuarterMatchScore(preview.q, profileSeed)}% Match
              </span>
            </div>
            <strong className="text-ink text-sm font-extrabold leading-tight">{preview.q.name}</strong>
            <span className="text-muted text-[11px]">{preview.q.address}</span>
            <div className="mt-0.5 flex justify-between font-bold text-ink">
              <span>{preview.q.rooms} rooms</span>
              <strong className="text-brand">{money(preview.q.rental)}/mo</strong>
            </div>
          </div>
          <Button variant="ghost" aria-haspopup="dialog" className="w-full justify-between! text-xs! rounded-t-none border-t border-line py-2!" onClick={() => { preview.trigger.focus({ preventScroll: true }); hidePreview(); open(preview.q) }}>
            View details <ArrowRight size={14} />
          </Button>
        </div>
      </div>}
    </div>
    {offline && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-muted"><p>Offline coastline view active. Quarter pins remain fully functional.</p><Button className="px-2! py-1! text-xs!" onClick={() => setAttempt(n => n + 1)}>Retry map</Button></div>}
  </div>
}

export function Discovery({ mode, go, favourites, comparison, toggleFavourite, toggleCompare, apply }: { mode: 'quarters' | 'favourites' | 'compare'; go: Go; favourites: string[]; comparison: string[]; toggleFavourite: (id: string) => void; toggleCompare: (id: string) => void; apply: (q: Quarter) => void }) {
  const [query, setQuery] = useState('')
  const [district, setDistrict] = useState('')
  const [region, setRegion] = useState('')
  const [category, setCategory] = useState('')
  const [rent, setRent] = useState('')
  const [room, setRoom] = useState('')
  const [facility, setFacility] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('Recently added')
  const [view, setView] = useState<'Split' | 'Grid' | 'Table'>('Split')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Quarter | null>(null)
  const [modalTab, setModalTab] = useState<'overview' | 'floorplan' | 'commute' | 'amenities' | 'inspection' | 'calculator'>('overview')
  const [activeChip, setActiveChip] = useState<string>('all')

  const categoriesOptions = ['Type A Executive', 'Type B Senior Staff', 'Type C Staff Unit', 'Type A Bungalow']
  const facilityOptions = ['Parking', 'Garden', 'Water supply', '3-Phase Power', 'Security Post', 'Solar Hot Water']

  // Creative Filter Chips Handler
  const applyChipFilter = (chipKey: string) => {
    setActiveChip(chipKey)
    setPage(1)
    if (chipKey === 'all') { clear(); return }
    if (chipKey === 'available') { setStatus('Available'); setDistrict('') }
    if (chipKey === 'colombo') { setDistrict('Colombo'); setStatus('') }
    if (chipKey === 'parking') { setFacility('Parking'); setStatus('') }
    if (chipKey === 'under20k') { setRent('20000'); setStatus('') }
    if (chipKey === 'bungalow') { setCategory('Type A Bungalow'); setStatus('') }
  }

  const results = useMemo(() => {
    const source = mode === 'favourites' ? quarters.filter(q => favourites.includes(q.id)) : quarters
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const availabilityOrder = ['Available', 'Allocated', 'Maintenance']
    return source.filter(q =>
      terms.every(term => `${q.name} ${q.id} ${q.district} ${q.town || ''} ${q.address} ${q.region} ${q.rtom || ''} ${q.category || ''}`.toLowerCase().includes(term)) &&
      (!district || q.district === district) &&
      (!region || q.region === region) &&
      (!category || q.category === category) &&
      (!rent || q.rental <= Number(rent)) &&
      (!room || q.rooms >= Number(room)) &&
      (!facility || q.facilities.includes(facility)) &&
      (!status || q.status === status)
    ).sort((a, b) =>
      sort === 'Lowest rental' ? a.rental - b.rental :
        sort === 'Highest rental' ? b.rental - a.rental :
          sort === 'Location' ? a.district.localeCompare(b.district) || a.address.localeCompare(b.address) :
            sort === 'Availability' ? availabilityOrder.indexOf(a.status) - availabilityOrder.indexOf(b.status) :
              quarters.indexOf(b) - quarters.indexOf(a)
    )
  }, [mode, favourites, query, district, region, category, rent, room, facility, status, sort])

  const chosen = quarters.filter(q => comparison.includes(q.id))

  const change = (setter: (v: string) => void) => (v: string) => {
    setter(v)
    setPage(1)
  }

  const clear = () => {
    [setQuery, setDistrict, setRegion, setCategory, setRent, setRoom, setFacility, setStatus].forEach(fn => fn(''))
    setSort('Recently added')
    setActiveChip('all')
    setPage(1)
  }

  const openQuarterDetails = (q: Quarter) => {
    setModalTab('overview')
    setSelected(q)
  }

  const details = (q: Quarter, iconOnly = false) =>
    iconOnly ? (
      <Button
        variant="primary"
        className="size-8 px-0! rounded-lg shrink-0"
        aria-label={`View details for ${q.name}`}
        title="View details"
        onClick={() => openQuarterDetails(q)}
      >
        <Eye size={15} />
      </Button>
    ) : (
      <Button variant="primary" className="text-xs! px-3!" onClick={() => openQuarterDetails(q)}>
        <Eye size={14}/> View details <ArrowRight size={14} />
      </Button>
    )
  const comparisonBtn = (q: Quarter) => <Button variant="secondary" className="text-xs! px-2.5!" aria-pressed={comparison.includes(q.id)} onClick={() => toggleCompare(q.id)}><Columns3 size={15} />{comparison.includes(q.id) ? 'Remove' : 'Compare'}</Button>
  const favorite = (q: Quarter) => <Button variant="ghost" className="px-2! text-xs!" aria-label={`${favourites.includes(q.id) ? 'Remove favourite' : 'Save favourite'}: ${q.name}`} aria-pressed={favourites.includes(q.id)} onClick={() => toggleFavourite(q.id)}><Heart size={18} className={favourites.includes(q.id) ? 'fill-rose-600 text-rose-700' : 'text-muted'} /></Button>

  const pageCount = Math.max(1, Math.ceil(results.length / 6))
  const visible = results.slice((Math.min(page, pageCount) - 1) * 6, Math.min(page, pageCount) * 6)

  return <>
    {/* SLT MOBITEL Corporate Brand Banner (Hidden)
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#004785] via-[#0066b3] to-[#00a94f] p-4 text-white shadow-md">
      <div className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-xl bg-white/15 backdrop-blur-md text-xl font-bold">
          🏢
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-black tracking-wide">SLTMOBITEL Official Staff Quarters Directory</h2>
            <span className="rounded-full bg-emerald-400/25 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200 border border-emerald-300/40 uppercase">SLT Real Estate Portal</span>
          </div>
          <p className="text-xs text-blue-100 font-medium mt-0.5">Verified housing accommodations for Sri Lanka Telecom & Mobitel employees islandwide</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs font-extrabold">
        <span className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-3 py-1.5 backdrop-blur-xs">
          ⚡ 100% SLT Fiber Ready
        </span>
      </div>
    </div>
    */}

    <Heading
      title={mode === 'quarters' ? 'Quarters Discovery' : mode === 'favourites' ? 'Favourite Quarters' : 'Compare Quarters'}
      description={mode === 'quarters' ? 'Explore available SLTMOBITEL staff quarters across Sri Lanka using our interactive map and location search.' : mode === 'favourites' ? 'View and manage your saved SLT quarters.' : 'Compare up to three quarters side by side.'}
      action={<Button onClick={() => go(mode === 'compare' ? 'quarters' : 'compare')}><Columns3 size={17} />{mode === 'compare' ? 'Browse quarters' : `Compare (${chosen.length}/3)`}</Button>}
    />

    {mode === 'compare' ? (
      chosen.length ? (
        <Panel title="Side-by-side accommodation comparison">
          <Table headers={['Feature', ...chosen.map(q => q.name)]} rows={[
            ['Quarters ID', ...chosen.map(q => q.id)],
            ['Smart Match Score', ...chosen.map(q => <span key={q.id} className="font-extrabold text-emerald-700">✨ {getQuarterMatchScore(q, profileSeed)}% Match</span>)],
            ['Category', ...chosen.map(q => q.category || 'Standard Staff Quarters')],
            ['Town / Location', ...chosen.map(q => q.town || q.address)],
            ['District', ...chosen.map(q => q.district)],
            ['Region / RTOM', ...chosen.map(q => q.rtom || q.region)],
            ['Monthly rental', ...chosen.map(q => <strong key={q.id} className={q.rental === Math.min(...chosen.map(i => i.rental)) ? 'text-emerald-800 font-extrabold' : ''}>{money(q.rental)}</strong>)],
            ['Bedrooms', ...chosen.map(q => `${q.beds} beds`)],
            ['Total Rooms', ...chosen.map(q => `${q.rooms} rooms`)],
            ['Floor Area', ...chosen.map(q => q.floorArea || 'N/A')],
            ['Property Condition', ...chosen.map(q => q.condition || 'Good')],
            ['Facilities', ...chosen.map(q => q.facilities.join(', '))],
            ['Availability', ...chosen.map(q => <Badge key={q.id}>{q.status}</Badge>)],
            ['Actions', ...chosen.map(q => <div key={q.id} className="flex flex-wrap gap-1.5">{details(q)}<Button className="text-xs!" onClick={() => toggleCompare(q.id)}>Remove</Button></div>)],
          ]} />
        </Panel>
      ) : (
        <Empty title="No quarters selected for comparison" description="Click 'Compare' on any quarter card to add up to 3 quarters here." action={<Button variant="primary" onClick={() => go('quarters')}>Browse quarters</Button>} />
      )
    ) : (
      <>
        {/* Creative Quick Filter Chips Pills with SLT Mobitel Gradient */}
        <div className="mb-3.5 flex flex-wrap items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-extrabold text-muted flex items-center gap-1 shrink-0"><Sparkles size={14} className="text-brand"/>Quick Smart Filters:</span>
          {[
            ['all', 'All Quarters'],
            ['available', '🟢 Available Now'],
            ['colombo', '📍 Near Colombo HQ'],
            ['parking', '🚗 With Garage/Parking'],
            ['under20k', '💰 Rent < LKR 20,000'],
            ['bungalow', '🏡 Type A Bungalows'],
          ].map(([chipKey, label]) => (
            <button
              key={chipKey}
              onClick={() => applyChipFilter(chipKey)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all border shrink-0 ${activeChip === chipKey ? 'bg-gradient-to-r from-[#00569c] to-[#00a94f] text-white border-transparent shadow-xs' : 'bg-white text-muted border-line hover:border-blue-300 hover:bg-blue-50'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Top Search & Interactive Filters Bar */}
        <Panel title={mode === 'quarters' ? 'Search & Filter Quarters' : 'Your Saved Quarters'} action={<Button variant="ghost" className="text-xs!" onClick={clear}><RotateCcw size={14} />Clear all filters</Button>}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <SearchBox value={query} onChange={change(setQuery)} placeholder="Search district, region, town or quarter reference (e.g. Colombo, Peradeniya, SLT-Q-037)…" />
            </div>
            <Select label="District" value={district} options={districts} onChange={change(setDistrict)} placeholder="All districts" />
            <Select label="Region / RTOM" value={region} options={regions} onChange={change(setRegion)} placeholder="All regions" />
            <Select label="Quarter Category" value={category} options={categoriesOptions} onChange={change(setCategory)} placeholder="All categories" />
            <Select label="Availability Status" value={status} options={['Available', 'Allocated', 'Maintenance']} onChange={change(setStatus)} placeholder="All statuses" />
            <Select label="Max Monthly Rental (LKR)" value={rent} options={['17000', '18500', '20000', '22500']} onChange={change(setRent)} placeholder="Any rental" />
            <Select label="Min Bedrooms/Rooms" value={room} options={['3', '4', '5']} onChange={change(setRoom)} placeholder="Any rooms" />
            <Select label="Facility" value={facility} options={facilityOptions} onChange={change(setFacility)} placeholder="All facilities" />
            <Select label="Sort Results By" value={sort} options={['Recently added', 'Lowest rental', 'Highest rental', 'Location', 'Availability']} onChange={change(setSort)} allowEmpty={false} />
          </div>
        </Panel>

        {/* View Switcher Bar */}
        <div className="my-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <strong className="text-ink text-base">{results.length} {results.length === 1 ? 'quarter' : 'quarters'} found</strong>
            {(district || region || query) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-brand">
                <MapPin size={13} /> Location filtered: {district || region || query}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {([['Split', MapPinned, 'Interactive Map + Cards'], ['Grid', Grid2X2, 'Cards Grid'], ['Table', List, 'List Table']] as const).map(([v, Icon, titleLabel]) => (
              <Button key={v} variant={view === v ? 'primary' : 'secondary'} className="text-xs! px-3!" aria-pressed={view === v} onClick={() => { setView(v); setPage(1) }}>
                <Icon size={15} />{v} View
              </Button>
            ))}
          </div>
        </div>

        {/* Content View Modes */}
        {!results.length ? (
          <Empty
            title={mode === 'favourites' && !favourites.length ? 'No favourite quarters saved yet' : 'No matching quarters found'}
            description={mode === 'favourites' && !favourites.length ? 'Click the heart icon on any quarter card to save it to your favourites.' : 'Try adjusting your search criteria or clearing filters.'}
            action={<Button variant="primary" onClick={mode === 'favourites' && !favourites.length ? () => go('quarters') : clear}>{mode === 'favourites' && !favourites.length ? 'Browse quarters' : 'Reset search filters'}</Button>}
          />
        ) : view === 'Split' ? (
          /* Split View: Left Map, Right Cards List */
          <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <div className="min-w-0">
              <GeoMap items={results} open={openQuarterDetails} activeDistrict={district} activeRegion={region} activeCategory={category} activeStatus={status} activeRent={rent} searchQuery={query} onResetView={clear} />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted px-1">
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {['Available', 'Allocated', 'Maintenance'].map(label => (
                    <span key={label} className="inline-flex items-center gap-1.5 font-bold">
                      <span className="size-2.5 rounded-full" style={{ backgroundColor: pinColor(label) }} />{label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Cards Column */}
            <div className="space-y-3.5 max-h-[640px] overflow-y-auto pr-1">
              {results.map(q => {
                const matchScore = getQuarterMatchScore(q, profileSeed)
                const commute = getQuarterCommuteInfo(q)
                return (
                  <article key={q.id} className={`${card} overflow-hidden hover:border-blue-300 hover:shadow-md transition-all`}>
                    <div className="grid sm:grid-cols-[130px_1fr] min-w-0">
                      <div className="relative">
                        <QuarterPhoto q={q} className="h-32 sm:h-full" position="center" />
                        <div className="absolute top-2 left-2"><Badge>{q.status}</Badge></div>
                      </div>
                      <div className="p-3.5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-1">
                            <div>
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-xs font-bold text-muted">{q.id}</span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 border border-emerald-200">
                                  <Sparkles size={11}/> {matchScore}% Match
                                </span>
                              </div>
                              <h3 className="text-base font-extrabold text-ink leading-tight">{q.name}</h3>
                            </div>
                            {favorite(q)}
                          </div>
                          <p className="mt-1 flex items-center gap-1 text-xs text-muted font-bold"><MapPin size={14} className="shrink-0 text-brand" />{q.address}</p>
                          <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] font-semibold text-muted">
                            <span className="flex items-center gap-1"><Navigation size={12} className="text-brand"/>{commute.distance} ({commute.time})</span>
                            <span>·</span>
                            <span>{q.beds} beds · {q.rooms} rooms</span>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
                          <strong className="text-brand text-sm">{money(q.rental)} / mo</strong>
                          <div className="flex items-center gap-1">
                            {comparisonBtn(q)}
                            {details(q)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        ) : view === 'Table' ? (
          <Table headers={['Quarters', 'Match Score', 'Location & District', 'Commute Distance', 'Rooms & Facilities', 'Monthly Rental', 'Status', 'Actions']} rows={visible.map(q => {
            const commute = getQuarterCommuteInfo(q)
            return [
              <div key={q.id} className="flex min-w-44 max-w-[240px] items-center gap-2.5">
                <QuarterPhoto q={q} className="size-12 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <strong className="block leading-tight text-ink truncate" title={q.name}>{q.name}</strong>
                  <span className="text-xs text-muted font-medium block">{q.id}</span>
                </div>
              </div>,
              <span key={q.id} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 border border-emerald-200">
                <Sparkles size={12}/> {getQuarterMatchScore(q, profileSeed)}%
              </span>,
              <div key={q.id} className="max-w-[180px]">
                <div className="font-bold text-ink text-xs truncate">{q.town || q.district}</div>
                <div className="text-xs text-muted truncate" title={q.address}>{q.address}</div>
              </div>,
              <span key={q.id} className="text-xs font-semibold text-muted">{commute.distance} ({commute.time})</span>,
              <span key={q.id} className="text-xs max-w-[180px] truncate block" title={`${q.rooms} rooms · ${q.facilities.join(', ')}`}>{q.rooms} rooms · {q.facilities.slice(0, 2).join(', ')}</span>,
              <strong key={q.id} className="text-brand">{money(q.rental)}</strong>,
              <div key={q.id} className="grid gap-1">
                <Badge>{q.status}</Badge>
                {q.verified && <span className="text-[10px] text-muted">Verified {date(q.verified)}</span>}
              </div>,
              <div key={q.id} className="flex flex-wrap gap-1 justify-end">
                <Button variant="primary" className="text-xs! px-2.5!" aria-label={`View details of ${q.name}`} title="View details" onClick={() => openQuarterDetails(q)}><Eye size={14} /></Button>
                {favorite(q)}
                {comparisonBtn(q)}
              </div>
            ]
          })} />
        ) : (
          /* Grid View Cards */
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map(q => {
              const matchScore = getQuarterMatchScore(q, profileSeed)
              const commute = getQuarterCommuteInfo(q)
              return (
                <article key={q.id} className={`${card} overflow-hidden hover:border-blue-400 hover:ring-2 hover:ring-blue-500/20 hover:shadow-xl transition-all duration-300 group`}>
                  <div className="relative">
                    <QuarterPhoto q={q} className="h-44" position="center" />
                    <div className="absolute top-3 left-3"><Badge>{q.status}</Badge></div>
                    <div className="absolute top-3 right-3">{favorite(q)}</div>
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-lg bg-[#073b70]/85 px-2.5 py-1 text-[11px] font-black text-white backdrop-blur-md border border-white/20 shadow-xs">
                      <Sparkles size={12} className="text-emerald-400 animate-pulse"/> {matchScore}% Smart Match
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-center text-xs text-muted font-semibold">
                      <span className="font-mono font-bold text-brand bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">{q.id}</span>
                      {q.verified && <span>Verified {date(q.verified)}</span>}
                    </div>
                    <h3 className="mt-1.5 text-lg font-black text-[#073b70] group-hover:text-brand transition-colors">{q.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted font-bold"><MapPin size={15} className="shrink-0 text-brand" />{q.address}</p>

                    <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50/80 px-3 py-1.5 text-xs font-bold text-emerald-950 border border-emerald-200/90 shadow-2xs">
                      <Navigation size={14} className="text-emerald-700 shrink-0"/>
                      <span>Workplace commute: <strong className="font-extrabold text-emerald-900">{commute.distance}</strong> ({commute.time})</span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl bg-canvas p-2.5 text-xs border border-line/60">
                      <div>
                        <span className="text-muted block font-semibold text-[11px] uppercase tracking-wider">Rooms</span>
                        <strong className="text-ink font-bold">{q.beds} beds · {q.rooms} rooms</strong>
                      </div>
                      <div>
                        <span className="text-muted block font-semibold text-[11px] uppercase tracking-wider">Monthly Rental</span>
                        <strong className="text-brand font-black">{money(q.rental)}</strong>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-line">
                      {details(q)}
                      {comparisonBtn(q)}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {view !== 'Split' && pageCount > 1 && (
          <div className="mt-4 flex items-center justify-end gap-2">
            <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-xs font-bold text-muted">Page {page} of {pageCount}</span>
            <Button disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        )}
      </>
    )}

    {/* Full Quarter Details Modal with Creative SLT Tabs */}
    {selected && <Modal title={selected.name} close={() => setSelected(null)}>
      <div className="space-y-4">
        {/* Creative Tabs Header */}
        <div className="flex border-b border-line gap-1.5 overflow-x-auto pb-1 text-xs font-extrabold">
          {[
            ['overview', '📷 Photo Gallery & Details'],
            ['floorplan', '📐 Floor Plan'],
            ['commute', '📍 Commute Matrix'],
            ['amenities', '🏙️ Neighborhood Radar'],
            ['inspection', '📅 Schedule Walkthrough'],
            ['calculator', '💵 Payroll Estimator'],
          ].map(([tabKey, label]) => (
            <button
              key={tabKey}
              onClick={() => setModalTab(tabKey as any)}
              className={`px-3 py-2 border-b-2 transition-all shrink-0 rounded-t-lg ${modalTab === tabKey ? 'border-[#00569c] text-[#00569c] bg-blue-50/80 font-black' : 'border-transparent text-muted hover:text-ink hover:bg-slate-50'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {modalTab === 'overview' ? (
          <>
            <Panel title="Property Photo Gallery" subtitle="Official SLT accommodation inspection photography">
              <div className="grid gap-2 sm:grid-cols-2">
                {[...new Set([selected.photo, ...selected.photos || []].filter(Boolean))].map((photo, i) => (
                  <QuarterPhoto key={i} q={{ ...selected, photo }} className="h-44 rounded-xl" />
                ))}
                {!selected.photo && !selected.photos?.length && (
                  <QuarterPhoto q={selected} className="h-48 rounded-xl sm:col-span-2" position="center" />
                )}
              </div>
            </Panel>

            <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-emerald-50 p-3 text-xs flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2 font-bold text-[#003865]">
                <span className="text-base">⚡</span>
                <span>SLT Telecom Infrastructure: High-Speed Fiber 1Gbps + PEOTV HD Line Active</span>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 border border-emerald-300">
                Connected & Ready
              </span>
            </div>

            <Facts items={[
              ['Quarters Reference ID', selected.id],
              ['Building Name', selected.building],
              ['Floor & Unit Number', `${selected.floor} · ${selected.unit}`],
              ['Smart Employee Match', <span key="match" className="inline-flex items-center gap-1 font-extrabold text-emerald-700"><Sparkles size={14}/> {getQuarterMatchScore(selected, profileSeed)}% Match for Kasun</span>],
              ['Current Availability Status', <Badge key="status">{selected.status}</Badge>],
              ['Quarter Category', selected.category || 'Type B Senior Staff'],
              ['Applicable Rental Category', selected.rentalCategory || 'Normal (10%)'],
              ['District & Region', `${selected.district} (${selected.region})`],
              ['RTOM Jurisdiction', selected.rtom || 'RTOM Colombo South'],
              ['Full Address', selected.address],
              ['Monthly Rental Rate', <strong key="rental" className="text-brand text-base">{money(selected.rental)}</strong>],
              ['Bedrooms / Total Rooms', `${selected.beds} bedrooms · ${selected.rooms} total rooms`],
              ['Floor Area', selected.floorArea || '1,500 sq.ft'],
              ['Facilities Included', selected.facilities.join(', ')],
              ['Physical Inventory Verification', selected.verifiedBy ? `${selected.verifiedBy} (${date(selected.verified || '')})` : selected.verified ? date(selected.verified) : 'Verified in catalog'],
            ]} />
          </>
        ) : modalTab === 'floorplan' ? (
          <FloorPlanView quarterName={selected.name} />
        ) : modalTab === 'commute' ? (
          <Panel title="Commute & Workstation Location Matrix" subtitle="Distance and transit details from SLT Workplace">
            {(() => {
              const commute = getQuarterCommuteInfo(selected)
              return (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-line bg-canvas p-3">
                      <span className="text-xs text-muted font-bold block">Distance to Workplace</span>
                      <strong className="text-base text-ink">{commute.distance}</strong>
                    </div>
                    <div className="rounded-xl border border-line bg-canvas p-3">
                      <span className="text-xs text-muted font-bold block">Estimated Commute Time</span>
                      <strong className="text-base text-brand">{commute.time}</strong>
                    </div>
                    <div className="rounded-xl border border-line bg-canvas p-3">
                      <span className="text-xs text-muted font-bold block">Staff Transit Shuttle</span>
                      <span className="text-xs font-extrabold text-emerald-800">Direct Route</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950 space-y-1">
                    <strong className="block text-brand font-extrabold text-sm">🚌 Transit Shuttle Information</strong>
                    <p>{commute.shuttle}</p>
                    <p className="text-muted font-medium">Leaves quarter entrance at 07:15 AM and 07:45 AM daily on official working days.</p>
                  </div>
                </div>
              )
            })()}
          </Panel>
        ) : modalTab === 'amenities' ? (
          <NeighborhoodAmenitiesView quarterName={selected.name} />
        ) : modalTab === 'inspection' ? (
          <InspectionBookingView quarterName={selected.name} />
        ) : (
          <SalaryDeductionCalculator rental={selected.rental} />
        )}

        <div className="mt-5 flex flex-wrap gap-2 pt-3 border-t border-line">
          <Button variant="primary" disabled={selected.status !== 'Available'} onClick={() => apply(selected)}>
            Start Quarter Application <ArrowRight size={16} />
          </Button>
          <Button onClick={() => go('eligibility')}>Check Eligibility</Button>
          {favorite(selected)}
          {comparisonBtn(selected)}
        </div>
      </div>
    </Modal>}
  </>
}
