#!/usr/bin/env python3
"""Build the versioned Atlas matchup dataset from the supplied PDF transcription."""
from __future__ import annotations

import itertools
import json
import re
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "data/atlas/catalog.json"
SOURCE_PATH = ROOT / "data/atlas/pdf-confrontos.json"
OUTPUT_PATH = ROOT / "data/atlas/research.json"
EDITION = "2026-12-07.2"
PDF_FILENAME = "AtlasPersonagens—Confrontosporcategoria.pdf"

# Source display names that intentionally differ from the preserved character sheets.
PDF_NAME_TO_ID = {
    "Primeiro Firmamento": "o-primeiro-firmamento",
    "Morte dos Perpétuos": "a-morte",
    "Leviatã de The Unwritten": "leviata",
    "Lúcifer Morningstar": "lucifer",
    "Sr. Mxyzptlk": "senhor-mxyzptlk",
    "Tenchi (forma superior)": "kami-tenchi",
    "Irmãos Morte": "os-irmaos-morte",
    "SCP-001 (Swann)": "scp-001-s-andrew-swann",
    "MrCreepyPasta": "sr-creepypasta",
}
EXPECTED_CATEGORY_COUNTS = {
    "Marvel": 78,
    "DC": 276,
    "Anime": 21,
    "SCP": 10,
    "Outros": 10,
}
EXPECTED_SPECIAL_ROWS = {"0267", "1213", "1148"}
RESEARCHED_WINNER_OVERRIDES = {
    "0402": {
        "sourceOutcome": "voce que escolhe manus",
        "winnerId": "eru-iluvatar",
    },
}


def key(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).casefold()
    return "".join(character for character in normalized if character.isalnum())


def load_json(path: Path):
    with path.open(encoding="utf-8") as file:
        return json.load(file)


