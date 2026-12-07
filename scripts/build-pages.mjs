import { readFile, mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.env.VITE_ATLAS_STATIC = "true";

const { build } = await import("vite");
await build({ base: "/projeto-atlas/" });

const catalog = JSON.parse(
  await readFile(path.join(projectRoot, "data/atlas/catalog.json"), "utf8"),
);
const research = JSON.parse(
  await readFile(path.join(projectRoot, "data/atlas/research.json"), "utf8"),
);
const pdfRows = JSON.parse(
  await readFile(path.join(projectRoot, "data/atlas/pdf-confrontos.json"), "utf8"),
);
const pairValues = Object.values(research.pairs ?? {});
const counts = {
  analysis: pairValues.filter((pair) => pair.status === "analysis").length,
  research: pairValues.filter((pair) => pair.status === "research").length,
  individualWinners: pairValues.filter((pair) => pair.status === "analysis" && pair.winnerId).length,
  specialOutcomes: pairValues.filter((pair) => pair.status === "analysis" && !pair.winnerId).length,
};
const categoryCounts = pdfRows.reduce((result, row) => {
  result[row.category] = (result[row.category] ?? 0) + 1;
  return result;
}, {});
const expectedCategories = { Marvel: 78, DC: 276, Anime: 21, SCP: 10, Outros: 10 };
if (
  catalog.length !== 54 ||
  pairValues.length !== 1431 ||
  pdfRows.length !== 395 ||
  counts.analysis !== 395 ||
  counts.research !== 1036 ||
  counts.individualWinners !== 391 ||
  counts.specialOutcomes !== 4 ||
  JSON.stringify(categoryCounts) !== JSON.stringify(expectedCategories)
) {
  throw new Error(`O snapshot do Atlas tem contagens inválidas: ${JSON.stringify({ characters: catalog.length, pairs: pairValues.length, pdfRows: pdfRows.length, ...counts, categoryCounts })}`);
}

const publicDirectory = path.join(projectRoot, "dist/public");
const outputDirectory = path.join(publicDirectory, "atlas-static");
await mkdir(outputDirectory, { recursive: true });
const { pairs, ...metadata } = research;
await Promise.all([
  writeFile(path.join(outputDirectory, "catalog.json"), JSON.stringify(catalog)),
  writeFile(path.join(outputDirectory, "research-meta.json"), JSON.stringify(metadata)),
  writeFile(path.join(outputDirectory, "research-pairs.json"), JSON.stringify(pairs)),
  writeFile(path.join(publicDirectory, ".nojekyll"), ""),
]);
const image = await stat(path.join(outputDirectory, "fulcrum.jpeg"));
if (!image.isFile() || image.size === 0) {
  throw new Error("A imagem estática de The Fulcrum não foi incluída no artefato.");
}
console.log(`GitHub Pages pronto: ${catalog.length} fichas, ${counts.analysis} pares em análise, ${counts.research} em pesquisa, ${counts.individualWinners} vencedores individuais e imagem do Fulcrum.`);
