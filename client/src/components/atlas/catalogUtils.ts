import type { AtlasCharacter } from "./types";

export function sortCatalogCharacters(
  characters: readonly AtlasCharacter[],
): AtlasCharacter[] {
  return [...characters].sort((first, second) => {
    const byBaseName = first.name.localeCompare(second.name, "pt-BR", {
      numeric: true,
      sensitivity: "base",
    });
    return byBaseName || first.name.localeCompare(second.name, "pt-BR", { numeric: true });
  });
}

export function catalogNamesToText(characters: readonly AtlasCharacter[]): string {
  return sortCatalogCharacters(characters)
    .map((character) => character.name)
    .join("\n");
}
