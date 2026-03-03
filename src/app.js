const express = require("express");
const { createShortCode, getLongUrl } = require("./store");
const logger = require("./logger");

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    logger.info("HTTP request", {
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
      ip: req.ip,
      userAgent: req.get("user-agent"),
    });
  });

  next();
});

app.get("/", (_req, res) => {
  res.json({
    message: "URL Shortener API",
    endpoints: {
      shorten: "POST /api/shorten",
      redirect: "GET /:code",
    },
  });
});

app.post("/api/shorten", (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Request body must include a valid 'url' string." });
  }

  let normalizedUrl;
  try {
    const trimmedUrl = url.trim();
    const urlWithScheme = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmedUrl)
      ? trimmedUrl
      : `https://${trimmedUrl}`;
    const parsedUrl = new URL(urlWithScheme);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Unsupported URL protocol");
    }

    normalizedUrl = parsedUrl.toString();
  } catch (_err) {
    logger.warn("Invalid URL provided", { url });
    return res.status(400).json({ error: "Invalid URL format." });
  }

  const code = createShortCode(normalizedUrl);
  const shortUrl = `${req.protocol}://${req.get("host")}/${code}`;

  return res.status(201).json({
    code,
    shortUrl,
    longUrl: normalizedUrl,
  });
});

app.get("/:code", (req, res) => {
  const { code } = req.params;
  const longUrl = getLongUrl(code);

  if (!longUrl) {
    return res.status(404).json({ error: "Short URL not found." });
  }

  return res.redirect(302, longUrl);
});

module.exports = app;
