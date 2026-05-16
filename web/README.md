# Inventário Web — Frontend (React + Vite)

SPA de **Gerenciamento de Inventário** que consome a API Spring Boot da Fatec
(`https://github.com/Prof-JamesCampos/api`).
Construída com foco em UX moderna: animações **GSAP**, **tema claro/escuro**, layout
responsivo (mobile → desktop), microinterações e tratamento de erros de rede.

> Atividade Final · Integração Fullstack — 5º Semestre.

## ✨ Stack

- **React 18 + Vite + TypeScript**
- **Tailwind CSS** (design system, dark mode via `class`)
- **GSAP** (animações de entrada, modais e cards)
- **Axios** (consumo HTTP, interceptor de token)
- **React Router DOM** (rotas protegidas)
- **React Hook Form** (validação de formulários)
- **react-hot-toast** (feedback de operações)
- **lucide-react** (ícones)

## 📁 Estrutura

```
web/
├─ src/
│  ├─ components/      # Navbar, ProdutoCard, ProdutoFormModal, ProtectedRoute, ThemeToggle
│  ├─ context/         # AuthContext, ThemeContext
│  ├─ pages/           # LoginPage, DashboardPage
│  ├─ services/        # api.ts (axios), inventario.ts (auth/produto/categoria)
│  ├─ types/           # Tipagens dos DTOs da API
│  ├─ utils/           # format.ts (R$)
│  ├─ App.tsx          # Rotas
│  ├─ main.tsx
│  └─ index.css        # Tailwind + tema
├─ tailwind.config.js
├─ vite.config.ts
└─ package.json
```

## 🔐 Acesso mestre (seed da API)

Na primeira inicialização da API um usuário ADMIN é criado:

| Campo | Valor                     |
| ----- | ------------------------- |
| Login | `admin@fatec.sp.gov.br`   |
| Senha | `admin123`                |

A senha já é gravada no Postgres com **BCrypt**. O endpoint
`POST /api/auth/login` (adicionado a este projeto) valida via `PasswordEncoder`
e retorna os dados do usuário autenticado.

## 🚀 Como rodar

### 1. Pré-requisitos
- Node.js **18+** (recomendado 20+) e npm
- API Spring Boot rodando em `http://localhost:8080`
  (consulte o repositório oficial para subir o backend).

### 2. Instalar dependências

```bash
cd web
npm install
```

### 3. Configurar a URL da API (opcional)

Crie um arquivo `.env` na raiz do projeto (já existe `.env.example`):

```env
VITE_API_URL=http://localhost:8080
```

### 4. Rodar em desenvolvimento

```bash
npm run dev
```

Aplicação disponível em: **http://localhost:5173**

### 5. Build de produção

```bash
npm run build
npm run preview
```

## 🌐 CORS

O backend foi atualizado com `CorsConfig` permitindo as origens:

- `http://localhost:5173` (Vite dev)
- `http://localhost:4173` (Vite preview)
- `http://localhost:3000`

Se o frontend rodar em outra porta/host, ajuste a lista em
`api/src/main/java/br/com/fatec/api/infra/CorsConfig.java`.

## 🧩 Funcionalidades

### Tela de Login
- Validação visual de e-mail e senha (React Hook Form).
- Submissão real contra `POST /api/auth/login`.
- Mensagem de erro: **"Usuário ou senha inválidos"** em caso de falha.
- Animação de entrada (GSAP) e efeito *shake* em erro.
- Mostrar/ocultar senha, autopreenchimento com seed para conveniência.

### Dashboard de Produtos
- Listagem em **grid responsivo** (1 → 4 colunas).
- Cada card exibe: **nome**, **preço em R$** (Intl `pt-BR`) e **categoria**.
- Stats no topo: total de produtos, total de categorias e valor total.
- Botão **excluir** com animação de saída e atualização otimista.
- Estados de **loading (skeleton)**, **erro** (com retry) e **vazio**.

### Cadastro & Filtros
- Modal de cadastro com `<select>` carregando categorias **em tempo real**.
- Campo opcional para **criar nova categoria** rapidamente sem fechar o modal.
- Filtro por categoria (chama `GET /api/produtos/categoria/{id}`).
- Busca textual local por nome.

### Tema & Animações
- **Claro/Escuro** com persistência (`localStorage`) e respeito a `prefers-color-scheme`.
- Animações GSAP: entrada da hero, stagger nas estatísticas, fade-in dos cards,
  modal com escala/translate, shake no erro de login.
- Aurora gradient de fundo + microinterações.

### Responsividade
- Layout mobile-first; navbar e formulários adaptativos; toques em alvos ≥ 40px.

### Qualidade de código
- TypeScript estrito (`strict: true`, sem variáveis/parâmetros não usados).
- Componentização por responsabilidade.
- Camada `services/` isolando HTTP.
- Tratamento centralizado de erros (`extractApiError`) + toasts.

## 🧪 Endpoints consumidos

| Método | Rota                                | Uso                        |
| ------ | ----------------------------------- | -------------------------- |
| POST   | `/api/auth/login`                   | Autenticação               |
| GET    | `/api/produtos?page=&size=&sort=`   | Listagem                   |
| GET    | `/api/produtos/categoria/{id}`      | Filtro por categoria       |
| POST   | `/api/produtos`                     | Criação                    |
| DELETE | `/api/produtos/{id}`                | Exclusão                   |
| GET    | `/api/categorias?page=&size=&sort=` | Combo do formulário/filtro |
| POST   | `/api/categorias`                   | Criação de categoria       |

## 📜 Scripts

| Script           | Descrição                          |
| ---------------- | ---------------------------------- |
| `npm run dev`    | Servidor de desenvolvimento (Vite) |
| `npm run build`  | Type-check + build de produção     |
| `npm run preview`| Servir a build localmente          |

## 📝 Licença

Uso acadêmico — Fatec / 5º Semestre.
