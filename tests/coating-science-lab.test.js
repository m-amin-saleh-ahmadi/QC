const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("coating-science-lab.html", "utf8");
const start = html.indexOf("<script>");
const end = html.indexOf("</script>", start + 8);
if (start < 0 || end < 0) throw new Error("Coating science calculator script is missing");
const source = html.slice(start + 8, end);
const values = {
  area: 1250, dft: 400, vs: 65, waste: 30,
  pack: 20, temp: 25, rh: 70, steel: 22
};
let calculate;
const result = { innerHTML: "", textContent: "" };
const elements = { result, run: { addEventListener(_event, fn) { calculate = fn; } } };
for (const [id, value] of Object.entries(values)) elements[id] = { value: String(value) };
const context = {
  document: { getElementById(id) { return elements[id] || (elements[id] = { value: "", innerHTML: "", textContent: "" }); } },
  Number, Math
};
vm.runInNewContext(source, context, { timeout: 1000 });
if (typeof calculate !== "function") throw new Error("Coating calculator click handler was not registered");
calculate();
for (const expected of ["1000.0 L estimated purchase", "50 × 20 L", "615 µm", "2.9 °C"]) {
  if (!result.innerHTML.includes(expected)) throw new Error("Coating calculator benchmark mismatch; expected " + expected + " in " + result.innerHTML);
}
console.log("Coating science calculator passed: 1,250 m² / 400 µm / 65% VS / 30% waste = 1,000 L, 50 packs, WFT 615 µm and dew-point margin 2.9 °C.");
