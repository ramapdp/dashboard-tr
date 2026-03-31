/**
 * Datapoint Service
 *
 * Format datapoint: {gardu}/{area}/{tegangan}/{bay}/{komponen}/{id}
 * Contoh           : 43000001/GIDKG/20/Cempaka-1/CB/0001
 *
 * Jenis komponen:
 *  - Pengukuran (measurement) : FREQ, RESERVE, MW, MVAR, MVA, KV, CURRENT, PF, TEMP, ENERGY
 *  - Status                   : CB, SWITCH, DISC, RELAY, ALARM
 */

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function buildTag(gardu, area, tegangan, bay, komponen, id) {
  return `${gardu}/${area}/${tegangan}/${bay}/${komponen}/${id}`
}

function pad(n, len = 4) {
  return String(n).padStart(len, "0")
}

// ─── STATIC DATA ──────────────────────────────────────────────────────────────

const GARDU_LIST = [
  { id: "43000001", name: "GI Cempaka"   },
  { id: "43000002", name: "GI Serpong"   },
  { id: "43000003", name: "GI Ciputat"   },
]

const AREA_LIST = [
  { code: "GIDKG", name: "Disjaya" },
  { code: "GIBTG", name: "Banten"  },
]

const TEGANGAN_LIST = ["20", "150", "500"] // kV

const BAY_LIST = [
  "Cempaka-1", "Cempaka-2", "Serpong-1", "Serpong-2",
  "Ciputat-1", "Ciputat-2", "Bintaro-1", "Bintaro-2",
]

// ─── KOMPONEN DEFINISI ────────────────────────────────────────────────────────

const MEASUREMENT_COMPONENTS = [
  {
    type     : "FREQ",
    label    : "Frekuensi",
    unit     : "Hz",
    category : "measurement",
    description: "Frekuensi sistem tenaga listrik",
    valueRange : { min: 49.5, max: 50.5 },
  },
  {
    type     : "RESERVE",
    label    : "Reserve / Cadangan Daya",
    unit     : "MW",
    category : "measurement",
    description: "Cadangan daya aktif sistem",
    valueRange : { min: 0, max: 500 },
  },
  {
    type     : "MW",
    label    : "Daya Aktif",
    unit     : "MW",
    category : "measurement",
    description: "Daya aktif (real power) yang mengalir",
    valueRange : { min: -200, max: 200 },
  },
  {
    type     : "MVAR",
    label    : "Daya Reaktif",
    unit     : "MVAR",
    category : "measurement",
    description: "Daya reaktif yang mengalir",
    valueRange : { min: -100, max: 100 },
  },
  {
    type     : "MVA",
    label    : "Daya Semu",
    unit     : "MVA",
    category : "measurement",
    description: "Daya semu (apparent power)",
    valueRange : { min: 0, max: 250 },
  },
  {
    type     : "KV",
    label    : "Tegangan",
    unit     : "kV",
    category : "measurement",
    description: "Besar tegangan bus",
    valueRange : { min: 18, max: 22 },
  },
  {
    type     : "CURRENT",
    label    : "Arus",
    unit     : "A",
    category : "measurement",
    description: "Besar arus yang mengalir",
    valueRange : { min: 0, max: 2000 },
  },
  {
    type     : "PF",
    label    : "Faktor Daya",
    unit     : "",
    category : "measurement",
    description: "Power factor (cos φ)",
    valueRange : { min: 0.85, max: 1.0 },
  },
  {
    type     : "TEMP",
    label    : "Suhu",
    unit     : "°C",
    category : "measurement",
    description: "Suhu transformator / peralatan",
    valueRange : { min: 20, max: 90 },
  },
  {
    type     : "ENERGY",
    label    : "Energi",
    unit     : "kWh",
    category : "measurement",
    description: "Akumulasi energi listrik",
    valueRange : { min: 0, max: 9999999 },
  },
]

