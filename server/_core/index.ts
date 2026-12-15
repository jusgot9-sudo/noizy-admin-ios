import "dotenv/config";
import express from "express";
import { sql } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { ensureSeed, getAllProducts } from "../store";
import { getPublicOrigin } from "../publicOrigin";
import { getDb } from "../db";
import { ipBanMiddleware } from "../bans";
import { absoluteUrl, breadcrumbJsonLd, buildSitemap, homeJsonLd, jsonLdScript, productJsonLd } from "../seo";
import { logEmailConfig } from "../customerSecurity";
import { resolveHomeSeo, resolveProductSeo } from "../../shared/seo";
import { applySeoHead } from "../seoHead";
import { getSettings } from "../store";

const PUBLIC_ORIGIN = getPublicOrigin();

function escapeMarkup(value: string) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] || character);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  // Trust only the explicitly configured number of reverse-proxy hops. This
  // keeps IP-based abuse limits useful behind Cloudflare without trusting
  // arbitrary client-supplied X-Forwarded-For values by default.
  const trustedProxyHops = Number(process.env.TRUST_PROXY_HOPS || "0");
  if (Number.isInteger(trustedProxyHops) && trustedProxyHops >= 0 && trustedProxyHops <= 5) {
    app.set("trust proxy", trustedProxyHops);
  }
  app.use((req, res, next) => {
    if (/^\/(api|account|admin2010)(\/|$)/.test(req.path)) res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), geolocation=(), payment=()");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000");
    }
    next();
  });
  app.use(ipBanMiddleware);
  // 36 MiB accommodates Base64-encoded 24 MiB review videos and support files.
  app.use(express.json({ limit: "36mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));
  // Liveness must not depend on the database; readiness reports dependency health.
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/ready", async (_req, res) => {
    try {
      const database = await getDb();
      if (!database) return res.status(503).json({ status: "not_ready", database: "unavailable" });
      await database.execute(sql`select 1`);
      return res.json({ status: "ready", database: "ok" });
    } catch {
      return res.status(503).json({ status: "not_ready", database: "unavailable" });
    }
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.get("/robots.txt", (_req, res) => {
    getSettings()
      .then(settings => {
        if (settings.seo?.noindexSite) {
          return res.type("text/plain").send("User-agent: *\nDisallow: /\n");
        }
        res.type("text/plain").send(`User-agent: *\nAllow: /\nAllow: /manus-storage/public/\nAllow: /favicon.ico\nAllow: /site.webmanifest\nDisallow: /api/\nSitemap: ${PUBLIC_ORIGIN}/sitemap.xml\n`);
      })
      .catch(() => res.type("text/plain").send("User-agent: *\nDisallow: /api/\n"));
  });
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const [all, settings] = await Promise.all([getAllProducts(), getSettings()]);
      if (settings.seo?.noindexSite) return res.set("Cache-Control", "public, max-age=300").type("application/xml").send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
      const products = all.filter(product => !product.hidden && !resolveProductSeo(product, settings.seo).noindex);
      res.set("Cache-Control", "public, max-age=900").type("application/xml").send(buildSitemap(products, PUBLIC_ORIGIN));
    } catch (error) {
      console.error("Could not build sitemap:", error);
      res.status(503).type("text/plain").send("Sitemap temporarily unavailable");
    }
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    app.get("/product/:slug", async (req, res, next) => {
      try {
        const product = (await getAllProducts()).find(item => !item.hidden && item.slug === req.params.slug);
        const shellPath = path.resolve(import.meta.dirname, "public", "index.html");
        if (!product) {
          const html = await readFile(shellPath, "utf8");
          return res.status(404).type("html").send(html.replace("</head>", '<meta name="robots" content="noindex" /></head>'));
        }
        const [settings, shell] = await Promise.all([getSettings(), readFile(shellPath, "utf8")]);
        const seo = resolveProductSeo(product, settings.seo);
        let html = applySeoHead(
          shell,
          { title: seo.title, description: seo.description, canonicalPath: `/product/${encodeURIComponent(product.slug)}`, image: seo.image, ogType: "product", noindex: seo.noindex },
          settings.seo,
          PUBLIC_ORIGIN,
        );
        const prices = product.packages.map(item => item.price).filter(price => Number.isFinite(price) && price > 0);
        const priceLine = prices.length ? `<p>From LKR ${Math.min(...prices)}</p>` : "";
        const crawlerContent = `<div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap"><article><h1>${escapeMarkup(product.name)}</h1><p>${escapeMarkup(product.description)}</p><p>${escapeMarkup(product.compatibility)}</p>${priceLine}<p><a href="${PUBLIC_ORIGIN}/">All panels</a></p></article></div>`;
        html = html.replace('<div id="root"></div>', `<div id="root">${crawlerContent}</div>`);
        html = html.replace("</head>", `${jsonLdScript(productJsonLd(product, PUBLIC_ORIGIN))}${jsonLdScript(breadcrumbJsonLd(product, PUBLIC_ORIGIN))}</head>`);
        res.set("Cache-Control", "public, max-age=60").type("html").send(html);
      } catch (error) {
        next(error);
      }
    });
    // Home page: same shell, plus structured data and crawler-visible product list (photos + names).
    app.get("/", async (_req, res, next) => {
      try {
        const [products, settings, shell] = await Promise.all([
          getAllProducts().then(all => all.filter(product => !product.hidden)),
          getSettings(),
          readFile(path.resolve(import.meta.dirname, "public", "index.html"), "utf8"),
        ]);
        const home = resolveHomeSeo(settings.seo);
        const telegramHandle = (settings.telegram || "").replace(/^(https?:\/\/)?(t\.me\/|@)?/i, "").trim();
        const telegramUrl = /^[A-Za-z0-9_]{5,32}$/.test(telegramHandle) ? `https://t.me/${telegramHandle}` : "";
        const html0 = applySeoHead(
          shell,
          { title: home.title, description: home.description, canonicalPath: "/", image: home.image || "/og-image.png", ogType: "website", noindex: home.noindex },
          settings.seo,
          PUBLIC_ORIGIN,
        );
        const list = products
          .map(p => `<li><a href="${PUBLIC_ORIGIN}/product/${encodeURIComponent(p.slug)}"><img src="${escapeMarkup(absoluteUrl(PUBLIC_ORIGIN, p.imageUrl))}" alt="${escapeMarkup(p.name)}" width="320" height="240" loading="lazy" />${escapeMarkup(p.name)}</a>${escapeMarkup(p.description)}</li>`)
          .join("");
        const html = html0
          .replace("</head>", `${jsonLdScript(homeJsonLd(products, PUBLIC_ORIGIN, settings.storeName || "NOIZY CHEAT", "/assets/noizy-logo.jpg", telegramUrl ? [telegramUrl] : []))}</head>`)
          .replace('<div id="root"></div>', `<div id="root"><div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap"><h1>${escapeMarkup(home.title)}</h1><p>${escapeMarkup(home.description)}</p><ul>${list}</ul></div></div>`);
        res.set("Cache-Control", "public, max-age=60").type("html").send(html);
      } catch (error) {
        next(error);
      }
    });
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on port ${port}`);
    logEmailConfig();
    ensureSeed()
      .then(() => console.log("[Seed] Store data ready"))
      .catch(error => console.error("[Seed] Failed:", error));
  });
}

startServer().catch(error => { console.error(error); process.exit(1); });
