import type { AtlasCharacter } from "./types";
import { normalizeSearch, profileField } from "./utils";

export type ComparisonRow = {
  key: string;
  group: string;
  label: string;
  first: unknown;
  second: unknown;
  advantage: "first" | "second" | null;
};

type DraftRow = Pick<ComparisonRow, "key" | "group" | "label"> & {
  first?: unknown;
  second?: unknown;
  hasFirst: boolean;
  hasSecond: boolean;
};

function hasValue(value: unknown): boolean {
  return value !== undefined && value !== null && value !== "";
}

function addValue(rows: DraftRow[], group: string, label: string, value: unknown) {
  if (!hasValue(value)) return;
  if (typeof value === "object" && !Array.isArray(value)) {
    for (const [field, item] of Object.entries(value as Record<string, unknown>)) {
      if (hasValue(item)) rows.push({ key: normalizeSearch(field), group, label: field, first: item, second: undefined, hasFirst: false, hasSecond: false });
    }
    return;
  }
  rows.push({ key: normalizeSearch(label), group, label, first: value, second: undefined, hasFirst: false, hasSecond: false });
}

function characterFields(character: AtlasCharacter): DraftRow[] {
  const profile = character.profile ?? {};
  const rows: DraftRow[] = [];
  addValue(rows, "MENTALIDADE", "Mentalidade", profileField(profile, "mentalidade", "mentality"));
  addValue(rows, "COMBATE", "Atributos de combate", profileField(profile, "combat", "attributes"));
  addValue(rows, "RECURSOS E LIMITES", "Poderes", profileField(profile, "powers", "poderes"));
  addValue(rows, "RECURSOS E LIMITES", "Fraquezas", profileField(profile, "weaknesses", "fraquezas"));
  addValue(rows, "RECURSOS E LIMITES", "Observações", profileField(profile, "observations", "observation", "observacoes", "observações"));
  addValue(rows, "RECURSOS E LIMITES", "Versão considerada", profileField(profile, "version", "versao", "versão"));
  return rows;
}

function comparableNumber(value: unknown): { value: number; unit: string } | null {
  if (typeof value === "number" && Number.isFinite(value)) return { value, unit: "" };
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*([^\d]*)$/);
  if (!match) return null;
  const parsed = Number(match[1].replace(",", "."));
  if (!Number.isFinite(parsed)) return null;
  return { value: parsed, unit: normalizeSearch(match[2].trim()).replace(/\s+/g, " ") };
}

const QUALITATIVE_SCALE: Record<string, number> = {
  "muito baixa": 0,
  baixa: 1,
  moderada: 2,
  media: 2,
  alta: 3,
  "muito alta": 4,
  altissima: 5,
  extrema: 6,
};

// Escalas parciais por campo; não transferir termos entre atributos.
// Ataque/Defesa usam somente a relação comum documentada: Multiversal < Infinito < Transcendente.
// Ômega não é promovido nesses atributos sem uma relação específica; Status Existencial tem regra própria abaixo.
// Fontes: https://liberproeliis.fandom.com/pt-br/wiki/Sistema_Hier%C3%A1rquico
//         https://liberproeliis.fandom.com/wiki/Tiering_System
const COMBAT_POWER_SCALE: Record<string, number> = {
  multiversal: 1,
  infinito: 2,
  infinita: 2,
  transcendente: 3,
};

// Força de elevação: a página define força Universal finita abaixo de força Infinita.
// Fonte: https://liberproeliis.fandom.com/pt-br/wiki/For%C3%A7a_de_Eleva%C3%A7%C3%A3o
const LIFTING_STRENGTH_SCALE: Record<string, number> = {
  universal: 0,
  infinito: 1,
  infinita: 1,
};

// Faixas físicas ordenadas pelo artigo de Velocidade; Onipresença tem regra categórica própria solicitada para o Atlas.
// Fonte: https://liberproeliis.fandom.com/pt-br/wiki/Velocidade
const PHYSICAL_SPEED_SCALE: Record<string, number> = {
  subumana: 0,
  humana: 1,
  "humana atletica": 2,
  "pico humano": 3,
  "apice humano": 3,
  "sobre-humana": 4,
  subsonica: 5,
  transonica: 6,
  supersonica: 7,
  hipersonica: 8,
  relativistica: 9,
  "velocidade da luz": 10,
  "mais rapido que a luz": 11,
  "mais rapida que a luz": 11,
};

// Convenção do Atlas: Vigor Ilimitado supera os níveis qualitativos finitos (ex.: Alto).
const VIGOR_SCALE: Record<string, number> = {
  ...QUALITATIVE_SCALE,
  alto: 3,
  "muito alto": 4,
  ilimitado: 7,
  ilimitada: 7,
};

function mentalOmniscienceRank(value: string): number | null {
  const normalized = normalizeSearch(value).trim().replace(/[.!]/g, " ").replace(/\s+/g, " ");
  const match = /\b(?:onisciencia|onisciente)\b/.exec(normalized);
  if (!match) return null;

  const uncertainty = /\b(?:pseudo|nao|sem|ausencia|possivel|potencial|raramente|duvidosa|hipotetica|nunca|jamais)\b/;
  const before = normalized.slice(0, match.index);
  const after = normalized.slice(match.index + match[0].length);
  if (uncertainty.test(before) || uncertainty.test(after)) return null;
  return 7;
}

