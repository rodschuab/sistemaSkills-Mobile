import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Image
} from 'react-native';
import { Skill } from '../../types';
import { SkillImage } from '../SkillImage/SkillImage';
import { styles } from "./styles";

interface SkillItemProps {
  skill: Skill;
  level: number;
  onAtualizarLevel: (novoLevel: number) => void;
  onExcluir: () => void;
  podeEditar: boolean;
}

export const SkillItem: React.FC<SkillItemProps> = ({
  skill,
  level,
  onAtualizarLevel,
  onExcluir,
  podeEditar,
}) => {
  const [editandoLevel, setEditandoLevel] = useState(false);
  const [novoLevel, setNovoLevel] = useState(level.toString());

  const confirmarEdicaoLevel = () => {
    const levelNumerico = parseInt(novoLevel);
    if (isNaN(levelNumerico) || levelNumerico < 1 || levelNumerico > 10) {
      Alert.alert('Erro', 'Level deve ser um número entre 1 e 10');
      return;
    }
    onAtualizarLevel(levelNumerico);
    setEditandoLevel(false);
  };

  const cancelarEdicao = () => {
    setNovoLevel(level.toString());
    setEditandoLevel(false);
  };

  const confirmarExclusao = () => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir a skill "${skill.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: onExcluir },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.infoContainer}>
        <SkillImage 
          skillNome={skill.nome} 
          size={48}
          style={styles.imagem}
        />
        
        <View style={styles.textoContainer}>
          <Text style={styles.nome}>{skill.nome}</Text>
          <Text style={styles.descricao}>{skill.descricao}</Text>
          
          <View style={styles.levelContainer}>
            <Text style={styles.labelLevel}>Level: </Text>
            {editandoLevel ? (
              <View style={styles.edicaoContainer}>
                <TextInput
                  style={styles.inputLevel}
                  value={novoLevel}
                  onChangeText={setNovoLevel}
                  keyboardType="numeric"
                  maxLength={2}
                />
                <TouchableOpacity
                  style={styles.botaoSalvar}
                  onPress={confirmarEdicaoLevel}
                >
                  <Text style={styles.textoBotao}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botaoCancelar}
                  onPress={cancelarEdicao}
                >
                  <Text style={styles.textoBotao}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => podeEditar && setEditandoLevel(true)}
                disabled={!podeEditar}
              >
                <Text style={[styles.level, podeEditar && styles.levelEditavel]}>
                  {level}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {podeEditar && (
        <TouchableOpacity
          style={styles.botaoExcluir}
          onPress={confirmarExclusao}
        >
          <Text style={styles.textoExcluir}>🗑️</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export { Skill };