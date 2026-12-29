"use strict";
/* Xgo JSON Formatter v1000.0 — tests. Run: node test.js */
const fs = require("fs");
const path = require("path");
const dir = __dirname;
let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; }
  else { failed++; console.error("FAIL: " + name); }
}
function eq(name, a, b) { check(name + " (got " + JSON.stringify(a) + ")", a === b); }

/* ---- files: exactly the 9 expected (incl. icon.webp) ---- */
const expected = ["index.html","README.md","LICENSE","CODEOWNERS","CONTRIBUTING.md","BRANCH-PROTECTION.md","CODE_OF_CONDUCT.md","test.js","icon.webp"];
const actual = fs.readdirSync(dir).sort();
eq("exactly 9 files", actual.length, 9);
expected.forEach(f => check("has " + f, actual.includes(f)));

const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
const license = fs.readFileSync(path.join(dir, "LICENSE"), "utf8");
const contrib = fs.readFileSync(path.join(dir, "CONTRIBUTING.md"), "utf8");

/* ---- licence / governance ---- */
check("LICENSE All Rights Reserved", /All Rights Reserved/.test(license));
check("LICENSE Joel Garland/Xgo", /Joel Garland \/ Xgo/.test(license));
check("CONTRIBUTING ask-first", /ask first/i.test(contrib));
check("CONTRIBUTING PR-only", /pull request only/i.test(contrib));
check("CONTRIBUTING moelzy merges", /moelzy merges/i.test(contrib));
check("README A$20/month", readme.includes("A$20/month"));
check("README local/offline", /local/i.test(readme) && /offline/i.test(readme));

/* ---- page structure ---- */
["<!DOCTYPE html>", 'name="viewport"', "Xgo JSON Formatter", "v1000.0", "A$20/month"].forEach(s =>
  check("html contains " + s, html.includes(s)));
