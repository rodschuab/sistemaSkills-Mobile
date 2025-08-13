import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USUARIO_LOGADO: '@usuario_logado',
  LEMBRAR_SENHA: '@lembrar_senha',
  DADOS_LOGIN: '@dados_login',
};

export const storage = {
  async salvarUsuario(usuario: any) {
  try {
    if (usuario === undefined || usuario === null) {
      await AsyncStorage.removeItem(KEYS.USUARIO_LOGADO);
    } else {
      await AsyncStorage.setItem(KEYS.USUARIO_LOGADO, JSON.stringify(usuario));
    }
  } catch (error) {
    console.error('Erro ao salvar usuário:', error);
  }
},

  async obterUsuario() {
    try {
      const usuario = await AsyncStorage.getItem(KEYS.USUARIO_LOGADO);
      return usuario ? JSON.parse(usuario) : null;
    } catch (error) {
      console.error('Erro ao obter usuário:', error);
      return null;
    }
  },

  async salvarDadosLogin(login: string, senha: string, lembrar: boolean) {
    try {
      await AsyncStorage.setItem(KEYS.LEMBRAR_SENHA, JSON.stringify(lembrar));
      if (lembrar) {
        await AsyncStorage.setItem(KEYS.DADOS_LOGIN, JSON.stringify({ login, senha }));
      } else {
        await AsyncStorage.removeItem(KEYS.DADOS_LOGIN);
      }
    } catch (error) {
      console.error('Erro ao salvar dados de login:', error);
    }
  },

  async obterDadosLogin() {
    try {
      const lembrar = await AsyncStorage.getItem(KEYS.LEMBRAR_SENHA);
      const dados = await AsyncStorage.getItem(KEYS.DADOS_LOGIN);
      
      return {
        lembrar: lembrar ? JSON.parse(lembrar) : false,
        dados: dados ? JSON.parse(dados) : { login: '', senha: '' }
      };
    } catch (error) {
      console.error('Erro ao obter dados de login:', error);
      return { lembrar: false, dados: { login: '', senha: '' } };
    }
  },

  async limparDados() {
    try {
      await AsyncStorage.removeItem(KEYS.USUARIO_LOGADO);
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
    }
  }
};