exports.panelProxy = (req,res)=>{

 const {uid,panelId} = req.params

 const from = req.query.from || "now-6h"
 const to = req.query.to || "now"

 const url = `${process.env.GRAFANA_URL}/d-solo/${uid}/panel?panelId=${panelId}&from=${from}&to=${to}&theme=dark`

 res.redirect(url)

}