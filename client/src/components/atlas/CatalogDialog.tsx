import { AlertTriangle, Check, Copy, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AtlasCharacter } from "./types";
import { catalogNamesToText, sortCatalogCharacters } from "./catalogUtils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  characters: readonly AtlasCharacter[];
  isLoading: boolean;
  isError: boolean;
};

async function copyTextToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Try the legacy copy path if browser permissions block the Clipboard API.
    }
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "-9999px";
  field.style.left = "-9999px";
  document.body.append(field);
  field.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    field.remove();
  }
  if (!copied) throw new Error("A área de transferência não aceitou a cópia.");
}

export function CatalogDialog({
  open,
  onOpenChange,
  characters,
  isLoading,
  isError,
}: Props) {
  const orderedCharacters = useMemo(
    () => sortCatalogCharacters(characters),
    [characters],
  );
  const [copyMessage, setCopyMessage] = useState("");
  const [copyState, setCopyState] = useState<"success" | "error" | "">("");

  useEffect(() => {
    if (open) {
      setCopyMessage("");
      setCopyState("");
    }
  }, [open]);

  const copyNames = async () => {
    setCopyMessage("");
    setCopyState("");
    try {
      await copyTextToClipboard(catalogNamesToText(orderedCharacters));
      setCopyState("success");
      setCopyMessage(`${orderedCharacters.length} nomes copiados para a área de transferência.`);
    } catch {
      setCopyState("error");
      setCopyMessage("Não foi possível copiar. Tente novamente ou copie os nomes manualmente.");
    }
  };

  const description = isLoading
    ? "Carregando catálogo…"
    : isError
      ? "O catálogo não está disponível no momento."
      : `${orderedCharacters.length} ${orderedCharacters.length === 1 ? "personagem" : "personagens"} na base`;
  const listStyle = {
    "--catalog-rows": Math.ceil(orderedCharacters.length / 2),
  } as CSSProperties;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="catalog-dialog"
        showCloseButton={false}
        aria-describedby="catalog-dialog-description"
      >
        <div className="catalog-dialog-header">
          <div className="catalog-dialog-heading">
            <DialogTitle className="catalog-dialog-title">Catálogo</DialogTitle>
            <DialogDescription
              className="catalog-dialog-description"
              id="catalog-dialog-description"
            >
              {description}
            </DialogDescription>
          </div>
          <div className="catalog-dialog-actions">
            <button
              type="button"
              className="catalog-action-button catalog-copy-button"
              onClick={() => void copyNames()}
              disabled={isLoading || isError || orderedCharacters.length === 0}
            >
              {copyState === "success" ? <Check size={15} /> : <Copy size={15} />}
              Copiar nomes
            </button>
            <DialogClose asChild>
              <button type="button" className="catalog-action-button catalog-close-button">
                Fechar
              </button>
            </DialogClose>
          </div>
        </div>

        {copyMessage && (
          <p
            className={`catalog-copy-feedback ${copyState}`}
            role={copyState === "error" ? "alert" : "status"}
            aria-live={copyState === "error" ? "assertive" : "polite"}
          >
            {copyMessage}
          </p>
        )}
        {isLoading && (
          <div className="catalog-dialog-message" role="status">
            <LoaderCircle className="spin" size={18} /> Carregando catálogo…
          </div>
        )}
        {isError && (
          <div className="catalog-dialog-message error" role="alert">
            <AlertTriangle size={18} /> Não foi possível carregar os personagens.
          </div>
        )}
        {!isLoading && !isError && orderedCharacters.length > 0 && (
          <ol
            className="catalog-name-grid"
            aria-label="Personagens em ordem alfabética"
            style={listStyle}
          >
            {orderedCharacters.map((character) => (
              <li key={character.id}>{character.name}</li>
            ))}
          </ol>
        )}
        {!isLoading && !isError && orderedCharacters.length === 0 && (
          <div className="catalog-dialog-message">Nenhum personagem no catálogo.</div>
        )}
      </DialogContent>
    </Dialog>
  );
}
