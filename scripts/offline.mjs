// Package the Vite build as three portable documents for offline demos.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const read = (name) => readFileSync(name, "utf8");
const data = (name, type) =>
  "data:" + type + ";base64," + readFileSync(name).toString("base64");
const assets = readdirSync("dist/assets");
function bundle(ext) {
  const files = assets.filter((f) => f.endsWith(ext));
  if (files.length !== 1)
    throw Error("Expected a single Vite bundle for " + ext);
  return read("dist/assets/" + files[0]);
}
const font = data("dist/fonts/dm-sans-latin.woff2", "font/woff2");
const icon = data("dist/mark.svg", "image/svg+xml");
const ofl = read("dist/fonts/OFL.txt");
const notice = (text) =>
  '<script type="text/plain" class="license">' +
  text.replaceAll("</", "<\\/") +
  "</script>";
function embedFont(source) {
  const url = "../fonts/dm-sans-latin.woff2";
  if (!source.includes(url)) throw Error("Expected bundled font reference");
  return source.replaceAll(url, font);
}

mkdirSync("offline", { recursive: true });
const apps = {};
let js = bundle(".js").replaceAll("./mark.svg", icon);
for (const [slug, filename] of [
  ["launchlist", "Launchlist"],
  ["palette-lab", "Palette-Lab"],
]) {
  const route = "./" + slug + "/index.html";
  const html = embedFont(read("dist/" + route)).replace(
    "</body>",
    () => notice(ofl) + "</body>",
  );
  writeFileSync("offline/" + filename + ".html", html);
  if (!js.includes(route)) throw Error("Missing demo URL " + route);
  const query = "?demo=" + slug;
  apps[query] = html;
  js = js.replaceAll(route, query);
}
const json = JSON.stringify(apps).replaceAll("<", "\\u003c");
const entry =
  "const demo=(" +
  json +
  ")[location.search];if(demo){document.open();document.write(demo);document.close()}else{\n" +
  js +
  "\n}";
if (/<\/script/i.test(entry))
  throw Error("Unexpected inline script terminator");
const notices = ["react", "react-dom", "scheduler", "lucide-react", "zod"].map(
  (pkg) => pkg + "\n" + read("node_modules/" + pkg + "/LICENSE"),
);
const html = read("dist/index.html")
  .replaceAll("./mark.svg", icon)
  .replace(/<script type="module".*?<\/script>/, "")
  .replace(
    /<link rel="stylesheet".*?>/,
    () => "<style>" + embedFont(bundle(".css")) + "</style>",
  )
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      entry +
      "</script>" +
      notice([ofl, ...notices].join("\n\n")) +
      "</body>",
  );
writeFileSync("offline/Software-Factory.html", html);
