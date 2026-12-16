// Упаковка для Sites. Для занятий достаточно открыть site/index.html.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
const files = {};
for (const path of ["index.html","ro.html","en.html","script.js","styles.css","assets/favicon.svg","assets/plc.png"]) {
  const ext = path.split(".").pop();
  const mime = {html:"text/html; charset=utf-8",css:"text/css",js:"text/javascript",svg:"image/svg+xml",png:"image/png"};
  files["/"+path] = [mime[ext], readFileSync("site/"+path, ext === "png" ? "base64" : "utf8")];
}
mkdirSync("dist/server",{recursive:true});
writeFileSync("dist/server/index.js","const ASSETS = "+JSON.stringify(files)+";\n"+readFileSync("worker.js","utf8"));
if (existsSync(".openai/hosting.json")) {
  mkdirSync("dist/.openai",{recursive:true});
  copyFileSync(".openai/hosting.json","dist/.openai/hosting.json");
}
