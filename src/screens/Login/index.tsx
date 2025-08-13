import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { api } from '../../services/api';
import { storage } from '../../utils/storage';
import { BotaoCustomizado } from '../../components/BotaoCustomizado';
import type { StackScreenProps } from '@react-navigation/stack';
import { styles } from "./styles"

type RootStackParamList = {
  Login: undefined;
  Cadastro: undefined;
  Home: { usuario: any };
};

type LoginScreenProps = StackScreenProps<RootStackParamList, 'Login'>;

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [lembrarSenha, setLembrarSenha] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    carregarDadosSalvos();
  }, []);

  const carregarDadosSalvos = async () => {
    const { lembrar, dados } = await storage.obterDadosLogin();
    if (lembrar) {
      setLogin(dados.login);
      setSenha(dados.senha);
      setLembrarSenha(true);
    }
  };

  const realizarLogin = async () => {
    if (!login.trim() || !senha.trim()) {
      Alert.alert('Erro', 'Por favor, preencha login e senha');
      return;
    }

    setCarregando(true);
    try {
      const response = await api.login(login, senha);
      
      if (response.success && response.data) {
        const usuario = {
          id: response.data.usuarioId,
          login: response.data.login,
          token: response.data.token
        };
        
        await storage.salvarDadosLogin(login, senha, lembrarSenha);
      
        await storage.salvarUsuario(usuario);
        
        navigation.replace('Home', { usuario });
      } else {
        Alert.alert('Erro', response.message || 'Credenciais inválidas');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao realizar login');
    } finally {
      setCarregando(false);
    }
  };

  const irParaCadastro = () => {
    navigation.navigate('Cadastro');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.formContainer}>
          <Text style={styles.titulo}>Login</Text>

          <View style={styles.campoContainer}>
            <Text style={styles.label}>Login</Text>
            <TextInput
              style={styles.input}
              value={login}
              onChangeText={setLogin}
              placeholder="Digite seu login"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.campoContainer}>
            <Text style={styles.label}>Senha</Text>
            <View style={styles.senhaContainer}>
              <TextInput
                style={[styles.input, styles.inputSenha]}
                value={senha}
                onChangeText={setSenha}
                placeholder="Digite sua senha"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.botaoMostrarSenha}
                onPress={() => setMostrarSenha(!mostrarSenha)}
              >
                <Text style={styles.textoMostrarSenha}>
                  {mostrarSenha ? '👁️' : '👁️‍🗨️'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setLembrarSenha(!lembrarSenha)}
          >
            <View style={[styles.checkbox, lembrarSenha && styles.checkboxMarcado]}>
              {lembrarSenha && <Text style={styles.checkboxTexto}>✓</Text>}
            </View>
            <Text style={styles.checkboxLabel}>Lembrar Senha</Text>
          </TouchableOpacity>

          <BotaoCustomizado
            titulo={carregando ? 'Entrando...' : 'Entrar'}
            onPress={realizarLogin}
            disabled={carregando}
            style={styles.botaoEntrar}
          />

          <BotaoCustomizado
            titulo="Cadastrar-se"
            onPress={irParaCadastro}
            style={styles.botaoCadastro}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};