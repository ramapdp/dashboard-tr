const datapointService = require("../services/datapointService")

exports.getSimulatedTags = async (req, res) => {
  try {
    const dummyTags = [
      { tag: 'load_generator_1', label: 'Generator 1 Load (Numeric)' },
      { tag: 'voltage_bus_a', label: 'Bus A Voltage (Numeric)' },
      { tag: 'current_line_1', label: 'Line 1 Current (Numeric)' },
      { tag: 'frequency_grid', label: 'Grid Frequency (Numeric)' },
      { tag: 'pump_status_main', label: 'Main Pump Status (Text)' },
      { tag: 'breaker_status_tie', label: 'Tie Breaker Status (Text)' },
      { tag: 'compressor_status', label: 'Compressor Status (Text)' }
    ];
    res.json(dummyTags);
  } catch (error) {
    console.error("Error in getSimulatedTags:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * GET /api/datapoints
 *
 * Query params (semua opsional):
 *   category   – "measurement" | "status"
 *   component  – kode komponen, misal "CB", "FREQ"
 *   gardu      – ID gardu, misal "43000001"
 *   area       – kode area, misal "GIDKG"
 *   tegangan   – level tegangan kV, misal "20" | "150" | "500"
 *   bay        – nama bay, misal "Cempaka-1"
 *   page       – nomor halaman (default 1)
 *   limit      – jumlah data per halaman (default 100, max 1000)
 */
exports.getDatapoints = async (req, res) => {
  try {
    const { category, component, gardu, area, tegangan, bay, page, limit } = req.query

    const filter = {}
    if (category)  filter.category  = category
    if (component) filter.component = component
    if (gardu)     filter.gardu     = gardu
    if (area)      filter.area      = area
    if (tegangan)  filter.tegangan  = tegangan
    if (bay)       filter.bay       = bay

    const result = datapointService.getDatapoints(filter, { page, limit })

    res.json({
      success : true,
      ...result,
    })
  } catch (err) {
    console.error("[datapointController.getDatapoints]", err)
    res.status(500).json({ success: false, error: "Gagal mengambil daftar datapoint" })
  }
}

/**
 * GET /api/datapoints/components
 *
 * Kembalikan definisi semua jenis komponen (pengukuran & status).
 */
exports.getComponentDefinitions = async (req, res) => {
  try {
    const definitions = datapointService.getComponentDefinitions()
    res.json({ success: true, data: definitions })
  } catch (err) {
    console.error("[datapointController.getComponentDefinitions]", err)
    res.status(500).json({ success: false, error: "Gagal mengambil definisi komponen" })
  }
}

/**
 * GET /api/datapoints/:gardu/:area/:tegangan/:bay/:komponen/:id
 *
 * Cari satu datapoint berdasarkan tag-nya (path params digabung menjadi tag).
 * Contoh: /api/datapoints/43000001/GIDKG/20/Cempaka-1/CB/0001
 */
exports.getDatapointByTag = async (req, res) => {
  try {
    const { gardu, area, tegangan, bay, komponen, id } = req.params
    const tag = `${gardu}/${area}/${tegangan}/${bay}/${komponen}/${id}`

    const point = datapointService.getDatapointByTag(tag)

    if (!point) {
      return res.status(404).json({
        success: false,
        error  : `Datapoint tidak ditemukan: ${tag}`,
      })
    }

    res.json({ success: true, data: point })
  } catch (err) {
    console.error("[datapointController.getDatapointByTag]", err)
    res.status(500).json({ success: false, error: "Gagal mengambil datapoint" })
  }
}
