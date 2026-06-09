const grafanaService = require("../services/grafanaServices")

// Browser-accessible Grafana URL (not internal Docker hostname)
const GRAFANA_PUBLIC_URL = process.env.GRAFANA_PUBLIC_URL || "http://localhost:3000"
const GRAFANA_ORG_ID    = process.env.GRAFANA_ORG_ID || "1"

// Valid auto-refresh values accepted by Grafana
const VALID_REFRESH = new Set(["5s","10s","30s","1m","5m","15m","30m","1h","2h","1d"])

/**
 * Build a Grafana panel embed URL.
 *
 * @param {string} dashboardUid
 * @param {number|string} panelId
 * @param {object} opts
 * @param {string} [opts.from]     – time range start, e.g. "now-1h", "now-6h", epoch ms
 * @param {string} [opts.to]       – time range end,   e.g. "now", epoch ms
 * @param {string} [opts.refresh]  – auto-refresh interval, e.g. "5s", "1m"
 */
function buildEmbedUrl(dashboardUid, panelId, opts = {}) {
  const { from = "now-1h", to = "now", refresh } = opts

  let url =
    `${GRAFANA_PUBLIC_URL}/d-solo/${dashboardUid}` +
    `?orgId=${GRAFANA_ORG_ID}` +
    `&panelId=${panelId}` +
    `&theme=dark` +
    `&from=${encodeURIComponent(from)}` +
    `&to=${encodeURIComponent(to)}`

  if (refresh && VALID_REFRESH.has(refresh)) {
    url += `&refresh=${refresh}`
  }

  return url
}

/**
 * Parse & validate time-range / refresh query params from an Express request.
 * Returns a safe `opts` object to pass to buildEmbedUrl.
 */
function parseTimeOpts(query) {
  const from    = query.from    || "now-1h"
  const to      = query.to      || "now"
  const refresh = query.refresh || null
  return { from, to, refresh }
}

// ─────────────────────────────────────────────────────────────────────────────

// GET /api/grafana/panels
//
// Query params (semua opsional):
//   from     – awal rentang waktu  (default: now-1h)
//   to       – akhir rentang waktu (default: now)
//   refresh  – interval auto-refresh, misal 5s | 10s | 30s | 1m | 5m | 15m | 30m | 1h | 2h | 1d
exports.getPanels = async (req, res) => {
  try {
    const opts       = parseTimeOpts(req.query)
    const dashboards = await grafanaService.getDashboards()
    const panels     = []

    for (const dash of dashboards) {
      const dashboard = await grafanaService.getDashboard(dash.uid)
      dashboard.panels.forEach(panel => {
        panels.push({
          title         : panel.title,
          panelId       : panel.id,
          dashboardUid  : dash.uid,
          dashboardTitle: dash.title,
          type          : panel.type,
          embedUrl      : buildEmbedUrl(dash.uid, panel.id, opts),
          timeRange     : { from: opts.from, to: opts.to },
          refresh       : opts.refresh,
        })
      })
    }

    res.json(panels)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "failed fetching panels" })
  }
}

// GET /api/grafana/panels/:dashboardUid/:panelId
//
// Query params (semua opsional):
//   from     – awal rentang waktu  (default: now-1h)
//   to       – akhir rentang waktu (default: now)
//   refresh  – interval auto-refresh, misal 5s | 1m | 5m …
exports.getPanel = async (req, res) => {
  const { dashboardUid, panelId } = req.params
  try {
    const opts      = parseTimeOpts(req.query)
    const dashboard = await grafanaService.getDashboard(dashboardUid)
    const panel     = dashboard.panels.find(p => String(p.id) === String(panelId))

    if (!panel) {
      return res.status(404).json({ error: `Panel ${panelId} not found in dashboard ${dashboardUid}` })
    }

    res.json({
      title        : panel.title,
      panelId      : panel.id,
      dashboardUid : dashboardUid,
      type         : panel.type,
      embedUrl     : buildEmbedUrl(dashboardUid, panel.id, opts),
      timeRange    : { from: opts.from, to: opts.to },
      refresh      : opts.refresh,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "failed fetching panel" })
  }
}
