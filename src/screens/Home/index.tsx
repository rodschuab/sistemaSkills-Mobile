import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Alert,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../services/api';
import { storage } from '../../utils/storage';
import { SkillItem } from '../../components/SkillItem';
import { ModalAdicionarSkill } from '../../components/ModalAdicionarSkill';
import { BotaoCustomizado } from '../../components/BotaoCustomizado';
import type { StackScreenProps } from '@react-navigation/stack';
import { styles } from "./styles";

type RootStackParamList = {
  Login: undefined;
  Cadastro: undefined;
  Home: { usuario: any };
};

type HomeScreenProps = StackScreenProps<RootStackParamList, 'Home'>;

interface UsuarioSkill {
  usuarioId: string;
  skillId: string;
  level: number;
  skill: {
    id: string;
    nome: string;
    level: number;
    descricao: string;
    imagem?: string;
  };
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation, route }) => {
  const [usuario, setUsuario] = useState(route.params?.usuario);
  const [skills, setSkills] = useState<UsuarioSkill[]>([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [atualizando, setAtualizando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      carregarSkillsUsuario();
    }, [usuario])
  );

  useEffect(() => {
    inicializarUsuario();
  }, []);

  const inicializarUsuario = async () => {
    if (route.params?.usuario) {
      setUsuario(route.params.usuario);
      return;
    }
    
    try {
      const usuarioSalvo = await storage.obterUsuario();
      if (usuarioSalvo) {
        setUsuario(usuarioSalvo);
      } else {
        navigation.replace('Login');
      }
    } catch (error) {
      console.error('Erro ao verificar usuário:', error);
      navigation.replace('Login');
    }
  };

  const carregarSkillsUsuario = async () => {
    if (!usuario?.id) return;

    setCarregando(true);
    try {
      const response = await api.listarSkillsUsuario(usuario.id);
      if (response.success && response.data) {
        console.log('Skills carregadas da API:', response.data);

        const skillsMapeadas = response.data.map((item: any) => ({
          usuarioId: item.usuarioId?.toString() || '',
          skillId: item.skillId?.toString() || '',
          level: item.nivel || 0,
          skill: {
            id: item.skillId?.toString() || '',
            nome: item.skillNome || '',
            level: item.nivel || 0,
            descricao: item.skillDescricao || '',
            imagem: undefined
          }
        }));
        
        console.log('Skills mapeadas:', skillsMapeadas);
        setSkills(skillsMapeadas);
      } else {
        Alert.alert('Erro', response.message || 'Erro ao carregar skills');
      }
    } catch (error) {
      console.error('Erro ao carregar skills:', error);
      Alert.alert('Erro', 'Erro ao carregar skills');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  };

  const atualizarLista = () => {
    setAtualizando(true);
    carregarSkillsUsuario();
  };

  const adicionarSkill = async (skillId: string) => {
    if (!usuario?.id) return;

    console.log('Tentando adicionar skill:', { usuarioId: usuario.id, skillId });

    try {
      const response = await api.associarSkillUsuario(usuario.id, skillId);
      console.log('Resposta ao adicionar skill:', response);
      
      if (response.success) {
        Alert.alert('Sucesso', 'Skill adicionada com sucesso!');
        carregarSkillsUsuario();
      } else {
        Alert.alert('Erro', response.message || 'Erro ao adicionar skill');
      }
    } catch (error) {
      console.error('Erro ao adicionar skill:', error);
      Alert.alert('Erro', 'Erro ao adicionar skill');
    }
  };

  const atualizarLevelSkill = async (skillId: string, novoLevel: number) => {
    if (!usuario?.id) return;

    try {
      const response = await api.atualizarSkillUsuario(usuario.id, skillId, novoLevel);
      if (response.success) {
        setSkills(prevSkills =>
          prevSkills.map(item =>
            item.skillId === skillId ? { ...item, level: novoLevel } : item
          )
        );
        Alert.alert('Sucesso', 'Level atualizado com sucesso!');
      } else {
        Alert.alert('Erro', response.message || 'Erro ao atualizar level');
      }
    } catch (error) {
      console.error('Erro ao atualizar level:', error);
      Alert.alert('Erro', 'Erro ao atualizar level');
    }
  };

  const excluirSkill = async (skillId: string) => {
    if (!usuario?.id) return;

    console.log('Tentando excluir skill:', { usuarioId: usuario.id, skillId });

    try {
      const response = await api.excluirSkillUsuario(usuario.id, skillId);
      console.log('Resposta ao excluir skill:', response);
      
      if (response.success) {
        setSkills(prevSkills => prevSkills.filter(item => item.skillId !== skillId));
        Alert.alert('Sucesso', 'Skill removida com sucesso!');
      } else {
        Alert.alert('Erro', response.message || 'Erro ao remover skill');
      }
    } catch (error) {
      console.error('Erro ao excluir skill:', error);
      Alert.alert('Erro', 'Erro ao remover skill');
    }
  };

  const realizarLogout = () => {
    Alert.alert(
      'Confirmar Logout',
      'Deseja realmente sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await storage.limparDados();
            navigation.replace('Login');
          }
        },
      ]
    );
  };

  const renderSkillItem = ({ item }: { item: UsuarioSkill }) => {
    if (!item || !item.skill || !item.skillId) {
      console.warn('Item inválido:', item);
      return null;
    }

    return (
      <SkillItem
        skill={item.skill}
        level={item.level || 0}
        onAtualizarLevel={(novoLevel) => atualizarLevelSkill(item.skillId, novoLevel)}
        onExcluir={() => excluirSkill(item.skillId)}
        podeEditar={true}
      />
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>
        Você ainda não possui skills cadastradas.
      </Text>
      <Text style={styles.emptySubText}>
        Toque em "Adicionar Skill" para começar!
      </Text>
    </View>
  );

  const skillsJaAdicionadas = skills.map(item => item.skillId);
  console.log('Skills já adicionadas (IDs):', skillsJaAdicionadas);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.bemVindo}>Bem-vindo!</Text>
          <Text style={styles.nomeUsuario}>{usuario?.login}</Text>
        </View>
        <TouchableOpacity onPress={realizarLogout} style={styles.botaoLogout}>
          <Text style={styles.textoLogout}>Sair</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.tituloContainer}>
          <Text style={styles.titulo}>Minhas Skills</Text>
          <Text style={styles.contador}>
            {skills.length} skill{skills.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <BotaoCustomizado
          titulo="Adicionar Skill"
          onPress={() => setModalVisivel(true)}
          style={styles.botaoAdicionar}
        />

        <FlatList
          data={skills}
          renderItem={renderSkillItem}
          keyExtractor={(item, index) => item.skillId || `skill-${index}`}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={atualizarLista}
              colors={['#007AFF']}
              tintColor="#007AFF"
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={skills.length === 0 ? styles.flatListEmpty : undefined}
        />
      </View>

      <ModalAdicionarSkill
        visivel={modalVisivel}
        onFechar={() => setModalVisivel(false)}
        onAdicionarSkill={adicionarSkill}
        skillsJaAdicionadas={skillsJaAdicionadas}
      />
    </View>
  );
};