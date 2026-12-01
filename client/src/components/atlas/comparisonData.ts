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

function normalizedPrefix(value: string): string {
  return normalizeSearch(value)
    .trim()
    .replace(/[.!]/g, " ")
    .replace(/\s+/g, " ");
}

function canonicalAttributeLabel(group: string, label: string): string {
  if (group === "COMBATE" && normalizeSearch(label).trim() === "velidade")
    return "Velocidade";
  return label;
}

function addValue(
  rows: DraftRow[],
  group: string,
  label: string,
  value: unknown
) {
  if (!hasValue(value)) return;
  if (typeof value === "object" && !Array.isArray(value)) {
    for (const [field, item] of Object.entries(
      value as Record<string, unknown>
    )) {
      if (!hasValue(item)) continue;
      const canonicalLabel = canonicalAttributeLabel(group, field);
      rows.push({
        key: normalizeSearch(canonicalLabel),
        group,
        label: canonicalLabel,
        first: item,
        second: undefined,
        hasFirst: false,
        hasSecond: false,
      });
    }
    return;
  }
  const canonicalLabel = canonicalAttributeLabel(group, label);
  rows.push({
    key: normalizeSearch(canonicalLabel),
    group,
    label: canonicalLabel,
    first: value,
    second: undefined,
    hasFirst: false,
    hasSecond: false,
  });
}

function characterFields(character: AtlasCharacter): DraftRow[] {
  const profile = character.profile ?? {};
  const rows: DraftRow[] = [];
  addValue(
    rows,
    "MENTALIDADE",
    "Mentalidade",
    profileField(profile, "mentalidade", "mentality")
  );
  addValue(
    rows,
    "COMBATE",
    "Atributos de combate",
    profileField(profile, "combat", "attributes")
  );
  addValue(
    rows,
    "RECURSOS E LIMITES",
    "Poderes",
    profileField(profile, "powers", "poderes")
  );
  addValue(
    rows,
    "RECURSOS E LIMITES",
    "Fraquezas",
    profileField(profile, "weaknesses", "fraquezas")
  );
  addValue(
    rows,
    "RECURSOS E LIMITES",
    "Observações",
    profileField(
      profile,
      "observations",
      "observation",
      "observacoes",
      "observações"
    )
  );
  addValue(
    rows,
    "RECURSOS E LIMITES",
    "Versão considerada",
    profileField(profile, "version", "versao", "versão")
  );
  return rows;
}