def main() -> None:
    catalog = load_json(CATALOG_PATH)
    source_rows = load_json(SOURCE_PATH)
    if len(catalog) != 54:
        raise SystemExit(f"Esperadas 54 fichas preservadas; encontradas {len(catalog)}.")
    if len(source_rows) != 395:
        raise SystemExit(f"Esperadas 395 linhas do PDF; encontradas {len(source_rows)}.")

    by_id = {character["id"]: character for character in catalog}
    names: dict[str, set[str]] = {}
    for character in catalog:
        for candidate in [character["name"], character["id"], *(character.get("aliases") or [])]:
            names.setdefault(key(candidate), set()).add(character["id"])

    def resolve(name: str) -> str | None:
        mapped = next(
            (target for alias, target in PDF_NAME_TO_ID.items() if key(alias) == key(name)),
            None,
        )
        if mapped:
            if mapped not in by_id:
                raise SystemExit(f"O alias de origem {name!r} aponta para ficha inexistente: {mapped}.")
            return mapped
        candidates = [name]
        # The PDF sometimes appends a form or parenthetical label to a sheet name.
        candidates.append(re.sub(r"\s*\([^)]*\)\s*$", "", name).strip())
        ids: set[str] = set()
        for candidate in candidates:
            ids.update(names.get(key(candidate), set()))
        if len(ids) == 1:
            return next(iter(ids))
        return None

    pair_records: dict[str, dict] = {}
    source_pair_keys: set[str] = set()
    category_counts = Counter()
    winners = 0
    special_rows: set[str] = set()
    source_number_to_pair: dict[str, str] = {}

    for row in source_rows:
        number = str(row["number"]).zfill(4)
        category = row["category"]
        participants = row["participants"]
        if category not in EXPECTED_CATEGORY_COUNTS or len(participants) != 2:
            raise SystemExit(f"Linha de origem inválida: {row!r}")
        fighter_ids = [resolve(name) for name in participants]
        if any(fighter_id is None for fighter_id in fighter_ids):
            raise SystemExit(f"Participante sem ficha mapeada na linha {number}: {participants!r}")
        first_id, second_id = fighter_ids
        if first_id == second_id:
            raise SystemExit(f"A linha {number} mapeia os dois lados para a mesma ficha.")
        sorted_ids = sorted((first_id, second_id))
        pair_key = "|".join(sorted_ids)
        if pair_key in source_pair_keys:
            raise SystemExit(f"A dupla {pair_key} aparece mais de uma vez no PDF (linha {number}).")
        source_pair_keys.add(pair_key)
        source_number_to_pair[number] = pair_key

        raw_outcome = str(row["revisedWinner"]).strip()
        outcome = re.sub(r"^[CIR]\s*[·•]\s*", "", raw_outcome, flags=re.IGNORECASE).strip()
        outcome = outcome.rstrip("|").strip()
        winner_id = resolve(outcome)
        researched_override = RESEARCHED_WINNER_OVERRIDES.get(number)
        if researched_override is not None:
            if raw_outcome != researched_override["sourceOutcome"] or winner_id is not None:
                raise SystemExit(f"A exceção pesquisada da linha {number} não corresponde à fonte bruta.")
            winner_id = researched_override["winnerId"]
        if winner_id is not None and winner_id not in fighter_ids:
            raise SystemExit(
                f"O resultado da linha {number} mapeia para uma ficha que não participa: {raw_outcome!r}."
            )
        if winner_id is None:
            special_rows.add(number)
        else:
            winners += 1

        payload = {
            "fighters": [first_id, second_id],
            "status": "analysis",
            "winnerId": winner_id,
            **(
                {}
                if number in RESEARCHED_WINNER_OVERRIDES
                else {"resultLabel": raw_outcome if winner_id is None else None}
            ),
            "source": "pdf",
            "sourceFile": PDF_FILENAME,
            "sourceNumber": number,
            "sourceCategory": category,
            "sourceOutcome": raw_outcome,
        }
        pair_records[pair_key] = payload
        category_counts[category] += 1

    if dict(category_counts) != EXPECTED_CATEGORY_COUNTS:
        raise SystemExit(f"Contagem de categorias divergente: {dict(category_counts)}")
    if special_rows != EXPECTED_SPECIAL_ROWS:
        raise SystemExit(f"Desfechos sem vencedor inesperados: {sorted(special_rows)}")
    if winners != 392:
        raise SystemExit(f"Esperados 392 vencedores individuais; encontrados {winners}.")

    for first, second in itertools.combinations(sorted(by_id), 2):
        pair_key = f"{first}|{second}"
        if pair_key not in pair_records:
            pair_records[pair_key] = {
                "fighters": [first, second],
                "status": "research",
                "winnerId": None,
                "resultLabel": None,
                "source": None,
            }
    if len(pair_records) != 1431:
        raise SystemExit(f"Esperados 1.431 pares únicos; encontrados {len(pair_records)}.")
    research_count = sum(pair["status"] == "research" for pair in pair_records.values())
    analysis_count = sum(pair["status"] == "analysis" for pair in pair_records.values())
    if (analysis_count, research_count) != (395, 1036):
        raise SystemExit(f"Distribuição inesperada: analysis={analysis_count}, research={research_count}.")

    research = {
        "schema": 2,
        "edition": EDITION,
        "researchedAt": "2026-12-07",
        "conditions": "Resultados importados do PDF fornecido pelo usuário; duelos da mesma categoria/universo conforme as tabelas do documento.",
        "method": "Para os 395 pares do PDF, a coluna ‘Vencedor revisado’ é usada e ‘Resultado anterior’ é ignorada. Por solicitação posterior do usuário, o desfecho aberto da linha 0402 foi substituído pelo vencedor pesquisado Eru Ilúvatar; o texto bruto continua preservado em sourceOutcome. Os outros três desfechos sem vencedor individual permanecem literais. Não são geradas explicações e os outros 1.036 pares ficam em pesquisa.",
        "counts": {
            "characters": 54,
            "pairs": 1431,
            "analysis": analysis_count,
            "individualWinners": winners,
            "specialOutcomes": len(special_rows),
            "research": research_count,
            "pdfRowsByCategory": dict(category_counts),
        },
        "profiles": {},
        "pairs": pair_records,
    }
    with OUTPUT_PATH.open("w", encoding="utf-8") as file:
        json.dump(research, file, ensure_ascii=False, indent=2)
        file.write("\n")
    print(
        f"Gerados {len(pair_records)} pares: {analysis_count} Em Analise "
        f"({winners} vencedores individuais, {len(special_rows)} desfechos literais) "
        f"e {research_count} Em Pesquisa."
    )


if __name__ == "__main__":
    main()
