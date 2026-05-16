export type Role = "ADMIN" | "USER";

export interface Categoria {
  id: number;
  nome: string;
}

export interface Produto {
  id: number;
  nome: string;
  preco: number;
  categoria: Categoria;
}

export interface ProdutoRequest {
  nome: string;
  preco: number;
  categoriaId: number;
}

export interface CategoriaRequest {
  nome: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  id: number;
  nome: string;
  email: string;
  role: Role;
  token: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  timestamp?: string;
  status?: string;
  message: string;
}

export interface UsuarioRequest {
  nome: string;
  email: string;
  senha: string;
  role: Role;
}

export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  role: Role;
}
