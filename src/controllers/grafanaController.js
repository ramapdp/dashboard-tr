const grafanaService = require("../services/grafanaServices")

// Browser-accessible Grafana URL (not internal Docker hostname)
const GRAFANA_PUBLIC_URL = process.env.GRAFANA_PUBLIC_URL || "http://localhost:3000"
const GRAFANA_ORG_ID    = process.env.GRAFANA_ORG_ID || "1"

function buildEmbedUrl(dashboardUid, panelId) {
  return `${GRAFANA_PUBLIC_URL}/d-solo/${dashboardUid}?orgId=${GRAFANA_ORG_ID}&panelId=${panelId}&theme=dark`
}

// GET /api/grafana/panels  →  list all panels across all dashboards
exports.getPanels = async (req, res) => {
  try {
    const dashboards = await grafanaService.getDashboards()
    const panels = []

    for (const dash of dashboards) {
      const dashboard = await grafanaService.getDashboard(dash.uid)
      dashboard.panels.forEach(panel => {
        panels.push({
          title:        panel.title,
          panelId:      panel.id,
          dashboardUid: dash.uid,
          dashboardTitle: dash.title,
          type:         panel.type,
          embedUrl:     buildEmbedUrl(dash.uid, panel.id)
        })
      })
    }

    res.json(panels)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "failed fetching panels" })
  }
}

// GET /api/grafana/panels/:dashboardUid/:panelId  →  single panel with embed URL
exports.getPanel = async (req, res) => {
  const { dashboardUid, panelId } = req.params
  try {
    const dashboard = await grafanaService.getDashboard(dashboardUid)
    const panel = dashboard.panels.find(p => String(p.id) === String(panelId))

    if (!panel) {
      return res.status(404).json({ error: `Panel ${panelId} not found in dashboard ${dashboardUid}` })
    }

    res.json({
      title:        panel.title,
      panelId:      panel.id,
      dashboardUid: dashboardUid,
      type:         panel.type,
      embedUrl:     buildEmbedUrl(dashboardUid, panel.id)
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "failed fetching panel" })
  }
}
