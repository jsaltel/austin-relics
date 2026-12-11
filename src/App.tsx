import { useEffect, useMemo, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import type * as GeoJSON from 'geojson'
import 'mapbox-gl/dist/mapbox-gl.css'
import { CATEGORY_COLORS, CATEGORY_EMOJI, RELICS, SIGN_BAR, SIGN_BAR_COLOR, SIGN_BAR_UNMAPPED, emojiFor, lifespan, type Category, type Relic } from './data/relics'
import { loadRelics } from './supabase'

const TOKEN = (import.meta.env.VITE_MAPBOX_TOKEN as string | undefined)?.trim()
const STANDARD = 'mapbox://styles/mapbox/standard'
const FALLBACK = 'mapbox://styles/mapbox/dark-v11'
const HOME = { center: [-97.7431, 30.2672] as [number, number], zoom: 12.6, pitch: 62, bearing: -20 }
const INTRO = { center: [-97.79, 30.24] as [number, number], zoom: 9.6, pitch: 20, bearing: -80 }
const TOUR_STEP_MS = 4000
const FLY_MS = 1800
const CATEGORIES = Object.keys(CATEGORY_COLORS) as Category[]
const SOURCE_ID = 'relics'

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

function toGeoJSON(relics: Relic[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: relics.map((r) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: r.coords },
      properties: { id: r.id, category: r.category, emoji: emojiFor(r) },
    })),
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function sourceLinks(r: Relic) {
  const urls = (r.sources ?? []).filter((u) => /^https?:\/\//i.test(u)).slice(0, 3)
  if (!urls.length) return ''
  const links = urls.map((u, i) => {
    let host = u
    try { host = new URL(u).hostname.replace(/^www\./, '') } catch { /* keep raw */ }
    return `<a href="${escapeHtml(u)}" target="_blank" rel="noopener noreferrer">${escapeHtml(host)}${urls.length > 1 ? ` (${i + 1})` : ''}</a>`
  })
  return `<p class="sources">Sources: ${links.join(' · ')}</p>`
}

function popupHtml(r: Relic) {
  const color = r.id === SIGN_BAR.id ? SIGN_BAR_COLOR : CATEGORY_COLORS[r.category]
  const hero = r.image
    ? `<img class="pop-img" src="${escapeHtml(r.image)}" alt="" />`
    : `<div class="pop-hero" style="--c:${color}"><span>${emojiFor(r)}</span></div>`
  return `
    ${hero}
    <div class="pop-body">
      <span class="badge" style="--c:${color}">${emojiFor(r)} ${escapeHtml(r.category)}</span>
      ${r.signBar ? `<span class="badge signbar">🪧 Sign Bar</span>` : ''}
      <h2>${escapeHtml(r.name)}</h2>
      <p class="years">${escapeHtml(lifespan(r))}${r.address ? ` · ${escapeHtml(r.address)}` : ''}</p>
      <p class="insider"><span>Only a true Austinite knows:</span> ${escapeHtml(r.insider)}</p>
      ${r.signBar ? `<p class="signbar-line">🪧 Sign now lives at Sign Bar${r.signBar === 'reproduction' ? ' (reproduction)' : ''}</p>` : ''}
      <details>
        <summary>Full story &amp; what's there now</summary>
        <p>${escapeHtml(r.story)}</p>
        <p class="now"><strong>Now:</strong> ${escapeHtml(r.nowThere)}</p>
      </details>
      ${r.id === SIGN_BAR.id ? `<details class="unmapped"><summary>Also on the walls (${SIGN_BAR_UNMAPPED.length} not mapped yet)</summary><p>${SIGN_BAR_UNMAPPED.map(escapeHtml).join(' · ')}</p></details>` : ''}
      ${sourceLinks(r)}
      ${r.verify ? `<p class="verify">⚠ Verify: ${escapeHtml(r.verify)}</p>` : ''}
    </div>`
}

export default function App() {
  if (!TOKEN || !TOKEN.startsWith('pk.')) return <SetupCard />
  return <RelicsMap token={TOKEN} />
}

function SetupCard() {
  return (
    <div className="setup">
      <div className="setup-card">
        <h1>Keep Austin Buried</h1>
        <p className="tagline">A memorial map for the places that made Austin weird.</p>
        <p>One thing first: this map needs a <strong>public Mapbox token</strong>.</p>
        <ol>
          <li>
            Go to <a href="https://account.mapbox.com/access-tokens/" target="_blank" rel="noreferrer">account.mapbox.com</a> and
            copy your Default public token (it starts with <code>pk.</code>).
          </li>
          <li>Paste it into <code>.env.local</code> in the project root:<pre>VITE_MAPBOX_TOKEN=pk.…</pre></li>
          <li>Restart <code>npm run dev</code>.</li>
        </ol>
      </div>
    </div>
  )
}

type MarkerEntry = { marker: mapboxgl.Marker; el: HTMLElement }

function RelicsMap({ token }: { token: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const popupRef = useRef<mapboxgl.Popup | null>(null)
  const pointMarkers = useRef<Map<string, MarkerEntry>>(new Map())
  const clusterMarkers = useRef<Map<number, MarkerEntry>>(new Map())
  const visibleRef = useRef<Relic[]>(RELICS)
  const relicById = useRef<Map<string, Relic>>(new Map())
  const selectRef = useRef<(r: Relic | null, fromTour?: boolean) => void>(() => {})

  const [relics, setRelics] = useState<Relic[]>(RELICS)
  const [source, setSource] = useState<'supabase' | 'seed' | 'loading'>('loading')
  const [mapError, setMapError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Relic | null>(null)
  const [query, setQuery] = useState('')
  const [cats, setCats] = useState<Set<Category>>(new Set(CATEGORIES))
  const [signBarOnly, setSignBarOnly] = useState(false)
  const selectedIdRef = useRef<string | null>(null)
  const years = useMemo(() => relics.flatMap((r) => (r.closedYear ? [r.closedYear] : [])), [relics])
  const minYear = Math.min(...years)
  // Slider runs to the present year (2026 today), even if the latest closure is earlier
  const maxYear = Math.max(...years, new Date().getFullYear())
  const [ripYear, setRipYear] = useState<number>(9999)
  const effectiveYear = Math.min(ripYear, maxYear)
  const [touring, setTouring] = useState(false)
  const [tourIndex, setTourIndex] = useState(0)

  useEffect(() => {
    loadRelics().then(({ relics, source }) => {
      setRelics(relics)
      setSource(source)
    })
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return relics
      .filter((r) => cats.has(r.category))
      .filter((r) => !signBarOnly || r.signBar)
      // Open / unverified places have no closing year: show them only at the full range.
      .filter((r) => (r.closedYear ? r.closedYear <= effectiveYear : effectiveYear >= maxYear))
      .filter((r) => !q || `${r.name} ${r.address ?? ''} ${r.story} ${r.insider} ${r.category}`.toLowerCase().includes(q))
      .sort((a, b) => (a.closedYear ?? 9999) - (b.closedYear ?? 9999) || a.name.localeCompare(b.name))
  }, [relics, cats, effectiveYear, maxYear, query, signBarOnly])

  useEffect(() => {
    relicById.current = new Map([...relics, SIGN_BAR].map((r) => [r.id, r]))
  }, [relics])

  // Selecting a relic: snappy fly + quick spin + popup
  selectRef.current = (r, fromTour = false) => {
    if (!fromTour) setTouring(false)
    setSelected(r)
  }

  // ---------- Map init ----------
  useEffect(() => {
    if (!containerRef.current) return
    mapboxgl.accessToken = token
    let usedFallback = false
    let styleLoaded = false
    const map = new mapboxgl.Map({ container: containerRef.current, style: STANDARD, ...INTRO, antialias: true })
    mapRef.current = map
    if (import.meta.env.DEV) (window as unknown as { __map?: mapboxgl.Map }).__map = map
    map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'bottom-right')

    const addRelicSource = () => {
      if (map.getSource(SOURCE_ID)) return
      map.addSource(SOURCE_ID, {
        type: 'geojson',
        data: toGeoJSON(visibleRef.current),
        cluster: true,
        clusterRadius: 48,
        clusterMaxZoom: 14,
      })
      // Invisible layer so the source's tiles load and can be queried; visuals are HTML markers.
      map.addLayer({ id: 'relics-anchor', type: 'circle', source: SOURCE_ID, paint: { 'circle-radius': 1, 'circle-opacity': 0 } })
    }

    map.on('style.load', () => {
      styleLoaded = true
      if (!map.getSource('mapbox-dem')) {
        map.addSource('mapbox-dem', { type: 'raster-dem', url: 'mapbox://mapbox.mapbox-terrain-dem-v1', tileSize: 512, maxzoom: 14 })
      }
      map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.3 })
      map.setFog({
        range: [1, 12],
        color: '#c9475c',
        'high-color': '#0d2a6e',
        'horizon-blend': 0.08,
        'space-color': '#040b20',
        'star-intensity': 0.25,
      })

      if (!usedFallback) {
        try { map.setConfigProperty('basemap', 'lightPreset', 'dusk') } catch { /* not a Standard style */ }
      } else {
        map.addLayer({
          id: 'sky', type: 'sky',
          paint: { 'sky-type': 'atmosphere', 'sky-atmosphere-sun': [0, 88], 'sky-atmosphere-sun-intensity': 8, 'sky-atmosphere-color': '#c9475c' },
        })
        map.addLayer({
          id: '3d-buildings', source: 'composite', 'source-layer': 'building', type: 'fill-extrusion', minzoom: 13,
          filter: ['==', 'extrude', 'true'],
          paint: {
            'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'height'], 0, '#1b2f5e', 120, '#6b2a3e'],
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.85,
          },
        })
      }
      addRelicSource()
    })

    // Intro swoop into downtown
    map.once('load', () => {
      map.flyTo({ ...HOME, duration: 2600, easing: easeOutCubic, essential: true })
    })

    map.on('error', (e) => {
      const msg = e.error?.message ?? 'Map error'
      console.warn('[map]', msg)
      if (/401|403|token|Unauthorized|Forbidden/i.test(msg)) {
        setMapError('Mapbox rejected the token. Check VITE_MAPBOX_TOKEN in .env.local and restart the dev server.')
      } else if (!styleLoaded && !usedFallback) {
        usedFallback = true
        map.setStyle(FALLBACK)
      }
    })

    // Keep HTML markers in sync with clustered source
    const sync = () => {
      if (!map.getSource(SOURCE_ID) || !map.isSourceLoaded(SOURCE_ID)) return
      const feats = map.querySourceFeatures(SOURCE_ID)
      const seenPoints = new Set<string>()
      const seenClusters = new Set<number>()

      for (const f of feats) {
        const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number]
        const p = f.properties ?? {}
        if (p.cluster) {
          const cid = p.cluster_id as number
          if (seenClusters.has(cid)) continue
          seenClusters.add(cid)
          let entry = clusterMarkers.current.get(cid)
          if (!entry) {
            const el = document.createElement('button')
            el.className = 'cluster-marker'
            const count = p.point_count as number
            el.style.setProperty('--s', `${Math.min(30 + count * 4, 62)}px`)
            el.textContent = String(count)
            el.setAttribute('aria-label', `${count} relics, zoom in`)
            el.addEventListener('click', (ev) => {
              ev.stopPropagation()
              const src = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource
              src.getClusterExpansionZoom(cid, (err, zoom) => {
                if (err || zoom == null) return
                map.easeTo({ center: coords, zoom: zoom + 0.6, duration: 650, easing: easeOutCubic })
              })
            })
            entry = { el, marker: new mapboxgl.Marker({ element: el }).setLngLat(coords) }
            clusterMarkers.current.set(cid, entry)
          }
          entry.marker.setLngLat(coords).addTo(map)
        } else {
          const id = p.id as string
          if (seenPoints.has(id)) continue
          seenPoints.add(id)
          let entry = pointMarkers.current.get(id)
          if (!entry) {
            const cat = p.category as Category
            const el = document.createElement('button')
            el.className = 'relic-marker'
            el.style.setProperty('--c', CATEGORY_COLORS[cat])
            el.innerHTML = `<span>${(p.emoji as string) ?? CATEGORY_EMOJI[cat]}</span>`
            if (id === selectedIdRef.current) el.classList.add('active')
            const relic = relicById.current.get(id)
            el.title = relic?.name ?? id
            el.setAttribute('aria-label', relic?.name ?? id)
            el.addEventListener('click', (ev) => {
              ev.stopPropagation()
              const r = relicById.current.get(id)
              if (r) selectRef.current(r)
            })
            entry = { el, marker: new mapboxgl.Marker({ element: el }).setLngLat(coords) }
            pointMarkers.current.set(id, entry)
          }
          entry.marker.addTo(map)
        }
      }
      pointMarkers.current.forEach((e, id) => { if (!seenPoints.has(id)) e.marker.remove() })
      clusterMarkers.current.forEach((e, cid) => { if (!seenClusters.has(cid)) e.marker.remove() })
    }
    map.on('render', sync)

    // Sign Bar: its own neon pin, outside the clusters
    const sbEl = document.createElement('button')
    sbEl.className = 'signbar-marker'
    sbEl.style.setProperty('--c', SIGN_BAR_COLOR)
    sbEl.innerHTML = '<span>🪧</span><b>SIGN BAR</b>'
    sbEl.setAttribute('aria-label', 'Sign Bar')
    sbEl.addEventListener('click', (ev) => { ev.stopPropagation(); selectRef.current(SIGN_BAR) })
    new mapboxgl.Marker({ element: sbEl }).setLngLat(SIGN_BAR.coords).addTo(map)

    // Keep the canvas matched to its container (CSS changes, sidebar, window resizes)
    const ro = new ResizeObserver(() => map.resize())
    ro.observe(containerRef.current)
    map.once('load', () => map.resize())

    const points = pointMarkers.current
    const clusters = clusterMarkers.current
    return () => {
      ro.disconnect()
      map.remove()
      mapRef.current = null
      points.clear()
      clusters.clear()
    }
  }, [token])

  // ---------- Filters -> live source data ----------
  useEffect(() => {
    visibleRef.current = visible
    const map = mapRef.current
    const src = map?.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined
    if (src) {
      // Cluster ids change with new data, so drop cached cluster markers.
      clusterMarkers.current.forEach((e) => e.marker.remove())
      clusterMarkers.current.clear()
      src.setData(toGeoJSON(visible))
    }
    if (selected && selected.id !== SIGN_BAR.id && !visible.some((r) => r.id === selected.id)) setSelected(null)
  }, [visible, selected])

  // ---------- Selection: punchy camera + popup ----------
  useEffect(() => {
    selectedIdRef.current = selected?.id ?? null
    pointMarkers.current.forEach(({ el }, id) => el.classList.toggle('active', id === selected?.id))
    const map = mapRef.current
    if (popupRef.current) {
      const old = popupRef.current
      popupRef.current = null
      old.remove()
    }
    if (!map || !selected) return

    const flight = touring ? 1500 : FLY_MS
    map.flyTo({
      center: selected.coords, zoom: 16.4, pitch: 65, bearing: map.getBearing() + 40,
      duration: flight, easing: easeInOutCubic, curve: 1.6, essential: true,
    })
    const spin = () => map.easeTo({ bearing: map.getBearing() + 18, duration: touring ? TOUR_STEP_MS - flight : 2200, easing: easeOutCubic })
    map.once('moveend', spin)

    const popup = new mapboxgl.Popup({ offset: 22, maxWidth: '320px', className: 'relic-popup', focusAfterOpen: false })
      .setLngLat(selected.coords)
      .setHTML(popupHtml(selected))
      .addTo(map)
    popup.on('close', () => {
      if (popupRef.current === popup) {
        popupRef.current = null
        setTouring(false)
        setSelected(null)
      }
    })
    popupRef.current = popup

    return () => { map.off('moveend', spin) }
  }, [selected, touring])

  // ---------- Tour: chronological, ~4s per stop ----------
  useEffect(() => {
    if (!touring) return
    if (visible.length === 0) { setTouring(false); return }
    selectRef.current(visible[tourIndex % visible.length], true)
    const t = window.setTimeout(() => {
      if (tourIndex + 1 >= visible.length) setTouring(false)
      else setTourIndex(tourIndex + 1)
    }, TOUR_STEP_MS)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring, tourIndex])

  function toggleTour() {
    if (touring) { setTouring(false); return }
    setTourIndex(0)
    setTouring(true)
  }

  function toggleCat(c: Category) {
    setTouring(false)
    setCats((prev) => {
      const next = new Set(prev)
      if (next.has(c)) next.delete(c)
      else next.add(c)
      return next
    })
  }

  function goHome() {
    setTouring(false)
    setSelected(null)
    mapRef.current?.flyTo({ ...HOME, duration: 1800, easing: easeInOutCubic })
  }

  return (
    <div className="app">
      <div ref={containerRef} className="map" />

      <aside className="sidebar">
        <header>
          <h1 onClick={goHome} title="Back to downtown"><span className="star">★</span>Keep Austin Buried</h1>
          <p className="tagline">Lost &amp; legendary Austin, the deep cuts. If you remember these, your knees probably hurt.</p>
        </header>

        <input className="search" type="search" placeholder="Search relics…" value={query} onChange={(e) => setQuery(e.target.value)} />

        <div className="chips">
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${cats.has(c) ? 'on' : ''}`} style={{ ['--c' as string]: CATEGORY_COLORS[c] }} onClick={() => toggleCat(c)}>
              <span>{CATEGORY_EMOJI[c]}</span> {c}
            </button>
          ))}
          <button
            className={`chip signbar-chip ${signBarOnly ? 'on' : ''}`}
            style={{ ['--c' as string]: SIGN_BAR_COLOR }}
            onClick={() => { setTouring(false); setSignBarOnly((v) => !v) }}
            title="Only places whose sign now hangs at Sign Bar"
          >
            <span>🪧</span> Sign Bar
          </button>
          <button className="chip signbar-chip on" style={{ ['--c' as string]: SIGN_BAR_COLOR }} onClick={() => selectRef.current(SIGN_BAR)} title="Fly to Sign Bar">
            ↗ Visit
          </button>
        </div>

        <label className="timeline">
          <span>Era: closed by <strong>{effectiveYear}</strong>{effectiveYear >= maxYear ? ' (+ still open / unverified)' : ''}</span>
          <input type="range" min={minYear} max={maxYear} value={effectiveYear} onChange={(e) => { setTouring(false); setRipYear(Number(e.target.value)) }} />
          <span className="range-labels"><span>{minYear}</span><span>{maxYear}</span></span>
        </label>

        <div className="count"><strong>{visible.length}</strong> of {relics.length} relics on the map</div>

        <button className={`tour ${touring ? 'on' : ''}`} onClick={toggleTour} disabled={!touring && visible.length === 0}>
          {touring ? `■ Stop tour (${(tourIndex % Math.max(visible.length, 1)) + 1}/${visible.length})` : '▶ Tour mode'}
        </button>

        <ul className="list">
          {visible.length === 0 && <li className="empty">No relics match. Try widening the filters.</li>}
          {visible.map((r) => (
            <li key={r.id}>
              <button className={selected?.id === r.id ? 'sel' : ''} onClick={() => selectRef.current(r)}>
                <span className="li-emoji" style={{ ['--c' as string]: CATEGORY_COLORS[r.category] }}>{emojiFor(r)}</span>
                <span className="li-name">{r.name}{r.signBar && <span className="li-sb" title="Sign at Sign Bar"> 🪧</span>}</span>
                <span className="li-years">{r.status === 'open' ? 'still open' : r.status === 'unverified' ? 'verify' : r.status === 'relocated' ? `moved ${r.closedYear ?? ''}`.trim() : r.closedYear ? `RIP ${r.closedYear}` : 'RIP ?'}</span>
              </button>
            </li>
          ))}
        </ul>

        <footer className="source">
          {source === 'loading' ? 'Loading…' : source === 'supabase' ? 'Data: Supabase' : 'Data: bundled seed'}
        </footer>
      </aside>

      {mapError && <div className="toast">{mapError}</div>}
    </div>
  )
}
