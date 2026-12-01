import { describe, expect, it } from "vitest";
import { buildComparisonRows } from "./comparisonData";
import type { AtlasCharacter } from "./types";

function character(
  id: string,
  profile: Record<string, unknown>
): AtlasCharacter {
  return {
    id,
    name: id,
    tier: 1,
    universe: "Teste",
    image: "",
    ranked: false,
    profile,
  };
}

function comparisonRow(
  first: AtlasCharacter,
  second: AtlasCharacter,
  label: string
) {
  return buildComparisonRows(first, second).find(row => row.label === label);
}

function compareMentality(firstValue: unknown, secondValue: unknown) {
  return (
    comparisonRow(
      character("first", { mentalidade: { Inteligência: firstValue } }),
      character("second", { mentalidade: { Inteligência: secondValue } }),
      "Inteligência"
    )?.advantage ?? null
  );
}

function compareCombat(
  label: string,
  firstValue: unknown,
  secondValue: unknown,
  firstOtherCombat: Record<string, unknown> = {},
  secondOtherCombat: Record<string, unknown> = {}
) {
  return (
    comparisonRow(
      character("first", {
        combat: { ...firstOtherCombat, [label]: firstValue },
      }),
      character("second", {
        combat: { ...secondOtherCombat, [label]: secondValue },
      }),
      label === "Velidade" ? "Velocidade" : label
    )?.advantage ?? null
  );
}

