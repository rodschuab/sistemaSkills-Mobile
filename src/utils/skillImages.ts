import { ImageSourcePropType } from 'react-native';

export const SKILL_IMAGES: { [key: string]: ImageSourcePropType } = {
  'Java': require('../../assets/java.png'),
  'JavaScript': require('../../assets/javascript.png'),
  'Node.js': require('../../assets/node.png'),
  'Python': require('../../assets/python.png'),
  'React': require('../../assets/react.png'),
};

export const obterImagemSkill = (skillNome: string): ImageSourcePropType | null => {
  if (skillNome && SKILL_IMAGES[skillNome]) {
    return SKILL_IMAGES[skillNome];
  }

  return null;
};