function comparableRank(value: unknown, group: string, label: string): number | null {
  if (typeof value !== "string") return null;
  const normalized = normalizeSearch(value).trim().replace(/[.!]/g, " ").replace(/\s+/g, " ");
  const field = normalizeSearch(label).trim();
  const prefixRank = (scale: Record<string, number>) => {
    const term = Object.keys(scale).sort((a, b) => b.length - a.length).find((candidate) => {
      if (!normalized.startsWith(candidate)) return false;
      const next = normalized[candidate.length];
      return next === undefined || " ([,|;:.-".includes(next);
    });
    return term === undefined ? null : scale[term];
  };

  if (group === "COMBATE" && (field === "ataque" || field === "defesa")) {
    const rank = prefixRank(COMBAT_POWER_SCALE);
    if (rank !== null) return rank;
  }
  if (group === "COMBATE" && field === "forca") {
    const rank = prefixRank(LIFTING_STRENGTH_SCALE);
    if (rank !== null) return rank;
  }
  if (group === "COMBATE" && field === "velocidade") {
    const rank = prefixRank(PHYSICAL_SPEED_SCALE);
    if (rank !== null) return rank;
  }
  if (group === "COMBATE" && field === "vigor") {
    const rank = prefixRank(VIGOR_SCALE);
    if (rank !== null) return rank;
  }
  if (group === "COMBATE" && field === "status existencial") {
    // Status is not a universal ladder; only the explicit base Transcendente -> apex Omega relation is used.
    const rank = prefixRank({ transcendente: 0, omega: 1 });
    if (rank !== null) return rank;
  }
  if (group === "MENTALIDADE" && field === "inteligencia") {
    const omniscience = mentalOmniscienceRank(value);
    if (omniscience !== null) return omniscience;
  }
  const exactNormalized = normalized.replace(/[.!]/g, "").trim();
  return Object.prototype.hasOwnProperty.call(QUALITATIVE_SCALE, exactNormalized) ? QUALITATIVE_SCALE[exactNormalized] : null;
}

function isOmnipresenceSpeed(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const normalized = normalizeSearch(value).trim().replace(/[.!]/g, "");
  return ["onipresenca", "onipresente"].some((term) =>
    normalized === term || [" ", "(", "[", ",", "|", ";", ":", "-"].some((separator) => normalized.startsWith(`${term}${separator}`)),
  );
}

function isUnrankedSpeedValue(value: unknown): boolean {
  if (typeof value !== "string") return true;
  const normalized = normalizeSearch(value).trim().replace(/[.!]/g, "").replace(/\s+/g, " ");
  const labels = ["na", "n/a", "nao aplicavel", "inaplicavel", "desconhecido", "desconhecida", "unknown"];
  return labels.some((label) => normalized === label || [" ", "(", "[", ",", "|", ";", ":", "-"].some((separator) => normalized.startsWith(`${label}${separator}`)));
}

function determineAdvantage(first: unknown, second: unknown, group: string, label: string): "first" | "second" | null {
  if (group === "COMBATE" && normalizeSearch(label).trim() === "velocidade") {
    const firstOmnipresent = isOmnipresenceSpeed(first);
    const secondOmnipresent = isOmnipresenceSpeed(second);
    if (firstOmnipresent !== secondOmnipresent) {
      const otherValue = firstOmnipresent ? second : first;
      if (isUnrankedSpeedValue(otherValue)) return null;
      return firstOmnipresent ? "first" : "second";
    }
  }
  const firstNumber = comparableNumber(first);
  const secondNumber = comparableNumber(second);
  if (firstNumber && secondNumber && firstNumber.unit === secondNumber.unit) {
    return firstNumber.value === secondNumber.value ? null : firstNumber.value > secondNumber.value ? "first" : "second";
  }
  const firstRank = comparableRank(first, group, label);
  const secondRank = comparableRank(second, group, label);
  if (firstRank !== null && secondRank !== null && firstRank !== secondRank) return firstRank > secondRank ? "first" : "second";
  return null;
}

export function buildComparisonRows(first: AtlasCharacter, second: AtlasCharacter): ComparisonRow[] {
  const combined = new Map<string, DraftRow>();
  for (const [side, character] of [["first", first], ["second", second]] as const) {
    for (const field of characterFields(character)) {
      const mapKey = `${field.group}\u0000${field.key}`;
      const existing = combined.get(mapKey) ?? { ...field, first: undefined, second: undefined, hasFirst: false, hasSecond: false };
      if (side === "first") {
        existing.first = field.first;
        existing.hasFirst = true;
      } else {
        existing.second = field.first;
        existing.hasSecond = true;
      }
      combined.set(mapKey, existing);
    }
  }

  return [...combined.values()].map((row) => {
    const bothPresent = row.hasFirst && row.hasSecond;
    return {
      key: row.key,
      group: row.group,
      label: row.label,
      first: row.hasFirst ? row.first : undefined,
      second: row.hasSecond ? row.second : undefined,
      advantage: bothPresent ? determineAdvantage(row.first, row.second, row.group, row.label) : null,
    };
  });
}
