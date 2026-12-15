// Identidade visual do BIDU (mesma do site de lançamento)

export const cores = {
  // Base
  fundo: '#1A100A',          // fundo das telas
  superficie: '#321D0E',     // áreas secundárias
  card: '#4A2A14',           // cards elevados

  // Texto
  texto: '#FFF3E2',          // títulos e texto principal
  textoApoio: '#E9D6BD',     // parágrafos e descrições
  textoSuave: '#A69B8E',     // rótulos discretos

  // Ação
  primaria: '#F08A2E',       // botão principal, destaques, passos
  textoSobrePrimaria: '#1A100A',
  borda: '#FFF3E2',          // botões outline

  // Estados dos passeios
  pendente: '#F08A2E',
  aceito: '#E9B44C',
  concluido: '#7FB77E',
  erro: '#E5604D'
};

export const tipografia = {
  titulo: { fontSize: 40, fontWeight: '900', lineHeight: 44, color: cores.texto },
  subtitulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  corpo: { fontSize: 16, lineHeight: 24, color: cores.textoApoio },
  rotulo: { fontSize: 13, fontWeight: '600', color: cores.textoSuave }
};

export const raios = {
  card: 8,
  botao: 999,   // formato pílula
  circulo: 999
};

export const espacos = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40
};

// Estilos prontos (use com StyleSheet ou direto em style={[...]})
export const componentes = {
  botaoPrimario: {
    backgroundColor: cores.primaria,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: raios.botao,
    alignItems: 'center'
  },
  textoBotaoPrimario: {
    color: cores.textoSobrePrimaria,
    fontWeight: '800',
    fontSize: 16
  },
  botaoContorno: {
    borderWidth: 2,
    borderColor: cores.borda,
    paddingVertical: 12,
    paddingHorizontal: 26,
    borderRadius: raios.botao,
    alignItems: 'center'
  },
  textoBotaoContorno: {
    color: cores.texto,
    fontWeight: '800',
    fontSize: 16
  },
  card: {
    backgroundColor: cores.card,
    borderRadius: raios.card,
    borderLeftWidth: 4,
    borderLeftColor: cores.primaria,
    padding: espacos.md
  }
};