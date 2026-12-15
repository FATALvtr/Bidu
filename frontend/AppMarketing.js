import { cores, tipografia, componentes } from './theme';
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Alert
} from 'react-native';

export default function App() {
  const { width } = useWindowDimensions();
  const mobile = width < 700;
  const scrollRef = useRef(null);
  const [sections, setSections] = useState({});

  const registerSection = (name, event) => {
    setSections(previous => ({
      ...previous,
      [name]: event.nativeEvent.layout.y
    }));
  };

  const goTo = (name) => {
    scrollRef.current?.scrollTo({
      y: sections[name] || 0,
      animated: true
    });
  };

  const waitlist = () => {
    Alert.alert(
      'Lista de espera',
      'A lista de espera do BIDU estará disponível em breve!'
    );
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* CABEÇALHO */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => goTo('inicio')}>
          <Text style={styles.logo}>🐶 BIDU</Text>
        </TouchableOpacity>

        {!mobile && (
          <View style={styles.nav}>
            <TouchableOpacity onPress={() => goTo('como')}>
              <Text style={styles.navText}>Como funciona</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goTo('confianca')}>
              <Text style={styles.navText}>Confiança</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goTo('cuidador')}>
              <Text style={styles.navText}>Seja cuidador</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goTo('perguntas')}>
              <Text style={styles.navText}>Perguntas</Text>
            </TouchableOpacity>
          </View>
        )}

        {mobile && (
          <TouchableOpacity onPress={() => goTo('como')}>
            <Text style={styles.menu}>☰</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* APRESENTAÇÃO */}
      <View
        style={[styles.hero, mobile && styles.heroMobile]}
        onLayout={(event) => registerSection('inicio', event)}
      >
        <View style={styles.heroContent}>
          <Text style={styles.tag}>PASSEIOS COM CUIDADO E CONFIANÇA</Text>

          <Text style={styles.heroTitle}>
            Seu melhor amigo pediu um passeio.
          </Text>

          <Text style={styles.heroDescription}>
            O Bidu leva um cuidador treinado até a sua casa.
            Você acompanha o trajeto ao vivo, do início ao fim.
          </Text>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={waitlist}
            >
              <Text style={styles.primaryButtonText}>
                Entrar na lista de espera
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => goTo('como')}
            >
              <Text style={styles.secondaryButtonText}>
                Ver como funciona →
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* DEMONSTRAÇÃO ILUSTRATIVA */}
        <View style={styles.walkCard}>
          <View style={styles.walkHeader}>
            <View>
              <Text style={styles.walkLabel}>PASSEIO EM ANDAMENTO</Text>
              <Text style={styles.walkTime}>28 min · 1,3 km</Text>
            </View>
            <Text style={styles.live}>● AO VIVO</Text>
          </View>

          <View style={styles.mapDemo}>
            <View style={styles.mapStreetOne} />
            <View style={styles.mapStreetTwo} />
            <View style={styles.mapStreetThree} />

            <View style={styles.routeLine} />

            <View style={styles.startPoint}>
              <Text>🏠</Text>
            </View>

            <View style={styles.dogPoint}>
              <Text>🐕</Text>
            </View>

            <View style={styles.endPoint}>
              <Text>📍</Text>
            </View>
          </View>

          <Text style={styles.illustrative}>
            Exemplo ilustrativo
          </Text>
        </View>
      </View>

      {/* COMO FUNCIONA */}
      <View
        style={styles.section}
        onLayout={(event) => registerSection('como', event)}
      >
        <Text style={styles.eyebrow}>SIMPLES E PRÁTICO</Text>
        <Text style={styles.sectionTitle}>
          Do pedido ao passeio, em quatro passos
        </Text>

        <View style={[styles.steps, mobile && styles.stepsMobile]}>
          {[
            ['01', '🐕', 'Peça o passeio',
              'Cadastre o seu pet e escolha o dia, o horário e a duração.'],
            ['02', '🤝', 'Escolha o cuidador',
              'Veja a nota e o nível de cada um. Escolha uma rota ou deixe o cuidador decidir.'],
            ['03', '📍', 'Acompanhe ao vivo',
              'O cuidador vai até sua casa e você acompanha o trajeto no mapa.'],
            ['04', '⭐', 'Receba o resumo e avalie',
              'Veja o tempo e a distância e avalie a experiência.']
          ].map((item) => (
            <View style={styles.stepCard} key={item[0]}>
              <Text style={styles.stepNumber}>{item[0]}</Text>
              <Text style={styles.stepEmoji}>{item[1]}</Text>
              <Text style={styles.stepTitle}>{item[2]}</Text>
              <Text style={styles.cardDescription}>{item[3]}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* CONFIANÇA */}
      <View
        style={styles.trustSection}
        onLayout={(event) => registerSection('confianca', event)}
      >
        <View style={styles.trustIntro}>
          <Text style={styles.eyebrow}>CUIDADO EM CADA DETALHE</Text>
          <Text style={styles.sectionTitle}>
            Mais tranquilidade para você. Mais carinho para seu pet.
          </Text>
        </View>

        {[
          ['📍', 'Rastreio ao vivo',
            'Veja onde seu pet está durante todo o passeio.'],
          ['🛡️', 'Cuidadores selecionados e treinados',
            'Cadastro com documento, treinamento e avaliações.'],
          ['🗺️', 'Rotas definidas',
            'Trajetos pensados para passear com segurança.'],
          ['🧹', 'Coleta de dejetos incluída',
            'O cuidador recolhe e confirma no aplicativo.']
        ].map((item, index) => (
          <View style={styles.trustCard} key={index}>
            <Text style={styles.trustIcon}>{item[0]}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.trustTitle}>{item[1]}</Text>
              <Text style={styles.cardDescription}>{item[2]}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* NÍVEIS */}
      <View style={styles.section}>
        <Text style={styles.eyebrow}>CONQUISTAS BIDU</Text>
        <Text style={styles.sectionTitle}>
          Quem cuida bem sobe de nível
        </Text>
        <Text style={styles.sectionDescription}>
          Cuidadores ganham níveis pelas notas, pontualidade
          e passeios concluídos. Os pets também conquistam
          novos níveis a cada passeio.
        </Text>

        <View style={[styles.levels, mobile && styles.stepsMobile]}>
          <View style={styles.levelCard}>
            <Text style={styles.levelEmoji}>🏅</Text>
            <Text style={styles.levelTitle}>Cuidador</Text>
            <Text style={styles.levelList}>
              Iniciante · Dedicado · Destaque · Elite Bidu
            </Text>
          </View>

          <View style={styles.levelCard}>
            <Text style={styles.levelEmoji}>🐾</Text>
            <Text style={styles.levelTitle}>Pet</Text>
            <Text style={styles.levelList}>
              Filhote · Explorador · Atleta · Lenda
            </Text>
          </View>
        </View>
      </View>

      {/* SEJA CUIDADOR */}
      <View
        style={styles.caregiver}
        onLayout={(event) => registerSection('cuidador', event)}
      >
        <Text style={styles.caregiverEmoji}>🐕‍🦺</Text>
        <Text style={styles.caregiverTitle}>
          Gosta de bicho e de caminhar?
          Seja um cuidador Bidu.
        </Text>
        <Text style={styles.caregiverDescription}>
          Cadastro com documento, treinamento antes do
          primeiro passeio e pagamento pelo aplicativo.
        </Text>
        <TouchableOpacity
          style={styles.lightButton}
          onPress={waitlist}
        >
          <Text style={styles.lightButtonText}>
            Quero ser cuidador →
          </Text>
        </TouchableOpacity>
      </View>

      {/* PERGUNTAS */}
      <View
        style={styles.section}
        onLayout={(event) => registerSection('perguntas', event)}
      >
        <Text style={styles.eyebrow}>DÚVIDAS FREQUENTES</Text>
        <Text style={styles.sectionTitle}>Perguntas frequentes</Text>

        {[
          ['O rastreio funciona o tempo todo?',
            'Funciona durante todo o passeio. Fora dele, a localização do cuidador não é compartilhada.'],
          ['Como os cuidadores são escolhidos?',
            'Eles passam por cadastro com documento e treinamento antes da liberação do perfil.'],
          ['Como eu pago?',
            'O pagamento será feito pelo próprio aplicativo, conforme a implementação do serviço.'],
          ['Quando o Bidu começa a funcionar?',
            'Estamos em fase de validação. Entre na lista de espera para ser avisado.']
        ].map((item, index) => (
          <View style={styles.faqCard} key={index}>
            <Text style={styles.faqQuestion}>{item[0]}</Text>
            <Text style={styles.cardDescription}>{item[1]}</Text>
          </View>
        ))}
      </View>

      {/* CHAMADA FINAL */}
      <View style={styles.finalSection}>
        <Text style={styles.finalTitle}>
          Seu pet merece o próximo passeio.
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={waitlist}
        >
          <Text style={styles.primaryButtonText}>
            Entrar na lista de espera
          </Text>
        </TouchableOpacity>
        <Text style={styles.finalNote}>
          A lista de espera abre em breve. Volte para conferir.
        </Text>
      </View>

      {/* RODAPÉ */}
      <View style={styles.footer}>
        <Text style={styles.footerLogo}>🐶 BIDU</Text>
        <Text style={styles.footerText}>
          © 2026 Bidu. Projeto em fase de validação.
        </Text>
        <Text style={styles.footerText}>
          BIDU • projeto em desenvolvimento • BIDU@gmail.com
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFCF8'
  },
  header: {
    minHeight: 76,
    paddingHorizontal: 35,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EEE8'
  },
  logo: {
    fontSize: 27,
    fontWeight: '900',
    color: '#00A94F'
  },
  nav: {
    flexDirection: 'row',
    gap: 30
  },
  navText: {
    color: '#244A35',
    fontWeight: '600',
    fontSize: 14
  },
  menu: {
    fontSize: 27,
    color: '#244A35'
  },
  hero: {
    backgroundColor: '#E8F6EB',
    paddingHorizontal: 55,
    paddingVertical: 65,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 45
  },
  heroMobile: {
    paddingHorizontal: 22,
    paddingVertical: 40,
    flexDirection: 'column'
  },
  heroContent: {
    flex: 1
  },
  tag: {
    color: '#008C46',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 18
  },
  heroTitle: {
    color: '#174D2B',
    fontSize: 48,
    fontWeight: '900',
    lineHeight: 55,
    marginBottom: 18
  },
  heroDescription: {
    color: '#536B59',
    fontSize: 17,
    lineHeight: 27,
    marginBottom: 28
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 15
  },
  primaryButton: {
    backgroundColor: '#00B956',
    paddingVertical: 16,
    paddingHorizontal: 23,
    borderRadius: 10,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14
  },
  secondaryButton: {
    padding: 14
  },
  secondaryButtonText: {
    color: '#176139',
    fontWeight: '700'
  },
  walkCard: {
    flex: 1,
    maxWidth: 470,
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 20,
    elevation: 5
  },
  walkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  walkLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#75877A',
    letterSpacing: 1
  },
  walkTime: {
    fontSize: 21,
    fontWeight: '900',
    color: '#174D2B',
    marginTop: 5
  },
  live: {
    fontSize: 10,
    fontWeight: '900',
    color: '#00A94F'
  },
  mapDemo: {
    height: 235,
    backgroundColor: '#EAF2E8',
    borderRadius: 13,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center'
  },
  mapStreetOne: {
    position: 'absolute',
    width: '130%',
    height: 27,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '25deg' }]
  },
  mapStreetTwo: {
    position: 'absolute',
    width: '130%',
    height: 22,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '-35deg' }]
  },
  mapStreetThree: {
    position: 'absolute',
    width: 20,
    height: '120%',
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '12deg' }]
  },
  routeLine: {
    width: 155,
    height: 6,
    backgroundColor: '#00B956',
    borderRadius: 10,
    transform: [{ rotate: '-28deg' }]
  },
  startPoint: {
    position: 'absolute',
    left: '16%',
    top: '22%',
    backgroundColor: '#FFFFFF',
    padding: 9,
    borderRadius: 30
  },
  dogPoint: {
    position: 'absolute',
    left: '47%',
    top: '42%',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 30
  },
  endPoint: {
    position: 'absolute',
    right: '15%',
    bottom: '20%',
    backgroundColor: '#FFFFFF',
    padding: 9,
    borderRadius: 30
  },
  illustrative: {
    textAlign: 'center',
    color: '#88958A',
    fontSize: 11,
    marginTop: 12
  },
  section: {
    paddingHorizontal: 45,
    paddingVertical: 65
  },
  eyebrow: {
    color: '#009B4D',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 12
  },
  sectionTitle: {
    color: '#174D2B',
    fontWeight: '900',
    fontSize: 34,
    marginBottom: 25
  },
  sectionDescription: {
    color: '#637368',
    fontSize: 16,
    lineHeight: 25,
    marginBottom: 25
  },
  steps: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18
  },
  stepsMobile: {
    flexDirection: 'column'
  },
  stepCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    padding: 23,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E8EFE8'
  },
  stepNumber: {
    color: '#00A94F',
    fontWeight: '900',
    fontSize: 13
  },
  stepEmoji: {
    fontSize: 30,
    marginTop: 20,
    marginBottom: 15
  },
  stepTitle: {
    color: '#174D2B',
    fontWeight: '800',
    fontSize: 18,
    marginBottom: 10
  },
  cardDescription: {
    color: '#66736A',
    fontSize: 14,
    lineHeight: 22
  },
  trustSection: {
    backgroundColor: '#EAF6ED',
    paddingHorizontal: 45,
    paddingVertical: 60,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18
  },
  trustIntro: {
    width: '100%',
    maxWidth: 700
  },
  trustCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 14
  },
  trustIcon: {
    fontSize: 28
  },
  trustTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#174D2B',
    marginBottom: 7
  },
  levels: {
    flexDirection: 'row',
    gap: 20
  },
  levelCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E8EFE8',
    padding: 25
  },
  levelEmoji: {
    fontSize: 35,
    marginBottom: 15
  },
  levelTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#174D2B',
    marginBottom: 10
  },
  levelList: {
    color: '#637368',
    lineHeight: 24
  },
  caregiver: {
    backgroundColor: '#174D2B',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 65
  },
  caregiverEmoji: {
    fontSize: 50,
    marginBottom: 20
  },
  caregiverTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    maxWidth: 650,
    marginBottom: 15
  },
  caregiverDescription: {
    color: '#D5E9D9',
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
    maxWidth: 600,
    marginBottom: 25
  },
  lightButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 25,
    borderRadius: 10
  },
  lightButtonText: {
    color: '#174D2B',
    fontWeight: '900'
  },
  faqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 22,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8EFE8'
  },
  faqQuestion: {
    color: '#174D2B',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 9
  },
  finalSection: {
    backgroundColor: '#E8F6EB',
    alignItems: 'center',
    padding: 55
  },
  finalTitle: {
    color: '#174D2B',
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 25
  },
  finalNote: {
    color: '#66736A',
    fontSize: 12,
    marginTop: 15
  },
  footer: {
    backgroundColor: '#123D25',
    padding: 30,
    alignItems: 'center',
    gap: 10
  },
  footerLogo: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 24
  },
  footerText: {
    color: '#D5E9D9',
    fontSize: 12,
    textAlign: 'center'
  }
});
