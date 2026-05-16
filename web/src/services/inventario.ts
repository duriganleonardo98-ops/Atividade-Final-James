import { api } from "./api";
import type {
  Categoria,
  CategoriaRequest,
  LoginRequest,
  LoginResponse,
  Page,
  Produto,
  ProdutoRequest,
} from "../types";

export const authService = {
  login: (payload: LoginRequest) =>
    api.post<LoginResponse>("/api/auth/login", payload).then((r) => r.data),
};

export const produtoService = {
  listar: (page = 0, size = 50) =>
    api
      .get<Page<Produto>>("/api/produtos", { params: { page, size, sort: "nome,asc" } })
      .then((r) => r.data),

  listarPorCategoria: (categoriaId: number, page = 0, size = 50) =>
    api
      .get<Page<Produto>>(`/api/produtos/categoria/${categoriaId}`, {
        params: { page, size, sort: "nome,asc" },
      })
      .then((r) => r.data),

  criar: (payload: ProdutoRequest) =>
    api.post<Produto>("/api/produtos", payload).then((r) => r.data),

  deletar: (id: number) => api.delete<void>(`/api/produtos/${id}`).then((r) => r.data),

  atualizar: (id: number, payload: ProdutoRequest) =>
    api.put<Produto>(`/api/produtos/${id}`, payload).then((r) => r.data),
};

export const categoriaService = {
  listar: (page = 0, size = 200) =>
    api
      .get<Page<Categoria>>("/api/categorias", { params: { page, size, sort: "nome,asc" } })
      .then((r) => r.data),

  criar: (payload: CategoriaRequest) =>
    api.post<Categoria>("/api/categorias", payload).then((r) => r.data),
};

export const usuarioService = {
  criar: (payload: import("../types").UsuarioRequest) =>
    api.post<import("../types").UsuarioResponse>("/api/usuarios", payload).then((r) => r.data),
};
