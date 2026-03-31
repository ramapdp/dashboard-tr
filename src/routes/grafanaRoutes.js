const express = require("express")
const router = express.Router()

const grafanaController = require("../controllers/grafanaController")

router.get("/panels", grafanaController.getPanels)
router.get("/panels/:dashboardUid/:panelId", grafanaController.getPanel)

module.exports = router