import { describe, expect, it } from "vitest";
import { buildComparisonRows } from "./comparisonData";
import type { AtlasCharacter } from "./types";

function character(id: string, profile: Record<string, unknown>): AtlasCharacter {
  return { id, name: id, tier: 1, universe: "Teste", image: "", ranked: false, profile };
}

describe("buildComparisonRows", () => {
  it("alinha atributos com o mesmo rótulo e marca vantagem somente em escalas comparáveis", () => {
    const first = character("a", { combat: { Força: "Alta", Velocidade: "200 km/s", Ataque: "Ômega" } });
    const second = character("b", { combat: { Força: "Moderada", Velocidade: "150 km/s", Ataque: "Ilimitado" } });
    const rows = buildComparisonRows(first, second);

    expect(rows.find((row) => row.label === "Força")).toMatchObject({ advantage: "first" });
    expect(rows.find((row) => row.label === "Velocidade")).toMatchObject({ advantage: "first" });
    expect(rows.find((row) => row.label === "Ataque")).toMatchObject({ advantage: null });
  });

  it("não trata dados ausentes como fraqueza nem como vantagem", () => {
    const first = character("a", { combat: { Alcance: "Ilimitado" } });
    const second = character("b", { combat: { Força: "Alta" } });
    const rows = buildComparisonRows(first, second);

    expect(rows.find((row) => row.label === "Alcance")).toMatchObject({ first: "Ilimitado", second: undefined, advantage: null });
    expect(rows.find((row) => row.label === "Força")).toMatchObject({ first: undefined, second: "Alta", advantage: null });
  });

  it("preserva igualdade e valores descritivos sem estabelecer superioridade", () => {
    const first = character("a", { mentalidade: { Inteligência: "Onisciência" }, combat: { Defesa: "Ômega (autoridade autoral)" } });
    const second = character("b", { mentalidade: { Inteligência: "Onisciência" }, combat: { Defesa: "Transcendente" } });
    const rows = buildComparisonRows(first, second);

    expect(rows.find((row) => row.label === "Inteligência")).toMatchObject({ advantage: null });
    expect(rows.find((row) => row.label === "Defesa")).toMatchObject({ advantage: null });
  });

  it("marca Onisciência sobre Altíssima em Inteligência e omite resumo e justificativa de Tier", () => {
    const darkness = character("a-grande-escuridao", {
      mentalidade: { Inteligência: "Onisciência implícita como força primordial consciente" },
      summary: "Descrição narrativa que não deve virar linha da matriz.",
      rankReason: "Justificativa de Tier que não deve virar linha da matriz.",
    });
    const wanda = character("feiticeira-escarlate", { mentalidade: { Inteligência: "Altíssima" } });
    const rows = buildComparisonRows(darkness, wanda);

    expect(rows.find((row) => row.label === "Inteligência")).toMatchObject({ advantage: "first" });
    expect(rows.some((row) => row.label === "Descrição geral" || row.label === "Justificativa de Tier")).toBe(false);
  });

  it("não interpreta pseudo-onisciência como uma vantagem comprovada", () => {
    const first = character("a", { mentalidade: { Inteligência: "Pseudo-Onisciência" } });
    const second = character("b", { mentalidade: { Inteligência: "Altíssima" } });
    const rows = buildComparisonRows(first, second);

    expect(rows.find((row) => row.label === "Inteligência")).toMatchObject({ advantage: null });
  });

  it("aplica a hierarquia de ataque de forma dinâmica para qualquer dupla", () => {
    const first = character("transcendente", { combat: { Ataque: "Transcendente (em sua manifestação mais elevada)" } });
    const second = character("multiversal", { combat: { Ataque: "Multiversal em seu auge" } });
    const rows = buildComparisonRows(first, second);

    expect(rows.find((row) => row.label === "Ataque")).toMatchObject({ advantage: "first" });
  });

  it("aplica a mesma escala de classes à Defesa sem equiparar termos não definidos", () => {
    const first = character("infinita", { combat: { Defesa: "Infinita, equivalente ao ataque" } });
    const second = character("multiversal", { combat: { Defesa: "Multiversal com magia e proteção" } });
    const rows = buildComparisonRows(first, second);
    const incomparable = buildComparisonRows(
      character("unlimited", { combat: { Defesa: "Ilimitada" } }),
      character("unrestricted", { combat: { Defesa: "Irrestrita" } }),
    );
    const omegaVsTranscendent = buildComparisonRows(
      character("omega", { combat: { Defesa: "Ômega" } }),
      character("transcendente", { combat: { Defesa: "Transcendente" } }),
    );

    expect(rows.find((row) => row.label === "Defesa")).toMatchObject({ advantage: "first" });
    expect(incomparable.find((row) => row.label === "Defesa")).toMatchObject({ advantage: null });
    expect(omegaVsTranscendent.find((row) => row.label === "Defesa")).toMatchObject({ advantage: null });
  });

  it("usa só as relações de força de elevação e velocidade física que têm escala definida", () => {
    const first = character("a", { combat: { Força: "Infinita", Velocidade: "Mais rápido que a luz" } });
    const second = character("b", { combat: { Força: "Universal", Velocidade: "Supersônica" } });
    const rows = buildComparisonRows(first, second);

    expect(rows.find((row) => row.label === "Força")).toMatchObject({ advantage: "first" });
    expect(rows.find((row) => row.label === "Velocidade")).toMatchObject({ advantage: "first" });
  });

  it("marca Ômega acima de Transcendente apenas no Status Existencial", () => {
    const omega = character("omega", { combat: { "Status Existencial": "Ômega (autoridade autoral)" } });
    const transcendent = character("transcendente", { combat: { "Status Existencial": "Transcendente (em pleno poder)" } });
    const rows = buildComparisonRows(omega, transcendent);

    expect(rows.find((row) => row.label === "Status Existencial")).toMatchObject({ advantage: "first" });
  });

  it("mantém Alcance, Vigor e Dimensionalidade sem escala e velocidade não aplicável sem vantagem", () => {
    const first = character("a", { combat: { Alcance: "Transcendente", Vigor: "Ilimitado", Dimensionalidade: "Inaplicável", Velocidade: "Infinita" } });
    const second = character("b", { combat: { Alcance: "Multiversal", Vigor: "Alto", Dimensionalidade: "4D", Velocidade: "Não aplicável" } });
    const rows = buildComparisonRows(first, second);

    for (const label of ["Alcance", "Dimensionalidade", "Velocidade"]) {
      expect(rows.find((row) => row.label === label)).toMatchObject({ advantage: null });
    }
  });

  it("trata Onipresença como vantagem sobre qualquer valor definido de Velocidade", () => {
    const rows = buildComparisonRows(
      character("mais-rapido-que-a-luz", { combat: { Velocidade: "Mais rápida que a luz" } }),
      character("onipresente", { combat: { Velocidade: "Onipresença" } }),
    );
    const infinite = buildComparisonRows(
      character("infinita", { combat: { Velocidade: "Infinita" } }),
      character("onipresente", { combat: { Velocidade: "Onipresença" } }),
    );
    const unknown = buildComparisonRows(
      character("onipresente", { combat: { Velocidade: "Onipresença" } }),
      character("desconhecida", { combat: { Velocidade: "Desconhecida" } }),
    );

    expect(rows.find((row) => row.label === "Velocidade")).toMatchObject({ advantage: "second" });
    expect(infinite.find((row) => row.label === "Velocidade")).toMatchObject({ advantage: "second" });
    expect(unknown.find((row) => row.label === "Velocidade")).toMatchObject({ advantage: null });
  });

  it("trata Vigor Ilimitado como superior a Alto sem transferir a regra a outros atributos", () => {
    const rows = buildComparisonRows(
      character("alto", { combat: { Vigor: "Alto", Alcance: "Alto" } }),
      character("ilimitado", { combat: { Vigor: "Ilimitado", Alcance: "Ilimitado" } }),
    );

    expect(rows.find((row) => row.label === "Vigor")).toMatchObject({ advantage: "second" });
    expect(rows.find((row) => row.label === "Alcance")).toMatchObject({ advantage: null });
  });
});
