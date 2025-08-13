import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { api } from '../../services/api';
import { BotaoCustomizado } from '../../components/BotaoCustomizado';
import type { StackScreenProps } from '@react-navigation/stack';
import {styles}  from "./styles"

type RootStackParamList = {
  Login: undefined;
  Cadastro: undefined;
  Home: { usuario: any };
};

type CadastroScreenProps = StackScreenProps<RootStackParamList, 'Cadastro'>;

export const CadastroScreen: React.FC<CadastroScreenProps> = ({ navigation }) => {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const validarDados = (): boolean => {
    if (!login.trim()) {
      Alert.alert('Erro', 'Por favor, digite um login');
      return false;
    }

    if (login.length < 3) {
      Alert.alert('Erro', 'Login deve ter pelo menos 3 caracteres');
      return false;
    }

    if (!senha.trim()) {
      Alert.alert('Erro', 'Por favor, digite uma senha');
      return false;
    }

    if (senha.length < 6) {
      Alert.alert('Erro', 'Senha deve ter pelo menos 6 caracteres');
      return false;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas não coincidem');
      return false;
    }

    return true;
  };

  const realizarCadastro = async () => {
    if (!validarDados()) {
      return;
    }

    setCarregando(true);
    try {
      const response = await api.cadastrarUsuario(login, senha);
      
      if (response.success) {
        Alert.alert(
          'Sucesso',
          'Usuário cadastrado com sucesso!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            }
          ]
        );
      } else {
        Alert.alert('Erro', response.message || 'Erro ao cadastrar usuário');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao cadastrar usuário');
    } finally {
      setCarregando(false);
    }
  };

  const voltarParaLogin = () => {
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.formContainer}>
          <Text style={styles.titulo}>Criar Conta</Text>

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

          <View style={styles.campoContainer}>
            <Text style={styles.label}>Confirmar Senha</Text>
            <View style={styles.senhaContainer}>
              <TextInput
                style={[styles.input, styles.inputSenha]}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                placeholder="Confirme sua senha"
                secureTextEntry={!mostrarConfirmarSenha}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.botaoMostrarSenha}
                onPress={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
              >
                <Text style={styles.textoMostrarSenha}>
                  {mostrarConfirmarSenha ? '👁️' : '👁️‍🗨️'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <BotaoCustomizado
            titulo={carregando ? 'Cadastrando...' : 'Salvar'}
            onPress={realizarCadastro}
            disabled={carregando}
            style={styles.botaoSalvar}
          />

          <BotaoCustomizado
            titulo="Cancelar"
            onPress={voltarParaLogin}
            style={styles.botaoCancelar}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};