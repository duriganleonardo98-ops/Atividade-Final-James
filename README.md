# ProjetoJames — Inventário Fullstack

Atividade Final · Integração Fullstack — **6º Semestre · Fatec**

Sistema de gerenciamento de inventário com backend em **Spring Boot** e frontend em **React + Vite**.

---

## 📦 Estrutura do repositório

```
ProjetoJamesFatec/
├─ api/      # Backend — Spring Boot 4 + H2 + Spring Security
└─ web/      # Frontend — React 18 + Vite + TypeScript + Tailwind + GSAP
```

---

## 🛠️ Pré-requisitos

| Ferramenta | Versão mínima |
|---|---|
| Java (JDK) | 17 |
| Maven | 3.9+ (ou use o `mvnw` incluso) |
| Node.js | 18+ (recomendado 20+) |
| npm | 9+ |

---

## ⚙️ Backend — Spring Boot

### 1. Configurar variáveis de ambiente

Copie o arquivo de exemplo e ajuste se necessário:

```bash
cp api/src/main/resources/application.properties.example.properties \
   api/src/main/resources/application.properties
```

> Por padrão o projeto usa banco **H2 em memória** — não precisa instalar nenhum banco de dados.

### 2. Rodar a API

```bash
cd api
./mvnw spring-boot:run        # Linux / macOS
mvnw.cmd spring-boot:run      # Windows
```

A API sobe em **`http://localhost:8080`**.

### 3. Usuário seed (criado automaticamente)

Na primeira inicialização um administrador é inserido automaticamente:

| Campo | Valor |
|---|---|
| E-mail | `admin@fatec.sp.gov.br` |
| Senha | `admin123` |

### 4. Endpoints principais

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/login` | Autenticação |
| GET | `/api/produtos` | Listar produtos (paginado) |
| POST | `/api/produtos` | Criar produto |
| PUT | `/api/produtos/{id}` | Atualizar produto |
| DELETE | `/api/produtos/{id}` | Remover produto |
| GET | `/api/categorias` | Listar categorias |
| POST | `/api/categorias` | Criar categoria |
| DELETE | `/api/categorias/{id}` | Remover categoria |
| GET | `/api/usuarios` | Listar usuários |
| POST | `/api/usuarios` | Criar usuário |

### 5. Console H2 (banco em memória)

Acesse `http://localhost:8080/h2-console` com:

- **JDBC URL:** `jdbc:h2:mem:testdb`
- **User:** `sa`
- **Password:** *(vazio)*

---

## 🌐 Frontend — React + Vite

### 1. Instalar dependências

```bash
cd web
npm install
```

### 2. Configurar a URL da API

Copie o arquivo de ambiente:

```bash
cp web/.env.example web/.env.local
```

Conteúdo padrão (não precisa alterar se a API rodar local):

```env
VITE_API_URL=http://localhost:8080
```

### 3. Rodar em desenvolvimento

```bash
cd web
npm run dev
```

O frontend sobe em **`http://localhost:5173`**.

### 4. Build de produção

```bash
cd web
npm run build       # gera dist/
npm run preview     # serve o build localmente
```

---

## 🚀 Rodando tudo junto

Abra **dois terminais**:

```bash
# Terminal 1 — Backend
cd api
./mvnw spring-boot:run

# Terminal 2 — Frontend
cd web
npm install && npm run dev
```

Acesse **`http://localhost:5173`** e faça login com `admin@fatec.sp.gov.br` / `admin123`.

---

## ✨ Funcionalidades

- Autenticação com token (Spring Security + BCrypt)
- Cadastro, edição e exclusão de produtos
- Gerenciamento de categorias
- Paginação server-side (8 produtos por página)
- Busca por nome em tempo real
- Filtro por categoria
- Validação de nomes duplicados
- Tema claro / escuro
- Animações GSAP (entrada de cards, troca de página, filtro, exclusão)
- Layout responsivo (mobile → desktop)
- Registro de novos usuários

---

## 🏗️ Stack

### Backend
- Spring Boot 4
- Spring Security
- Spring Data JPA
- H2 Database (in-memory)
- Springdoc OpenAPI (Swagger UI em `/swagger-ui.html`)

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- GSAP
- Axios
- React Router DOM
- React Hook Form
- react-hot-toast
- lucide-react

---

## 👤 Autor

**Gabriel Inácio** — `inaciogamer2@gmail.com`  
Fatec · 5º Semestre · 2026
