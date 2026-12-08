import { describe, expect, it } from "vitest";
import { catalogNamesToText, sortCatalogCharacters } from "./catalogUtils";
import type { AtlasCharacter } from "./types";

function character(id: string, name: string): AtlasCharacter {
  return {
    id,
    name,
    tier: null,
    universe: "Teste",
    image: "",
    ranked: false,
    profile: {},
  };
}

describe("utilitários do catálogo", () => {
  it("ordena nomes em português sem alterar a lista original", () => {
    const input = [
      character("yog", "Yog-Sothoth"),
      character("scp10", "SCP-10"),
      character("azathoth", "Azathoth"),
      character("scp2", "SCP-2"),
      character("fonte", "A Fonte"),
      character("morte", "A Morte"),
    ];

    expect(sortCatalogCharacters(input).map(({ name }) => name)).toEqual([
      "A Fonte",
      "A Morte",
      "Azathoth",
      "SCP-2",
      "SCP-10",
      "Yog-Sothoth",
    ]);
    expect(input[0].name).toBe("Yog-Sothoth");
  });

  it("gera a cópia com todos os nomes na mesma ordem alfabética exibida", () => {
    const input = [
      character("last", "Yog-Sothoth"),
      character("first", "A Fonte"),
      character("middle", "The Writer"),
    ];

    expect(catalogNamesToText(input)).toBe("A Fonte\nThe Writer\nYog-Sothoth");
  });
});
