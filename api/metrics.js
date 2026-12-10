module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const now = Date.now();
  const points = Array.from({ length: 12 }, (_, i) => ({
    time: new Date(now - (11 - i) * 5 * 60 * 1000).toISOString(),
    cpu: Math.round(24 + Math.sin(i * 0.8) * 10 + Math.random() * 8),
    memory: Math.round(52 + Math.cos(i * 0.5) * 6 + Math.random() * 4),
    traffic: Math.round(35 + Math.sin(i * 0.7 + 1) * 12 + Math.random() * 10)
  }));
  res.status(200).json({
    mode: "demo",
    generatedAt: new Date().toISOString(),
    summary: { uptime: 99.98, online: 12, warning: 2, critical: 1 },
    points
  });
};