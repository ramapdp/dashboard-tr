const axios = require("axios")

const grafana = axios.create({
  baseURL: process.env.GRAFANA_URL,
  headers: {
    Authorization: `Bearer ${process.env.GRAFANA_TOKEN}`,
    "X-Grafana-Org-Id": process.env.GRAFANA_ORG_ID
  }
})

async function getDashboards() {
  const res = await grafana.get("/api/search?type=dash-db")
  return res.data
}

async function getDashboard(uid) {
  const res = await grafana.get(`/api/dashboards/uid/${uid}`)
  return res.data.dashboard
}

module.exports = {
  getDashboards,
  getDashboard
}