function comparableNumber(
  value: unknown
): { value: number; unit: string } | null {
  if (typeof value === "number" && Number.isFinite(value))
    return { value, unit: "" };
  if (typeof value !== "string") return null;
  const match = value
    .trim()
    .match(/^([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*([^\d]*)$/);
  if (!match) return null;
  const parsed = Number(match[1].replace(",", "."));
  if (!Number.isFinite(parsed)) return null;
  return {
    value: parsed,
    unit: normalizeSearch(match[2].trim()).replace(/\s+/g, " "),
  };
}

function createScale(tiers: string[][]): Record<string, number> {
  const scale: Record<string, number> = {};
  tiers.forEach((terms, position) => {
    for (const term of terms) scale[normalizedPrefix(term)] = position;
  });
  return scale;
}

// Ordem numérica: 0 é o patamar superior. Aliases gramaticais preservam o texto original da ficha.
const INTELLIGENCE_SCALE = createScale([
  ["onisciência", "onisciente"],
  [
    "pseudo-onisciência",
    "pseudo onisciência",
    "pseudo-onisciente",
    "pseudo onisciente",
  ],
  ["inteligência infinita", "infinita"],
  ["consciência cósmica"],
  ["inteligência divina", "divina"],
  ["supergênio"],
  ["gênio-avançado", "gênio avançado"],
  ["gênio intelectual"],
  ["extremamente alta"],
  ["altíssima"],
  ["alta"],
  ["nenhuma"],
]);

const DIMENSIONALITY_SCALE = createScale([
  [
    "inaplicável",
    "não aplicável",
    "transcende a hierarquia de camadas do mundo das bruxas",
  ],
  [
    "personifica simultaneamente infinitas eternidades universais e multiversais",
  ],
  ["4d"],
]);

const EXISTENTIAL_STATUS_SCALE = createScale([
  [
    "ômega",
    "transcendente",
    "inaplicável",
    "não aplicável",
    "entidade anômala transcendente",
  ],
  ["abstrato"],
  ["energético"],
  ["concreto"],
]);

const ATTACK_SCALE = createScale([
  ["ômega", "transcendente", "inaplicável", "não aplicável"],
  ["irrestrito"],
  ["infinito"],
  ["multiversal"],
]);

const DEFENSE_SCALE = createScale([
  ["ômega", "transcendente", "inaplicável", "não aplicável"],
  ["irrestrito"],
  ["infinito", "infinita"],
  ["multiversal com magia e proteção"],
  ["multiversal"],
]);

const SPEED_SCALE = createScale([
  [
    "inaplicável",
    "não aplicável",
    "irrelevante",
    "ômega",
    "transcendente",
    "onipresença",
    "onipresente",
  ],
  ["pseudo-onipresença", "pseudo onipresença"],
  ["infinita", "infinito"],
  ["mais rápido que a luz", "mais rápida que a luz"],
]);

const LIFTING_STRENGTH_SCALE = createScale([
  ["não aplicável", "inaplicável", "ômega", "transcendente"],
  ["ilimitada"],
  ["infinita", "infinito"],
  ["imensurável"],
]);

const STAMINA_SCALE = createScale([
  ["inaplicável", "não aplicável", "irrelevante", "ômega", "transcendente"],
  [
    "absolutamente ilimitado",
    "absolutamente ilimitada",
    "ilimitado",
    "ilimitada",
    "infinito",
    "infinita",
  ],
  ["imensurável"],
  ["extremamente elevado", "extremamente elevada"],
  ["alto", "alta"],
]);

const RANGE_SCALE = createScale([
  ["transcendente", "inaplicável", "não aplicável", "irrelevante", "ômega"],
  ["irrestrito", "infinito", "infinita", "ilimitado", "ilimitada"],
  ["multiversal"],
]);

const SCALE_BY_FIELD: Record<string, Record<string, number>> = {
  inteligencia: INTELLIGENCE_SCALE,
  dimensionalidade: DIMENSIONALITY_SCALE,
  "status existencial": EXISTENTIAL_STATUS_SCALE,
  ataque: ATTACK_SCALE,
  defesa: DEFENSE_SCALE,
  velocidade: SPEED_SCALE,
  forca: LIFTING_STRENGTH_SCALE,
  vigor: STAMINA_SCALE,
  alcance: RANGE_SCALE,
};

// Premissa global do PDF: os quatro rótulos empatam no topo quando aparecem em atributo coberto.
const GLOBAL_SUPREME_SCALE = createScale([
  [
    "transcendente",
    "ômega",
    "inaplicável",
    "não aplicável",
    "n/a",
    "n.a",
    "n a",
    "na",
  ],
]);
const INHERITED_DEFENSE_PATTERN =
  /\b(?:herdado|herdada|equivalente ao ataque)\b/;
const UNCERTAIN_OMNISCIENCE_PATTERN =
  /\b(?:possivel|potencial|hipotetica|duvidosa|incerta|suposta|raramente)\b/;

function comparisonField(group: string, label: string): string | null {
  const field = normalizeSearch(canonicalAttributeLabel(group, label)).trim();
  if (group === "MENTALIDADE" && field === "inteligencia") return field;
  if (
    group === "COMBATE" &&
    Object.prototype.hasOwnProperty.call(SCALE_BY_FIELD, field)
  )
    return field;
  return null;
}

function prefixRank(
  value: string,
  scale: Record<string, number>
): number | null {
  const normalized = normalizedPrefix(value);
  const term = Object.keys(scale)
    .sort((a, b) => b.length - a.length)
    .find(candidate => {
      if (!normalized.startsWith(candidate)) return false;
      const next = normalized[candidate.length];
      return next === undefined || " ([,|;:-/".includes(next);
    });
  return term === undefined ? null : scale[term];
}

function isUncertainOmniscience(value: string): boolean {
  const normalized = normalizeSearch(value);
  return (
    /\b(?:onisciencia|onisciente)\b/.test(normalized) &&
    UNCERTAIN_OMNISCIENCE_PATTERN.test(normalized)
  );
}

function comparableRank(
  value: unknown,
  group: string,
  label: string
): number | null {
  if (typeof value !== "string") return null;
  const field = comparisonField(group, label);
  if (!field) return null;
  if (
    group === "MENTALIDADE" &&
    field === "inteligencia" &&
    isUncertainOmniscience(value)
  )
    return null;

  const globalSupreme = prefixRank(value, GLOBAL_SUPREME_SCALE);
  if (globalSupreme !== null) return globalSupreme;

  return prefixRank(value, SCALE_BY_FIELD[field]);
}

function isInheritedDefense(value: unknown): boolean {
  return (
    typeof value === "string" &&
    INHERITED_DEFENSE_PATTERN.test(normalizeSearch(value))
  );
}

function combatAttackValue(character: AtlasCharacter): unknown {
  const profile = character.profile ?? {};
  const combat = profileField(profile, "combat", "attributes");
  if (!combat || typeof combat !== "object" || Array.isArray(combat))
    return undefined;
  const attack = Object.entries(combat as Record<string, unknown>).find(
    ([label]) => {
      const normalized = normalizeSearch(label).trim();
      return (
        normalized === "ataque" ||
        normalized === "potencia destrutiva" ||
        normalized === "attack"
      );
    }
  );
  return attack?.[1];
}

function rankForSide(
  value: unknown,
  group: string,
  label: string,
  attackValue: unknown
): number | null {
  if (
    group === "COMBATE" &&
    normalizeSearch(canonicalAttributeLabel(group, label)).trim() ===
      "defesa" &&
    isInheritedDefense(value)
  ) {
    // O PDF determina a mesma posição ordinal do Ataque, não uma classe autônoma de Defesa.
    return comparableRank(attackValue, "COMBATE", "Ataque");
  }
  return comparableRank(value, group, label);
}

function determineAdvantage(
  first: unknown,
  second: unknown,
  group: string,
  label: string,
  firstAttack: unknown,
  secondAttack: unknown
): "first" | "second" | null {
  if (!comparisonField(group, label)) return null;

  const firstNumber = comparableNumber(first);
  const secondNumber = comparableNumber(second);
  if (firstNumber && secondNumber && firstNumber.unit === secondNumber.unit) {
    return firstNumber.value === secondNumber.value
      ? null
      : firstNumber.value > secondNumber.value
        ? "first"
        : "second";
  }

  const firstRank = rankForSide(first, group, label, firstAttack);
  const secondRank = rankForSide(second, group, label, secondAttack);
  if (firstRank !== null && secondRank !== null && firstRank !== secondRank)
    return firstRank < secondRank ? "first" : "second";
  return null;
}

export function buildComparisonRows(
  first: AtlasCharacter,
  second: AtlasCharacter
): ComparisonRow[] {
  const combined = new Map<string, DraftRow>();
  for (const [side, character] of [
    ["first", first],
    ["second", second],
  ] as const) {
    for (const field of characterFields(character)) {
      const mapKey = `${field.group}\u0000${field.key}`;
      const existing = combined.get(mapKey) ?? {
        ...field,
        first: undefined,
        second: undefined,
        hasFirst: false,
        hasSecond: false,
      };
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

  const firstAttack = combatAttackValue(first);
  const secondAttack = combatAttackValue(second);

  return [...combined.values()].map(row => {
    const bothPresent = row.hasFirst && row.hasSecond;
    return {
      key: row.key,
      group: row.group,
      label: row.label,
      first: row.hasFirst ? row.first : undefined,
      second: row.hasSecond ? row.second : undefined,
      advantage: bothPresent
        ? determineAdvantage(
            row.first,
            row.second,
            row.group,
            row.label,
            firstAttack,
            secondAttack
          )
        : null,
    };
  });
}
