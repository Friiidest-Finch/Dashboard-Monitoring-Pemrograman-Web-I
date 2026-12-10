module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    status: "ok",
    application: "Sentinel Monitor",
    mode: "demo",
    message: "Backend Node.js aktif. Metrik dashboard menggunakan data simulasi.",
    timestamp: new Date().toISOString()
  });
};