const STATUS_COMPONENTS = [
  {
    type     : "CB",
    label    : "Circuit Breaker",
    unit     : "",
    category : "status",
    description: "Status pemutus tenaga (CB) – OPEN / CLOSED",
    states   : ["OPEN", "CLOSED"],
  },
  {
    type     : "SWITCH",
    label    : "Switch / Saklar",
    unit     : "",
    category : "status",
    description: "Status saklar beban – OPEN / CLOSED",
    states   : ["OPEN", "CLOSED"],
  },
  {
    type     : "DISC",
    label    : "Disconnector / Pemisah",
    unit     : "",
    category : "status",
    description: "Status pemisah (DS) – OPEN / CLOSED",
    states   : ["OPEN", "CLOSED"],
  },
  {
    type     : "RELAY",
    label    : "Relay Proteksi",
    unit     : "",
    category : "status",
    description: "Status relay proteksi – NORMAL / TRIP / ALARM",
    states   : ["NORMAL", "TRIP", "ALARM"],
  },
  {
    type     : "ALARM",
    label    : "Alarm",
    unit     : "",
    category : "status",
    description: "Status alarm sistem – NORMAL / ACTIVE",
    states   : ["NORMAL", "ACTIVE"],
  },
]

const ALL_COMPONENTS = [...MEASUREMENT_COMPONENTS, ...STATUS_COMPONENTS]

// ─── BUILD DATAPOINT LIST ─────────────────────────────────────────────────────

function buildDatapoints(filter = {}) {
  const results = []
  let seqGlobal = 1

  for (const gardu of GARDU_LIST) {
    for (const area of AREA_LIST) {
      for (const tegangan of TEGANGAN_LIST) {
        for (const bay of BAY_LIST) {
          for (const comp of ALL_COMPONENTS) {
            // Apply optional filters
            if (filter.category  && comp.category !== filter.category)   continue
            if (filter.component && comp.type     !== filter.component.toUpperCase()) continue
            if (filter.gardu     && gardu.id      !== filter.gardu)       continue
            if (filter.area      && area.code     !== filter.area.toUpperCase()) continue
            if (filter.tegangan  && tegangan      !== filter.tegangan)    continue
            if (filter.bay       && bay           !== filter.bay)         continue

            const tag = buildTag(gardu.id, area.code, tegangan, bay, comp.type, pad(seqGlobal))

            const point = {
              tag,
              gardu     : gardu.id,
              garduName : gardu.name,
              area      : area.code,
              tegangan,
              bay,
              komponen  : comp.type,
              label     : comp.label,
              unit      : comp.unit,
              category  : comp.category,
              description: comp.description,
            }

            // Attach extra metadata per category
            if (comp.category === "measurement") {
              point.valueRange = comp.valueRange
            } else {
              point.states = comp.states
            }

            results.push(point)
            seqGlobal++
          }
        }
      }
    }
  }

  return results
}

// ─── EXPORTS ──────────────────────────────────────────────────────────────────

/**
 * Kembalikan daftar datapoint dengan dukungan filter & pagination.
 *
 * @param {object} filter  - { category, component, gardu, area, tegangan, bay }
 * @param {object} paging  - { page, limit }
 * @returns {{ total, page, limit, totalPages, data }}
 */
exports.getDatapoints = function (filter = {}, paging = {}) {
  const all  = buildDatapoints(filter)
  const total = all.length

  const limit = Math.min(Math.max(parseInt(paging.limit) || 100, 1), 1000)
  const page  = Math.max(parseInt(paging.page)  || 1, 1)
  const offset = (page - 1) * limit
  const data   = all.slice(offset, offset + limit)

  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data,
  }
}

/**
 * Kembalikan satu datapoint berdasarkan tag-nya.
 */
exports.getDatapointByTag = function (tag) {
  const all = buildDatapoints()
  return all.find(d => d.tag === tag) || null
}

/**
 * Kembalikan metadata komponen (pengukuran + status).
 */
exports.getComponentDefinitions = function () {
  return {
    measurement: MEASUREMENT_COMPONENTS,
    status     : STATUS_COMPONENTS,
  }
}
