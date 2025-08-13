import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  infoContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  imagem: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  textoContainer: {
    flex: 1,
  },
  nome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  descricao: {
    fontSize: 14,
    color: '#666',
    marginVertical: 4,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  labelLevel: {
    fontSize: 14,
    color: '#333',
  },
  level: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    minWidth: 30,
  },
  levelEditavel: {
    textDecorationLine: 'underline',
  },
  edicaoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputLevel: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 16,
    width: 50,
    textAlign: 'center',
  },
  botaoSalvar: {
    backgroundColor: '#4CAF50',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  botaoCancelar: {
    backgroundColor: '#f44336',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 4,
  },
  textoBotao: {
    color: 'white',
    fontWeight: 'bold',
  },
  botaoExcluir: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  textoExcluir: {
    fontSize: 20,
  },
});