import { LogOut, Boxes } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate("/login", { replace: true });
  };

  return (
    <header className="shrink-0 z-20 glass border-b border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-violet-500
                          flex items-center justify-center shadow-glow">
            <Boxes size={16} className="text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-xs font-bold tracking-tight">Inventário</p>
            <p className="text-[9px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Fatec · API
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-xs font-semibold">{user.nome}</span>
              <span className="text-[9px] uppercase tracking-widest text-brand-600 dark:text-brand-300">
                {user.role}
              </span>
            </div>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            className="btn-ghost h-8 text-sm"
            title="Sair"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
}
