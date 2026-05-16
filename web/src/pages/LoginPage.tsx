import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import toast from "react-hot-toast";
import {
  Boxes,
  Eye,
  EyeOff,
  LogIn,
  Mail,
  Lock,
  UserPlus,
  User,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { ThemeToggle } from "../components/ThemeToggle";
import { extractApiError } from "../services/api";
import { usuarioService } from "../services/inventario";

interface LoginValues {
  email: string;
  senha: string;
}

interface RegisterValues {
  nome: string;
  email: string;
  senha: string;
  confirmSenha: string;
}

export default function LoginPage() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPwd, setShowPwd] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const loginForm = useForm<LoginValues>({
    defaultValues: { email: "", senha: "" },
    mode: "onTouched",
  });

  const registerForm = useForm<RegisterValues>({
    defaultValues: { nome: "", email: "", senha: "", confirmSenha: "" },
    mode: "onTouched",
  });

  useEffect(() => {
    if (user) {
      const from = (location.state as { from?: Location })?.from?.pathname || "/";
      navigate(from, { replace: true });
    }
  }, [user, location.state, navigate]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(heroRef.current, {
        opacity: 0,
        x: -60,
        duration: 1.2,
        ease: "expo.out",
      });
      gsap.from(lineRef.current, {
        scaleY: 0,
        transformOrigin: "top center",
        duration: 1,
        ease: "expo.out",
        delay: 0.3,
      });
      gsap.from(cardRef.current, {
        opacity: 0,
        x: 40,
        duration: 1.1,
        ease: "expo.out",
        delay: 0.15,
      });
      gsap.from(".hero-line", {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.1,
        delay: 0.25,
      });
    });
    return () => ctx.revert();
  }, []);

  const shake = () => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { x: -10 },
      { x: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" }
    );
  };

  const onLogin = async (values: LoginValues) => {
    setErrorMsg(null);
    try {
      await signIn(values.email.trim(), values.senha);
      toast.success("Bem-vindo!");
      const from = (location.state as { from?: Location })?.from?.pathname || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Usuário ou senha inválidos"));
      shake();
    }
  };

  const onRegister = async (values: RegisterValues) => {
    setErrorMsg(null);
    try {
      await usuarioService.criar({
        nome: values.nome.trim(),
        email: values.email.trim(),
        senha: values.senha,
        role: "USER",
      });
      await signIn(values.email.trim(), values.senha);
      toast.success("Conta criada! Bem-vindo.");
      navigate("/", { replace: true });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Falha ao criar conta"));
      shake();
    }
  };

  const switchMode = (m: "login" | "register") => {
    setMode(m);
    setErrorMsg(null);
    setShowPwd(false);
    loginForm.reset();
    registerForm.reset();
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background: "#0a0a0a",
        fontFamily: "'DM Mono', 'Fira Mono', monospace",
      }}
    >
      {/* Grain overlay */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
          pointerEvents: "none",
          zIndex: 50,
          opacity: 0.6,
        }}
      />

      {/* Accent glow */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          top: "-20%",
          right: "-10%",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          height: "56px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 32px",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Boxes size={14} color="#fff" />
          </div>
          <span
            style={{
              fontSize: "10px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.3)",
            }}
          >
            Fatec · API
          </span>
        </div>
        <ThemeToggle />
      </div>

      {/* Main layout */}
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          gridTemplateColumns: "1fr 4px 1fr",
          maxWidth: "1200px",
          margin: "0 auto",
          paddingTop: "56px",
        }}
        className="lg:grid hidden"
      >
        {/* LEFT — Hero */}
        <div
          ref={heroRef}
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "60px 48px 60px 32px",
          }}
        >
          <p
            className="hero-line"
            style={{
              fontSize: "10px",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "#10b981",
              marginBottom: "32px",
            }}
          >
            Sistema de Inventário v2.0
          </p>

          <h1
            style={{
              fontSize: "clamp(52px, 5vw, 72px)",
              fontWeight: 900,
              lineHeight: 0.92,
              color: "#f5f5f5",
              letterSpacing: "-0.03em",
              fontFamily: "'DM Mono', monospace",
              marginBottom: "32px",
            }}
          >
            <span className="hero-line" style={{ display: "block" }}>
              Gerencie
            </span>
            <span
              className="hero-line"
              style={{
                display: "block",
                color: "#10b981",
              }}
            >
              seu
            </span>
            <span className="hero-line" style={{ display: "block" }}>
              inventário.
            </span>
          </h1>

          <p
            className="hero-line"
            style={{
              fontSize: "13px",
              color: "rgba(255,255,255,0.35)",
              maxWidth: "340px",
              lineHeight: 1.8,
              marginBottom: "48px",
            }}
          >
            SPA moderna integrada à API Spring Boot. Cadastre, filtre e
            administre produtos e categorias em uma interface fluida e
            responsiva.
          </p>

          <div
            className="hero-line"
            style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
          >
            {["React + Vite", "Tailwind CSS", "GSAP", "Axios", "React Router"].map(
              (t) => (
                <span
                  key={t}
                  style={{
                    padding: "6px 12px",
                    fontSize: "10px",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.3)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "3px",
                  }}
                >
                  {t}
                </span>
              )
            )}
          </div>
        </div>

        {/* Divider line */}
        <div
          ref={lineRef}
          style={{
            width: "1px",
            background:
              "linear-gradient(to bottom, transparent, rgba(16,185,129,0.4) 30%, rgba(16,185,129,0.4) 70%, transparent)",
            margin: "80px 0",
            alignSelf: "stretch",
          }}
        />

        {/* RIGHT — Form */}
        <div
          ref={cardRef}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "60px 32px 60px 48px",
          }}
        >
          <div style={{ width: "100%", maxWidth: "380px" }}>
            {/* Mode toggle */}
            <div
              style={{
                display: "flex",
                gap: "0",
                marginBottom: "40px",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchMode(m)}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "12px 0",
                    fontSize: "11px",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    background: "none",
                    border: "none",
                    borderBottom: mode === m ? "2px solid #10b981" : "2px solid transparent",
                    color: mode === m ? "#10b981" : "rgba(255,255,255,0.25)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    marginBottom: "-1px",
                  }}
                >
                  {m === "login" ? (
                    <>
                      <LogIn size={12} /> Entrar
                    </>
                  ) : (
                    <>
                      <UserPlus size={12} /> Criar conta
                    </>
                  )}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div
                style={{
                  marginBottom: "24px",
                  padding: "12px 16px",
                  fontSize: "12px",
                  color: "#f87171",
                  border: "1px solid rgba(248,113,113,0.2)",
                  borderLeft: "3px solid #ef4444",
                  background: "rgba(239,68,68,0.05)",
                  borderRadius: "2px",
                  letterSpacing: "0.02em",
                }}
              >
                {errorMsg}
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === "login" && (
              <form
                onSubmit={loginForm.handleSubmit(onLogin)}
                noValidate
                style={{ display: "flex", flexDirection: "column", gap: "20px" }}
              >
                <FieldGroup
                  label="E-mail"
                  icon={<Mail size={13} />}
                  error={loginForm.formState.errors.email?.message}
                >
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="seuemail@exemplo.com"
                    style={inputStyle(!!loginForm.formState.errors.email)}
                    {...loginForm.register("email", {
                      required: "Informe o e-mail",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "E-mail inválido",
                      },
                    })}
                  />
                </FieldGroup>

                <FieldGroup
                  label="Senha"
                  icon={<Lock size={13} />}
                  error={loginForm.formState.errors.senha?.message}
                >
                  <input
                    type={showPwd ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    style={{ ...inputStyle(!!loginForm.formState.errors.senha), paddingRight: "44px" }}
                    {...loginForm.register("senha", { required: "Informe a senha" })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    style={eyeBtnStyle}
                    aria-label={showPwd ? "Ocultar" : "Mostrar"}
                  >
                    {showPwd ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </FieldGroup>

                <button
                  type="submit"
                  disabled={loginForm.formState.isSubmitting}
                  style={submitBtnStyle}
                >
                  <LogIn size={14} />
                  {loginForm.formState.isSubmitting ? "Entrando..." : "Entrar"}
                </button>

                <div
                  style={{
                    padding: "12px 14px",
                    fontSize: "11px",
                    color: "rgba(255,255,255,0.2)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "2px",
                    letterSpacing: "0.02em",
                    lineHeight: 1.7,
                  }}
                >
                  <p style={{ color: "rgba(255,255,255,0.4)", fontWeight: 600, marginBottom: "2px" }}>
                    Acesso mestre (seed)
                  </p>
                  <p>admin@fatec.sp.gov.br · admin123</p>
                </div>
              </form>
            )}

            {/* REGISTER FORM */}
            {mode === "register" && (
              <form
                onSubmit={registerForm.handleSubmit(onRegister)}
                noValidate
                style={{ display: "flex", flexDirection: "column", gap: "20px" }}
              >
                <FieldGroup
                  label="Nome completo"
                  icon={<User size={13} />}
                  error={registerForm.formState.errors.nome?.message}
                >
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Seu nome"
                    style={inputStyle(!!registerForm.formState.errors.nome)}
                    {...registerForm.register("nome", {
                      required: "Informe o nome",
                      minLength: { value: 2, message: "Mínimo 2 caracteres" },
                    })}
                  />
                </FieldGroup>

                <FieldGroup
                  label="E-mail"
                  icon={<Mail size={13} />}
                  error={registerForm.formState.errors.email?.message}
                >
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="seuemail@exemplo.com"
                    style={inputStyle(!!registerForm.formState.errors.email)}
                    {...registerForm.register("email", {
                      required: "Informe o e-mail",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "E-mail inválido",
                      },
                    })}
                  />
                </FieldGroup>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE layout */}
      <div
        className="lg:hidden"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px 24px 40px",
        }}
      >
        {/* Mobile logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "40px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Boxes size={16} color="#fff" />
          </div>
          <span style={{ fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>
            Inventário · Fatec
          </span>
        </div>

        <div ref={cardRef} style={{ width: "100%", maxWidth: "380px" }}>
          <div
            style={{
              display: "flex",
              gap: "0",
              marginBottom: "32px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "12px 0",
                  fontSize: "11px",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  background: "none",
                  border: "none",
                  borderBottom: mode === m ? "2px solid #10b981" : "2px solid transparent",
                  color: mode === m ? "#10b981" : "rgba(255,255,255,0.25)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  marginBottom: "-1px",
                }}
              >
                {m === "login" ? (
                  <><LogIn size={12} /> Entrar</>
                ) : (
                  <><UserPlus size={12} /> Criar conta</>
                )}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div
              style={{
                marginBottom: "20px",
                padding: "12px 16px",
                fontSize: "12px",
                color: "#f87171",
                border: "1px solid rgba(248,113,113,0.2)",
                borderLeft: "3px solid #ef4444",
                background: "rgba(239,68,68,0.05)",
                borderRadius: "2px",
              }}
            >
              {errorMsg}
            </div>
          )}

          {mode === "login" && (
            <form
              onSubmit={loginForm.handleSubmit(onLogin)}
              noValidate
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <FieldGroup label="E-mail" icon={<Mail size={13} />} error={loginForm.formState.errors.email?.message}>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="seuemail@exemplo.com"
                  style={inputStyle(!!loginForm.formState.errors.email)}
                  {...loginForm.register("email", {
                    required: "Informe o e-mail",
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "E-mail inválido" },
                  })}
                />
              </FieldGroup>
              <FieldGroup label="Senha" icon={<Lock size={13} />} error={loginForm.formState.errors.senha?.message}>
                <input
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  style={{ ...inputStyle(!!loginForm.formState.errors.senha), paddingRight: "44px" }}
                  {...loginForm.register("senha", { required: "Informe a senha" })}
                />
                <button type="button" onClick={() => setShowPwd((s) => !s)} style={eyeBtnStyle} aria-label={showPwd ? "Ocultar" : "Mostrar"}>
                  {showPwd ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </FieldGroup>
              <button type="submit" disabled={loginForm.formState.isSubmitting} style={submitBtnStyle}>
                <LogIn size={14} />
                {loginForm.formState.isSubmitting ? "Entrando..." : "Entrar"}
              </button>
              <div style={{ padding: "12px 14px", fontSize: "11px", color: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "2px", lineHeight: 1.7 }}>
                <p style={{ color: "rgba(255,255,255,0.4)", fontWeight: 600, marginBottom: "2px" }}>Acesso mestre (seed)</p>
                <p>admin@fatec.sp.gov.br · admin123</p>
              </div>
            </form>
          )}

          {mode === "register" && (
            <form
              onSubmit={registerForm.handleSubmit(onRegister)}
              noValidate
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <FieldGroup label="Nome completo" icon={<User size={13} />} error={registerForm.formState.errors.nome?.message}>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Seu nome"
                  style={inputStyle(!!registerForm.formState.errors.nome)}
                  {...registerForm.register("nome", { required: "Informe o nome", minLength: { value: 2, message: "Mínimo 2 caracteres" } })}
                />
              </FieldGroup>
              <FieldGroup label="E-mail" icon={<Mail size={13} />} error={registerForm.formState.errors.email?.message}>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="seuemail@exemplo.com"
                  style={inputStyle(!!registerForm.formState.errors.email)}
                  {...registerForm.register("email", {
                    required: "Informe o e-mail",
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "E-mail inválido" },
                  })}
                />
              </FieldGroup>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Helpers ───────────────────────────────────────────── */

function FieldGroup({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label
        style={{
          fontSize: "10px",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.3)",
          fontWeight: 600,
        }}
      >
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <span
          style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
          }}
        >
          {icon}
        </span>
        {children}
      </div>
      {error && (
        <p style={{ fontSize: "11px", color: "#f87171", margin: 0 }}>{error}</p>
      )}
    </div>
  );
}

const inputStyle = (hasError: boolean): React.CSSProperties => ({
  width: "100%",
  padding: "11px 14px 11px 38px",
  fontSize: "12px",
  fontFamily: "'DM Mono', 'Fira Mono', monospace",
  color: "#f5f5f5",
  background: "rgba(255,255,255,0.03)",
  border: hasError
    ? "1px solid rgba(239,68,68,0.5)"
    : "1px solid rgba(255,255,255,0.08)",
  borderRadius: "3px",
  outline: "none",
  boxSizing: "border-box",
  letterSpacing: "0.04em",
  transition: "border-color 0.2s",
});

const eyeBtnStyle: React.CSSProperties = {
  position: "absolute",
  right: "10px",
  top: "50%",
  transform: "translateY(-50%)",
  background: "none",
  border: "none",
  color: "rgba(255,255,255,0.2)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  padding: "4px",
};

const submitBtnStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  width: "100%",
  padding: "12px",
  fontSize: "11px",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  fontWeight: 700,
  fontFamily: "'DM Mono', monospace",
  color: "#0a0a0a",
  background: "#10b981",
  border: "none",
  borderRadius: "3px",
  cursor: "pointer",
  transition: "opacity 0.2s, transform 0.15s",
};