import React from 'react';
import { View, Image, Text, StyleSheet, ImageSourcePropType } from 'react-native';
import { obterImagemSkill } from '../../utils/skillImages';

interface SkillImageProps {
  skillNome: string;
  size?: number;
  style?: any;
}

export const SkillImage: React.FC<SkillImageProps> = ({ 
  skillNome, 
  size = 48, 
  style 
}) => {
  const imagemEscolhida = obterImagemSkill(skillNome);
  
  if (!imagemEscolhida) {
    return (
      <View 
        style={[
          styles.fallbackContainer,
          { 
            width: size, 
            height: size,
            borderRadius: size * 0.16 
          },
          style
        ]}
      >
        <Text style={[
          styles.fallbackText,
          { fontSize: size * 0.4 } 
        ]}>
          {skillNome.charAt(0).toUpperCase()}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={imagemEscolhida}
      style={[
        styles.skillImage,
        { 
          width: size, 
          height: size,
          borderRadius: size * 0.16
        },
        style
      ]}
      resizeMode="contain"
      onError={(error) => {
        console.log(`Erro ao carregar imagem: ${skillNome}`, error);
      }}
    />
  );
};

const styles = StyleSheet.create({
  skillImage: {
    backgroundColor: '#F3F4F6',
  },
  fallbackContainer: {
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: 'white',
    fontWeight: 'bold',
  },
});