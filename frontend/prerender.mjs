import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import App from "./node_modules/.portfolio-ssr/main.js";

const file = "dist/index.html";
const template = await readFile(file, "utf8");
const placeholder = '<div id="root"></div>';
const html = renderToString(createElement(App));
if (!template.includes(placeholder) || !html.includes('id="contact"')) {
  throw new Error("Portfolio prerender failed");
}
await writeFile(file, template.replace(placeholder, () => '<div id="root">' + html + '</div>'));