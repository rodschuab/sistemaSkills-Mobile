import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usuario, Skill, LoginResponse, ApiResponse } from '../types';

const BASE_URL = 'http://10.0.2.2:8080'; 

class ApiService {

  private tokenCache: string | null = null;
  private tokenCacheTime: number = 0;

  private isTokenExpired(token: string): boolean {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payload));
      
      const currentTime = Math.floor(Date.now() / 1000);
      const expirationTime = decodedPayload.exp;
      
      const isExpired = currentTime >= expirationTime;
      
      return isExpired;
    } catch (error) {
      return true;
    }
  }

  private async getToken(): Promise<string | null> {
    try {
      const now = Date.now();
      if (this.tokenCache && (now - this.tokenCacheTime) < 5000) {
        return this.tokenCache;
      }
      
      const token = await AsyncStorage.getItem('authToken');
      
      if (!token) {
        this.tokenCache = null;
        return null;
      }
      
      if (this.isTokenExpired(token)) {
        await this.removeToken();
        return null;
      }
      
      this.tokenCache = token;
      this.tokenCacheTime = now;
      
      return token;
    } catch (error) {
      this.tokenCache = null;
      return null;
    }
  }

  private async saveToken(token: string): Promise<void> {
    try {
      this.tokenCache = null;
      this.tokenCacheTime = 0;
      
      let saved = false;
      let attempts = 0;
      const maxAttempts = 3;
      
      while (!saved && attempts < maxAttempts) {
        attempts++;
        
        try {
          await AsyncStorage.setItem('authToken', token);
  
          const savedToken = await AsyncStorage.getItem('authToken');
          
          if (savedToken === token) {
            this.tokenCache = token;
            this.tokenCacheTime = Date.now();
            saved = true;
          } else {
            if (attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }
        } catch (saveError) {
        }
      }
      
    } catch (error) {
    }
  }

  async removeToken(): Promise<void> {
    try {
      this.tokenCache = null;
      this.tokenCacheTime = 0;

      await AsyncStorage.removeItem('authToken');
  
      const check = await AsyncStorage.getItem('authToken');
    } catch (error) {
    }
  }

  async reloadToken(): Promise<string | null> {
    this.tokenCache = null;
    this.tokenCacheTime = 0;
    return await this.getToken();
  }

  private async analyzeUnauthorizedError(
    endpoint: string, 
    needsAuth: boolean, 
    errorText: string
  ): Promise<{ shouldRemoveToken: boolean; errorMessage: string }> {
    
    if (!needsAuth) {
      return {
        shouldRemoveToken: false,
        errorMessage: `Erro de configuração: endpoint ${endpoint} retornou 401 mas não deveria precisar de autenticação`
      };
    }
    
    const token = await AsyncStorage.getItem('authToken');
    if (!token) {
      return {
        shouldRemoveToken: false,
        errorMessage: 'Token não encontrado no storage'
      };
    }

    const isExpired = this.isTokenExpired(token);
    if (isExpired) {
      return {
        shouldRemoveToken: true,
        errorMessage: 'Token expirado'
      };
    }
    
    const lowerErrorText = errorText.toLowerCase();
    
    if (lowerErrorText.includes('token') && 
        (lowerErrorText.includes('invalid') || 
         lowerErrorText.includes('expired') || 
         lowerErrorText.includes('inválido') || 
         lowerErrorText.includes('expirado'))) {
      return {
        shouldRemoveToken: true,
        errorMessage: `Token rejeitado pelo backend: ${errorText}`
      };
    }

    return {
      shouldRemoveToken: false,
      errorMessage: `Erro de autorização (token parece válido): ${errorText || 'Verifique configuração do endpoint no backend'}`
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    needsAuth: boolean = false
  ): Promise<ApiResponse<T>> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (needsAuth) {
        const token = await this.getToken();
        if (!token) {
          return { 
            success: false, 
            message: 'Token de autenticação não encontrado. Faça login novamente.' 
          };
        }
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          const errorText = await response.text();
          
          const analysis = await this.analyzeUnauthorizedError(endpoint, needsAuth, errorText);
          
          if (analysis.shouldRemoveToken && analysis.errorMessage.includes('expirado')) {
            await this.removeToken();
          }
          
          return { 
            success: false, 
            message: analysis.errorMessage
          };
        }
        
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        const responseText = await response.text();
        
        if (responseText.trim()) {
          try {
            data = JSON.parse(responseText);
          } catch (parseError) {
            return { 
              success: false, 
              message: `Erro ao processar resposta: ${responseText}` 
            };
          }
        } else {
          data = null;
        }
      } else {
        const responseText = await response.text();
        
        if (response.status >= 200 && response.status < 300) {
          data = null;
        } else {
          return { success: false, message: responseText || 'Erro desconhecido' };
        }
      }
      
      return { success: true, data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  async login(login: string, senha: string): Promise<ApiResponse<LoginResponse>> {
    const response = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, senha }),
    }, false);
    
    if (response.success && response.data) {
      const possibleTokenFields = ['token', 'accessToken', 'authToken', 'jwt', 'bearerToken'];
      let tokenFound = null;
      let tokenField = null;
      
      for (const field of possibleTokenFields) {
        if (response.data[field]) {
          tokenFound = response.data[field];
          tokenField = field;
          break;
        }
      }
      
      if (tokenFound) {
        await this.saveToken(tokenFound);
        
        const verification = await this.getToken();
      }
    }

    return response;
  }

  async cadastrarUsuario(login: string, senha: string): Promise<ApiResponse<Usuario>> {
    return this.request<Usuario>('/auth/cadastro', {
      method: 'POST',
      body: JSON.stringify({ login, senha }),
    }, false);
  }

  async listarSkills(): Promise<ApiResponse<Skill[]>> {
    return this.request<Skill[]>('/skills/listar', {}, false);
  }

  async cadastrarSkill(skill: Omit<Skill, 'id'>): Promise<ApiResponse<Skill>> {
    return this.request<Skill>('/skills/cadastrar', {
      method: 'POST',
      body: JSON.stringify(skill),
    }, true);
  }

  async excluirSkill(skillId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/skills/excluir/${skillId}`, {
      method: 'DELETE',
    }, true);
  }

  async listarSkillsUsuario(usuarioId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/usuario-skills/listar/${usuarioId}`, {}, true);
  }

  async associarSkillUsuario(usuarioId: string, skillId: string, nivel: number = 1): Promise<ApiResponse<void>> {
    const token = await this.getToken();
    
    if (!token) {
      const reloadedToken = await this.reloadToken();
      if (!reloadedToken) {
        return { 
          success: false, 
          message: 'Token de autenticação não encontrado. Faça login novamente.' 
        };
      }
    }
  
    const response = await this.request<void>(`/usuario-skills/associar/${usuarioId}`, {
      method: 'POST',
      body: JSON.stringify({ 
        skillId: parseInt(skillId),
        nivel: nivel 
      }),
    }, true);
    
    return response;
  }

  async atualizarSkillUsuario(usuarioId: string, skillId: string, level: number): Promise<ApiResponse<void>> {
    return this.request<void>(`/usuario-skills/atualizar/${usuarioId}`, {
      method: 'PUT',
      body: JSON.stringify({ 
        skillId: parseInt(skillId), 
        nivel: level  
      }),
    }, true);
  }

  async excluirSkillUsuario(usuarioId: string, skillId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/usuario-skills/excluir/${usuarioId}/${skillId}`, {
      method: 'DELETE',
    }, true);
  }

  async isLoggedIn(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }

  async debugAuthStatus(): Promise<void> {
    const isLoggedIn = await this.isLoggedIn();
  }

  async needsLogin(): Promise<boolean> {
    const token = await this.getToken();
    return !token;
  }

  async testConnection(): Promise<ApiResponse<any>> {
    return this.request<any>('/skills/listar', {}, false);
  }

  async emergencyTokenRecovery(): Promise<boolean> {
    try {
      this.tokenCache = null;
      this.tokenCacheTime = 0;
      
      const directToken = await AsyncStorage.getItem('authToken');
      
      if (directToken && !this.isTokenExpired(directToken)) {
        this.tokenCache = directToken;
        this.tokenCacheTime = Date.now();
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }
}

export const api = new ApiService();