import React from 'react';
import { TouchableOpacity, Text, ViewStyle, TextStyle } 
from 'react-native';
import { styles } from "./styles"


interface BotaoCustomizadoProps {
  titulo: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
}

export const BotaoCustomizado: React.FC<BotaoCustomizadoProps> = ({
  titulo,
  onPress,
  style,
  textStyle,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.botao,
        style,
        disabled && styles.botaoDisabled
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.textoBotao, textStyle]}>{titulo}</Text>
    </TouchableOpacity>
  );
};