describe("buildComparisonRows — escalas do PDF revisado", () => {
  it("compara Inteligência na ordem completa, inclusive Pseudo-onisciência no 2º patamar", () => {
    const ordered = [
      "Onisciência",
      "Pseudo-Onisciência",
      "Infinita",
      "Consciência Cósmica",
      "Divina",
      "Supergênio",
      "Gênio-Avançado",
      "Gênio intelectual",
      "Extremamente alta",
      "Altíssima",
      "Alta",
      "Nenhuma",
    ];
    for (let index = 0; index < ordered.length - 1; index += 1) {
      expect(compareMentality(ordered[index], ordered[index + 1])).toBe(
        "first"
      );
      expect(compareMentality(ordered[index + 1], ordered[index])).toBe(
        "second"
      );
    }
    expect(compareMentality("Onisciência", "Inaplicável")).toBeNull();
    expect(
      compareMentality(
        "Onisciência sobre o universo que personifica",
        "Pseudo-Onisciente"
      )
    ).toBe("first");
  });

  it("preserva a limitação da Onisciência e deixa alegações incertas/contraditórias sem vantagem", () => {
    expect(
      compareMentality(
        "Onisciência sobre o ciclo entre vida e morte",
        "Altíssima"
      )
    ).toBe("first");
    expect(
      compareMentality(
        "Onisciência possível, mas raramente demonstrada",
        "Altíssima"
      )
    ).toBeNull();
    expect(
      compareMentality(
        "Descrita como infinita, mas contraditória, pois não compreende o conceito de falha",
        "Altíssima"
      )
    ).toBeNull();
    expect(compareMentality("Desconhecida", "Alta")).toBeNull();
  });

  it("aplica os três patamares de Dimensionalidade e empata os aliases do topo", () => {
    expect(
      compareCombat(
        "Dimensionalidade",
        "Inaplicável",
        "Personifica simultaneamente infinitas Eternidades universais e multiversais"
      )
    ).toBe("first");
    expect(
      compareCombat(
        "Dimensionalidade",
        "Personifica simultaneamente infinitas Eternidades universais e multiversais",
        "4D"
      )
    ).toBe("first");
    expect(
      compareCombat(
        "Dimensionalidade",
        "Transcende a hierarquia de camadas do mundo das bruxas",
        "Não aplicável"
      )
    ).toBeNull();
  });

  it("usa a tabela completa de Status Existencial e empata Ômega com Transcendente", () => {
    expect(
      compareCombat("Status Existencial", "Ômega", "Transcendente")
    ).toBeNull();
    expect(
      compareCombat(
        "Status Existencial",
        "Transcendente (em sua forma mais elevada)",
        "Abstrato"
      )
    ).toBe("first");
    expect(compareCombat("Status Existencial", "Abstrato", "Energético")).toBe(
      "first"
    );
    expect(compareCombat("Status Existencial", "Energético", "Concreto")).toBe(
      "first"
    );
    expect(
      compareCombat(
        "Status Existencial",
        "Entidade anômala transcendente",
        "Abstrato"
      )
    ).toBe("first");
  });

  it("ordena Ataque conforme Ômega = Transcendente > Irrestrito > Infinito > Multiversal", () => {
    expect(compareCombat("Ataque", "Ômega", "Transcendente")).toBeNull();
    expect(compareCombat("Ataque", "Transcendente", "Irrestrito")).toBe(
      "first"
    );
    expect(compareCombat("Ataque", "Irrestrito", "Infinito")).toBe("first");
    expect(
      compareCombat(
        "Ataque",
        "Infinito (escala com sua defesa)",
        "Multiversal em sua manifestação máxima"
      )
    ).toBe("first");
    expect(compareCombat("Ataque", "Não aplicável", "Multiversal")).toBe(
      "first"
    );
    expect(compareCombat("Ataque", "Ilimitado", "Multiversal")).toBeNull();
  });

  it("ordena Defesa nas cinco classes e mantém Ômega/Transcendente empatados", () => {
    expect(compareCombat("Defesa", "Ômega", "Transcendente")).toBeNull();
    expect(compareCombat("Defesa", "Irrestrito", "Infinito")).toBe("first");
    expect(
      compareCombat(
        "Defesa",
        "Infinita (resistiu a um ataque)",
        "Multiversal com magia e proteção"
      )
    ).toBe("first");
    expect(
      compareCombat("Defesa", "Multiversal com magia e proteção", "Multiversal")
    ).toBe("first");
    expect(compareCombat("Defesa", "Ilimitada", "Irrestrito")).toBeNull();
  });

  it("faz Defesa ‘Equivalente ao ataque’ herdar a posição ordinal do Ataque do próprio personagem", () => {
    const inheritedAtFourth = comparisonRow(
      character("inherited", {
        combat: {
          Ataque: "Multiversal",
          Defesa: "Transcendente, equivalente ao ataque",
        },
      }),
      character("protected-multiversal", {
        combat: {
          Ataque: "Multiversal",
          Defesa: "Multiversal com magia e proteção",
        },
      }),
      "Defesa"
    );
    const inheritedWithoutRank = comparisonRow(
      character("unknown-attack", {
        combat: { Ataque: "Desconhecido", Defesa: "Equivalente ao ataque" },
      }),
      character("transcendent-defense", {
        combat: { Ataque: "Transcendente", Defesa: "Transcendente" },
      }),
      "Defesa"
    );
    const inheritedInfinite = comparisonRow(
      character("infinite-attack", {
        combat: { Ataque: "Infinito", Defesa: "Equivalente ao ataque" },
      }),
      character("protected-multiversal", {
        combat: {
          Ataque: "Multiversal",
          Defesa: "Multiversal com magia e proteção",
        },
      }),
      "Defesa"
    );

    // A 4ª posição herdada pelo Ataque Multiversal empata com a 4ª posição da tabela de Defesa.
    expect(inheritedAtFourth).toMatchObject({ advantage: null });
    expect(inheritedWithoutRank).toMatchObject({ advantage: null });
    expect(inheritedInfinite).toMatchObject({ advantage: "first" });
  });

  it("empata Onipresença no topo de Velocidade com os rótulos supremos", () => {
    expect(
      compareCombat("Velocidade", "Não aplicável", "Onipresença")
    ).toBeNull();
    expect(
      compareCombat("Velocidade", "Onipresença", "Irrelevante")
    ).toBeNull();
    expect(compareCombat("Velocidade", "Transcendente", "Ômega")).toBeNull();
    expect(
      compareCombat("Velocidade", "Irrelevante, em pleno poder", "Inaplicável")
    ).toBeNull();
    expect(
      compareCombat(
        "Velocidade",
        "Onipresente dentro de seu domínio",
        "Pseudo-Onipresença"
      )
    ).toBe("first");
    expect(compareCombat("Velocidade", "Pseudo-Onipresença", "Infinita")).toBe(
      "first"
    );
    expect(
      compareCombat("Velocidade", "Infinito", "Mais rápida que a luz")
    ).toBe("first");
    expect(
      compareCombat("Velocidade", "Onipresença", "Desconhecida")
    ).toBeNull();
    expect(
      compareCombat("Velocidade", "Onipresença", "Supersônica")
    ).toBeNull();
  });

  it("alinha o typo Velidade com Velocidade sem alterar o valor original", () => {
    const row = comparisonRow(
      character("typo", { combat: { Velidade: "Onipresença" } }),
      character("normal", { combat: { Velocidade: "Não aplicável" } }),
      "Velocidade"
    );
    expect(row).toMatchObject({
      label: "Velocidade",
      first: "Onipresença",
      second: "Não aplicável",
      advantage: null,
    });
  });

  it("aplica Força de Elevação: Não aplicável > Ilimitada > Infinita > Imensurável", () => {
    expect(compareCombat("Força", "Não aplicável", "Ilimitada")).toBe("first");
    expect(compareCombat("Força", "Ilimitada", "Infinita")).toBe("first");
    expect(compareCombat("Força", "Infinito", "Imensurável")).toBe("first");
    expect(compareCombat("Força", "Desconhecida", "Imensurável")).toBeNull();
    expect(compareCombat("Força", "Universal", "Infinita")).toBeNull();
  });

  it("empata os três valores de Vigor corrigidos e mantém a ordem dos demais", () => {
    const ordered = [
      "Irrelevante",
      "Absolutamente ilimitado",
      "Imensurável",
      "Extremamente elevado",
      "Alto",
    ];
    for (let index = 0; index < ordered.length - 1; index += 1) {
      expect(compareCombat("Vigor", ordered[index], ordered[index + 1])).toBe(
        "first"
      );
    }
    expect(
      compareCombat("Vigor", "Absolutamente ilimitado", "Ilimitado")
    ).toBeNull();
    expect(compareCombat("Vigor", "Ilimitado", "Infinito")).toBeNull();
    expect(
      compareCombat("Vigor", "Infinito", "Absolutamente ilimitado")
    ).toBeNull();
    expect(compareCombat("Vigor", "Inaplicável", "Irrelevante")).toBeNull();
    expect(compareCombat("Vigor", "Ilimitado", "Alto")).toBe("first");
    expect(compareCombat("Vigor", "Desconhecido", "Alto")).toBeNull();
  });

  it("empata Irrestrito, Infinito e Ilimitado em Alcance; Varia segue condicional", () => {
    const ordered = ["Transcendente", "Irrestrito", "Multiversal"];
    for (let index = 0; index < ordered.length - 1; index += 1) {
      expect(compareCombat("Alcance", ordered[index], ordered[index + 1])).toBe(
        "first"
      );
    }
    expect(compareCombat("Alcance", "Irrestrito", "Infinito")).toBeNull();
    expect(compareCombat("Alcance", "Infinito", "Ilimitado")).toBeNull();
    expect(compareCombat("Alcance", "Ilimitado", "Irrestrito")).toBeNull();
    expect(compareCombat("Alcance", "Não aplicável", "Irrelevante")).toBeNull();
    expect(
      compareCombat("Alcance", "Varia conforme a habilidade", "Multiversal")
    ).toBeNull();
  });

  it("compara números apenas em atributos cobertos e unidades compatíveis", () => {
    expect(compareCombat("Velocidade", "200 km/s", "150 km/s")).toBe("first");
    expect(compareCombat("Velocidade", "200 km/s", "150 m/s")).toBeNull();

    const auxiliary = buildComparisonRows(
      character("first", { powers: ["200"], version: "2026" }),
      character("second", { powers: ["100"], version: "2025" })
    );
    expect(auxiliary.find(row => row.label === "Poderes")).toMatchObject({
      advantage: null,
    });
    expect(
      auxiliary.find(row => row.label === "Versão considerada")
    ).toMatchObject({ advantage: null });
  });

  it("não interpreta dados ausentes ou textos não hierarquizados como fraqueza", () => {
    const rows = buildComparisonRows(
      character("first", {
        combat: { Alcance: "Ilimitado", Força: "Desconhecida" },
        summary: "Resumo A",
        rankReason: "Justificativa A",
      }),
      character("second", {
        combat: { Força: "Alta" },
        summary: "Resumo B",
        rankReason: "Justificativa B",
      })
    );
    expect(rows.find(row => row.label === "Alcance")).toMatchObject({
      first: "Ilimitado",
      second: undefined,
      advantage: null,
    });
    expect(rows.find(row => row.label === "Força")).toMatchObject({
      first: "Desconhecida",
      second: "Alta",
      advantage: null,
    });
    expect(
      rows.some(
        row =>
          row.label === "Descrição geral" ||
          row.label === "Justificativa de Tier"
      )
    ).toBe(false);
  });
});
