import { BookOpen, CircleUserRound, LogOut, Shield, Swords, Trophy } from "lucide-react";
import { ATLAS_MANUS_APP_URL } from "@/lib/atlasData";
import type { ReactNode } from "react";

type Section = "ranking" | "compare" | "admin";
type Props = {
  section: Section;
  onSection: (section: Section) => void;
  catalogOpen: boolean;
  onOpenCatalog: () => void;
  isAdmin: boolean;
  isAuthenticated: boolean;
  userLabel?: string;
  onLogin: () => void;
  onLogout: () => void;
  logoutBusy?: boolean;
  staticReadOnly?: boolean;
};

export function AtlasHeader({
  section,
  onSection,
  catalogOpen,
  onOpenCatalog,
  isAdmin,
  isAuthenticated,
  userLabel,
  onLogin,
  onLogout,
  logoutBusy,
  staticReadOnly = false,
}: Props) {
  const tabs: { id: Section; label: string; icon: ReactNode }[] = [
    { id: "ranking", label: "Ranking", icon: <Trophy size={15} /> },
    { id: "compare", label: "Comparação", icon: <Swords size={15} /> },
    { id: "admin", label: "Administração", icon: <Shield size={15} /> },
  ];

  return (
    <header className="atlas-header">
      <a className="atlas-brand" href="#top" aria-label="ATLAS — início">
        <span className="brand-symbol"><img src={`${import.meta.env.BASE_URL}atlas-logo.png`} alt="" /></span>
        <span className="brand-word">ATLAS<span className="brand-period">.</span></span>
      </a>
      <div className="header-status"><span className="status-pip" /> ARQUIVO DE PERSONAGENS</div>
      <nav className="main-nav" aria-label="Navegação principal">
        {tabs.map((tab) => {
          const active = !catalogOpen && section === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              className={`nav-tab ${active ? "active" : ""}`}
              onClick={() => onSection(tab.id)}
              aria-current={active ? "page" : undefined}
            >
              {tab.icon}<span>{tab.label}</span>
              {tab.id === "admin" && isAdmin && <i className="nav-admin-dot" aria-label="Acesso administrativo" />}
            </button>
          );
        })}
        <button
          type="button"
          className={`nav-tab ${catalogOpen ? "active" : ""}`}
          onClick={onOpenCatalog}
          aria-current={catalogOpen ? "page" : undefined}
          aria-haspopup="dialog"
          aria-expanded={catalogOpen}
          aria-label="Abrir catálogo de personagens"
        >
          <BookOpen size={15} /><span>Catálogo</span>
        </button>
      </nav>
      <div className="header-actions">
        {staticReadOnly ? (
          <a className="login-button" href={ATLAS_MANUS_APP_URL} target="_blank" rel="noreferrer">Atlas completo</a>
        ) : isAuthenticated ? (
          <div className="user-menu">
            <span className="user-label"><CircleUserRound size={15} />{userLabel || "Conta"}</span>
            <button type="button" className="quiet-button" onClick={onLogout} disabled={logoutBusy} aria-label="Sair">
              <LogOut size={15} /><span>{logoutBusy ? "Saindo…" : "Sair"}</span>
            </button>
          </div>
        ) : (
          <button className="login-button" type="button" onClick={onLogin}><CircleUserRound size={15} />Entrar</button>
        )}
      </div>
    </header>
  );
}
