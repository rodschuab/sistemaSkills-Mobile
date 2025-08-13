export interface Usuario {
  id: string;
  login: string;
  senha: string;
}

export interface Skill {
  id: string;
  nome: string;
  level: number;
  descricao: string;
  imagem?: string;
}

export interface UsuarioSkill {
  usuarioId: string;
  skillId: string;
  skill: Skill;
}

export interface LoginResponse {
  token?: string;
  usuario: Usuario;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}