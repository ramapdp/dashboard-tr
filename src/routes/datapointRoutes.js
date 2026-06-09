const express = require("express")
const router  = express.Router()

const datapointController = require("../controllers/datapointController")

// GET /api/datapoints/simulated-tags  →  list dummy tags for simulation widgets
router.get("/simulated-tags", datapointController.getSimulatedTags)

// GET /api/datapoints/components  →  definisi semua jenis komponen
// (harus didefinisikan SEBELUM route dengan :komponen agar tidak bertabrakan)
router.get("/components", datapointController.getComponentDefinitions)

// GET /api/datapoints  →  list datapoint (dengan filter & pagination)
router.get("/", datapointController.getDatapoints)

// GET /api/datapoints/:gardu/:area/:tegangan/:bay/:komponen/:id  →  satu datapoint
// Contoh: /api/datapoints/43000001/GIDKG/20/Cempaka-1/CB/0001
router.get(
  "/:gardu/:area/:tegangan/:bay/:komponen/:id",
  datapointController.getDatapointByTag
)

module.exports = router
