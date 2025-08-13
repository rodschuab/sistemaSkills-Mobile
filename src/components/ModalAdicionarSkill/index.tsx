import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Skill } from '../SkillItem';
import { api } from '../../services/api';
import { BotaoCustomizado } from '../BotaoCustomizado';
import { styles } from "./styles"

interface ModalAdicionarSkillProps {
  visivel: boolean;
  onFechar: () => void;
  onAdicionarSkill: (skillId: string) => void;
  skillsJaAdicionadas: string[];
}

export const ModalAdicionarSkill: React.FC<ModalAdicionarSkillProps> = ({
  visivel,
  onFechar,
  onAdicionarSkill,
  skillsJaAdicionadas,
}) => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (visivel) {
      carregarSkills();
    }
  }, [visivel]);

  const carregarSkills = async () => {
    setCarregando(true);
    try {
      const response = await api.listarSkills();
      
      if (response.success && response.data) {
        const skillsDisponiveis = response.data.filter(
          skill => !skillsJaAdicionadas.includes(skill.id)
        );
        
        setSkills(skillsDisponiveis);
      } else {
        Alert.alert('Erro', response.message || 'Erro ao carregar skills');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar skills');
    } finally {
      setCarregando(false);
    }
  };

  const selecionarSkill = (skill: Skill) => {
    Alert.alert(
      'Confirmar',
      `Deseja adicionar a skill "${skill.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Adicionar',
          onPress: () => {
            onAdicionarSkill(skill.id);
            onFechar();
          }
        },
      ]
    );
  };

  return (
    <Modal
      visible={visivel}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Selecionar Skill</Text>
          <TouchableOpacity onPress={onFechar} style={styles.botaoFechar}>
            <Text style={styles.textoFechar}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.lista}>
          {carregando ? (
            <Text style={styles.textoCentralizado}>Carregando...</Text>
          ) : skills.length === 0 ? (
            <Text style={styles.textoCentralizado}>
              Nenhuma skill disponível para adicionar
            </Text>
          ) : (
            skills.map((skill) => (
              <TouchableOpacity
                key={skill.id}
                style={styles.itemSkill}
                onPress={() => selecionarSkill(skill)}
              >
                <View style={styles.infoSkill}>
                  <Text style={styles.nomeSkill}>{skill.nome}</Text>
                  <Text style={styles.descricaoSkill}>{skill.descricao}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        <View style={styles.footer}>
          <BotaoCustomizado
            titulo="Cancelar"
            onPress={onFechar}
            style={styles.botaoCancelar}
          />
        </View>
      </View>
    </Modal>
  );
};