check("left rail", html.includes('class="rail"'));
check("rail scrolls", /\.rail\{[^}]*overflow-y:auto/.test(html));
check("rail fixed left", /\.rail\{[^}]*position:fixed;left:0/.test(html));
check("dark terminal bg", html.includes("--bg:#070b09"));
check("monospace", /ui-monospace/.test(html));
check("phone-first main offset", html.includes("margin-left:58px"));
check("sensitive-data warning", /Sensitive data/.test(html) && /API keys/.test(html));
check("never leaves device", /never leaves your device/i.test(html));
check("honest limits section", /honest limits/i.test(html));
check("no external scripts", !/<script[^>]+src=/i.test(html));
check("no external stylesheets", !/<link[^>]+stylesheet/i.test(html));
check("subscription-only Stripe+PayPal buttons present", html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'));
check("no http references (Stripe/PayPal subscription allowlisted)", !/https?:\/\//.test(html.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g,'')));
check("no fetch/XHR", !/fetch\(|XMLHttpRequest|WebSocket/.test(html));
check("no eval in page", !/\beval\(/.test(html));

/* every button exists and is wired */
const buttons = ["btnFormat","btnMinify","btnValidate","btnTree","btnSample","btnClear",
  "btnCopy","btnUseOutput","btnDownload","btnClearOutput","btnExpand","btnCollapse",
  "railSample","railClear","railTop"];
buttons.forEach(id => {
  check("button #" + id, html.includes('id="' + id + '"'));
  check("wired #" + id, html.includes('getElementById("' + id + '").addEventListener("click"'));
});
["jsonInput","jsonOutput","status","treeView","indent","statKeys","statDepth","statSize","statNodes"].forEach(id =>
  check("element #" + id, html.includes('id="' + id + '"')));
["#input","#output","#tree","#stats","#help"].forEach(h =>
  check("rail link " + h, html.includes('href="' + h + '"')));
check("indent options", html.includes('value="2"') && html.includes('value="4"') && html.includes('value="tab"'));
check("aria-live status", html.includes('aria-live="polite"'));
check("tree toggle code", html.includes('class="toggle"') && html.includes("aria-expanded"));
check("clipboard with fallback", html.includes("navigator.clipboard") && html.includes("execCommand"));
check("download blob", html.includes("createObjectURL") && html.includes("xgo-formatted.json"));

/* ---- real logic, extracted from index.html ---- */
const start = html.indexOf("var SAMPLE");
const end = html.indexOf("var input =");
check("logic block found", start >= 0 && end > start);
const logic = html.slice(start, end);
const api = new Function(logic + "\nreturn {SAMPLE,indentValue,byteSize,errorLocation,scanForError,parseInput,computeStats,typeOf};")();

eq("indent 2", api.indentValue("2"), 2);
eq("indent 4", api.indentValue("4"), 4);
eq("indent tab", api.indentValue("tab"), "\t");
eq("byteSize ascii", api.byteSize("abc"), 3);
eq("byteSize utf8", api.byteSize("é"), 2);
eq("typeOf null", api.typeOf(null), "null");
eq("typeOf array", api.typeOf([]), "array");
eq("typeOf object", api.typeOf({}), "object");
eq("typeOf string", api.typeOf("x"), "string");
eq("typeOf number", api.typeOf(1), "number");
eq("typeOf boolean", api.typeOf(true), "boolean");

/* parseInput: valid */
const valid = ['{}','[]','{"a":1}','[1,2,3]','"hi"','42','true','null','{"a":{"b":[1,{"c":null}]}}','  {"a":1}  '];
valid.forEach((t, i) => check("valid #" + i + " " + t, api.parseInput(t).ok === true));
eq("parsed value", api.parseInput('{"a":1}').value.a, 1);

/* parseInput: invalid + empty */
const invalid = ['{','[1,]',"{'a':1}",'{"a":}','{"a":1,}','undefined','{"a":01}','[1 2]','{"a" 1}','tru'];
invalid.forEach((t, i) => {
  const r = api.parseInput(t);
  check("invalid #" + i + " " + t, r.ok === false && /Invalid JSON/.test(r.message));
});
check("empty rejected", api.parseInput("").ok === false);
check("blank rejected", api.parseInput("   \n ").ok === false);
check("empty message helpful", /paste some JSON/i.test(api.parseInput("").message));

/* error location */
const loc1 = api.parseInput('{\n  "a": 1,\n  "b": }\n}');
check("error has line", loc1.location && loc1.location.line >= 3);
check("error has column", loc1.location && loc1.location.column >= 1);
check("error message shows line/column", /line \d+, column \d+/.test(loc1.message));
const loc2 = api.errorLocation('{"a":1}', new Error("Unexpected token at position 4"));
eq("errorLocation line", loc2.line, 1);
eq("errorLocation column", loc2.column, 5);
eq("scan unclosed string", api.scanForError('{"a":"x'), 7);
check("scan mismatched bracket", api.scanForError('{"a":1]') >= 0);
eq("scan balanced", api.scanForError('{"a":[1,2]}'), -1);
eq("scan ignores brackets in strings", api.scanForError('{"a":"}]"}'), -1);

/* format / minify round-trips (same calls the page makes) */
const obj = { b: [1, 2, { c: "x" }], a: null, n: 3.5 };
const pretty2 = JSON.stringify(obj, null, api.indentValue("2"));
check("format 2-space newline", pretty2.includes('\n  "b"'));
check("format 4-space", JSON.stringify(obj, null, api.indentValue("4")).includes('\n    "b"'));
check("format tab", JSON.stringify(obj, null, api.indentValue("tab")).includes('\n\t"b"'));
const min = JSON.stringify(JSON.parse(pretty2));
check("minify no newlines", !min.includes("\n"));
check("minify smaller", api.byteSize(min) < api.byteSize(pretty2));
eq("round-trip equal", JSON.stringify(JSON.parse(min)), JSON.stringify(obj));

/* stats */
let s = api.computeStats({ a: 1, b: { c: 2 } }, '{"a":1,"b":{"c":2}}');
eq("stats keys", s.keys, 3);
eq("stats depth", s.depth, 3);
eq("stats nodes", s.nodes, 4);
eq("stats size", s.size, 19);
s = api.computeStats([1, [2, [3]]], "[1,[2,[3]]]");
eq("stats array keys", s.keys, 0);
eq("stats array depth", s.depth, 4);
eq("stats array nodes", s.nodes, 6);
s = api.computeStats(42, "42");
eq("stats scalar depth", s.depth, 1);
eq("stats scalar nodes", s.nodes, 1);
s = api.computeStats({}, "{}");
eq("stats empty keys", s.keys, 0);

/* sample */
check("sample is object", typeof api.SAMPLE === "object" && api.SAMPLE !== null);
eq("sample price", api.SAMPLE.priceUSD, 19);
check("sample round-trips", api.parseInput(JSON.stringify(api.SAMPLE)).ok);
check("sample has nested depth", api.computeStats(api.SAMPLE, JSON.stringify(api.SAMPLE)).depth >= 4);

/* Xgo style + picture guide */
;(()=>{const _h=require("fs").readFileSync(__dirname+"/index.html","utf8");const _ok=(c,m)=>{if(!c){console.error("FAIL style: "+m);process.exitCode=1;throw new Error(m);}};
_ok(_h.includes("xgo-watermark"),"watermark");_ok(_h.includes("data:image/webp;base64,"),"embedded icon");_ok(_h.includes('rel="icon"'),"favicon");_ok(_h.includes("AI-generated illustration"),"AI-generated label");_ok(_h.includes("xgo-diagram"),"diagram");_ok(_h.includes("How it works — picture guide"),"picture guide");_ok(_h.includes("Paste JSON")&&_h.includes("Format it")&&_h.includes("Fix errors")&&_h.includes("Copy result"),"diagram steps");_ok(_h.includes("font-size:15.5px"),"smaller clearer font");_ok(require("fs").existsSync(__dirname+"/icon.webp"),"icon.webp file");})();
console.log(passed + "/" + (passed + failed) + " checks passed");
if (failed > 0) { console.error(failed + " FAILED"); process.exit(1); }
if (passed < 80) { console.error("Need 80+ checks, have " + passed); process.exit(1); }
console.log("All good — Xgo JSON Formatter v1000.0");
