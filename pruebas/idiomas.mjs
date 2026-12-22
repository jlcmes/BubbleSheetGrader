// Comprueba que el inglés y el valenciano están al día con el español:  node pruebas/idiomas.mjs
//  - cada texto T`...` de docs/app.js tiene traducción en docs/textos.js y no sobra ninguna;
//  - cada elemento data-t de docs/index.html también;
//  - los dos idiomas traducen los mismos mensajes, con los mismos huecos {}.
import { readFileSync } from "node:fs";
const leer = (f) => readFileSync(new URL("../docs/" + f, import.meta.url), "utf-8");
const TEXTOS = Function(leer("textos.js") + ";return TEXTOS")();

/** Claves de las plantillas T`...` (también las anidadas dentro de ${ }). */
function claves(src) {
  const out = [];
  const plantilla = (i) => { // i: justo después de la comilla invertida. Devuelve [clave, fin]
    let crudo = "";
    for (;;) {
      if (i >= src.length) throw new Error("plantilla sin cerrar");
      if (src[i] === "\\") { crudo += src.slice(i, i + 2); i += 2; }
      else if (src[i] === "`") return [Function("return `" + crudo + "`")(), i + 1];
      else if (src[i] === "$" && src[i + 1] === "{") { crudo += "{}"; i = codigo(i + 2, true); }
      else crudo += src[i++];
    }
  };
  const codigo = (i, dentro) => {
    let llaves = 0;
    while (i < src.length) {
      const c = src[i];
      if (dentro && c === "}" && llaves-- === 0) return i + 1;
      if (c === "{") llaves++;
      if (c === "`") { const l = src[i - 1] === "T" && !/\w/.test(src[i - 2]); const [k, f] = plantilla(i + 1); if (l) out.push(k); i = f; continue; }
      if (c === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i) + 2; continue; }
      if (c === "/" && src[i + 1] === "/") { i = src.indexOf("\n", i); continue; }
      if (c === '"' || c === "'") { i++; while (i < src.length && src[i] !== c) i += src[i] === "\\" ? 2 : 1; i++; continue; }
      if (c === "/" && /[(,=:!&|>]\s*$/.test(src.slice(Math.max(0, i - 3), i))) { // expresión regular
        let clase = false; i++;
        while (i < src.length && (src[i] !== "/" || clase)) { if (src[i] === "\\") i++; else if (src[i] === "[") clase = true; else if (src[i] === "]") clase = false; i++; }
      }
      i++;
    }
    return i;
  };
  codigo(0, false);
  return out;
}

const n = (s) => s.replace(/\s+/g, " ").trim(), problemas = [];
const usados = new Set(claves(leer("app.js"))), html = n(leer("index.html").replace(/>\s+/g, "> ").replace(/\s+</g, " <"));
const marcados = (html.match(/ data-t[ >]/g) || []).length;
const compacto = (s) => n(s).replace(/> /g, ">").replace(/ </g, "<");
for (const [l, D] of Object.entries(TEXTOS)) {
  for (const k of usados) if (D.ui[k] === undefined) problemas.push(`${l}: falta ${k}`);
  for (const k of Object.keys(D.ui)) if (!usados.has(k)) problemas.push(`${l}: sobra ${k}`);
  for (const k of Object.keys(D.html)) if (!compacto(html).includes(compacto(k).replace(/=""/g, ""))) problemas.push(`${l}: index.html ya no tiene ${k}`);
  for (const g of ["ui", "msg"]) for (const [k, v] of Object.entries(D[g]))
    if (k.split("{}").length !== v.split("{}").length) problemas.push(`${l}: huecos {} distintos en ${k}`);
}
for (const g of ["msg", "html"]) if (Object.keys(TEXTOS.en[g]).join() !== Object.keys(TEXTOS.va[g]).join()) problemas.push(`${g}: el inglés y el valenciano no traducen lo mismo`);
console.log(`${usados.size} textos, ${marcados} elementos de la página` + (problemas.length ? "\n" + problemas.join("\n") : ": todo traducido"));
process.exit(problemas.length ? 1 : 0);
