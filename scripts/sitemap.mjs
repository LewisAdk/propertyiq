import { writeFileSync } from "node:fs";
const raw = process.env.SITE_URL;
if (raw) {
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol))
    throw new Error("SITE_URL must use https or http.");
  const loc = url.origin + "/";
  writeFileSync(
    "dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${loc.replace(/&/g, "&amp;")}</loc></url></urlset>`,
  );
} else
  console.log(
    "SITE_URL is unset: sitemap omitted until a real deployment domain is known.",
  );
import sharp from "sharp";
import { readFileSync } from "node:fs";

const icon = readFileSync("public/favicon.svg", "utf8");
const building = readFileSync("src/ui/cover0.svg", "utf8").replace(/<style>.*?<\/style>/s, "");
const raster = (svg, width) => sharp(Buffer.from(svg), { density: 288 }).resize(width).png().toBuffer();
const badge = await raster(icon, 128);
await sharp({ create: { width: 180, height: 180, channels: 3, background: "#fbfbf8" } })
  .composite([{ input: badge }]).png().toFile("dist/apple-touch-icon.png");
await Promise.all([32, 512].map(async size => {
  const png = await raster(icon, size);
  writeFileSync(size === 32 ? "dist/propertyiq-favicon-v2.png" : "dist/propertyiq-icon.png", png);
}));

const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="630">
  <rect width="600" height="630" fill="#fbfbf8"/>
  <g font-family="Arial, sans-serif" fill="#171b19">
    <text x="132" y="127" font-size="50" font-weight="bold" letter-spacing="-2">PropertyIQ</text>
    <g font-size="76" font-weight="bold" letter-spacing="-4">
      <text x="60" y="310">Multifamily</text>
      <text x="60" y="394">deal analysis</text>
    </g>
    <path d="M64 486H536" stroke="#c7cac6"/>
    <text x="64" y="548" font-size="28">propertyiq.pages.dev</text>
  </g>
</svg>`);
const art = await sharp(Buffer.from(building)).resize(600, 630).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#fbfbf8" } })
  .composite([{ input: label, left: 0, top: 0 }, { input: await raster(icon, 60), left: 60, top: 79 }, { input: art, left: 600, top: 0 }])
  .png().toFile("dist/social/propertyiq-preview-v6.png");
