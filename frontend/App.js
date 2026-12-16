import { cores, tipografia, componentes } from './theme';
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions
} from 'react-native';

const menu = [
  { id: 'inicio', icon: '⌂', label: 'Visão geral' },
  { id: 'pets', icon: '🐾', label: 'Meus pets' },
  { id: 'passeios', icon: '🦮', label: 'Passeios' },
  { id: 'cuidadores', icon: '👥', label: 'Cuidadores' },
  { id: 'historico', icon: '◷', label: 'Histórico' },
  { id: 'configuracoes', icon: '⚙', label: 'Configurações' }
];

export default function App() {
  const { width } = useWindowDimensions();
  const mobile = width < 760;

  const [pagina, setPagina] = useState('inicio');

  const paginaAtual = menu.find(item => item.id === pagina);

  const renderConteudo = () => {
    if (pagina === 'inicio') {
      return (
        <>
          <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>
              Olá! Bem-vindo ao BIDU 🐶
            </Text>
            <Text style={styles.welcomeText}>
              Gerencie seus pets e acompanhe seus passeios.
            </Text>
          </View>

          <View style={[styles.stats, mobile && styles.statsMobile]}>
            <StatCard icon="🐾" title="Meus pets" value="0" />
            <StatCard icon="🦮" title="Passeios" value="0" />
            <StatCard icon="👥" title="Cuidadores" value="0" />
            <StatCard icon="⭐" title="Avaliações" value="0" />
          </View>

          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Atividades recentes</Text>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>
              Nenhuma atividade por enquanto
            </Text>
            <Text style={styles.emptyText}>
              Quando você cadastrar pets ou solicitar passeios,
              as atividades aparecerão aqui.
            </Text>
          </View>

          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Acesso rápido</Text>

            <View style={[styles.quickActions, mobile && styles.statsMobile]}>
              <QuickButton
                icon="🐶"
                label="Cadastrar pet"
                onPress={() => setPagina('pets')}
              />
              <QuickButton
                icon="📍"
                label="Solicitar passeio"
                onPress={() => setPagina('passeios')}
              />
              <QuickButton
                icon="👤"
                label="Ver cuidadores"
                onPress={() => setPagina('cuidadores')}
              />
            </View>
          </View>
        </>
      );
    }

    const mensagens = {
      pets: 'Aqui você poderá cadastrar e gerenciar seus animais.',
      passeios: 'Aqui você poderá solicitar e acompanhar passeios.',
      cuidadores: 'Aqui você poderá visualizar os cuidadores disponíveis.',
      historico: 'Aqui ficará o histórico dos passeios realizados.',
      configuracoes: 'Aqui ficarão suas preferências e dados da conta.'
    };

    return (
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>
          {paginaAtual.label}
        </Text>
        <Text style={styles.emptyIcon}>{paginaAtual.icon}</Text>
        <Text style={styles.emptyTitle}>
          Área de {paginaAtual.label}
        </Text>
        <Text style={styles.emptyText}>
          {mensagens[pagina]}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {!mobile && (
        <View style={styles.sidebar}>
          <Text style={styles.logo}>🐶 BIDU</Text>
          <Text style={styles.sidebarSubtitle}>Painel de controle</Text>

          <Text style={styles.menuLabel}>MENU PRINCIPAL</Text>

          {menu.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                pagina === item.id && styles.menuActive
              ]}
              onPress={() => setPagina(item.id)}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={[
                styles.menuText,
                pagina === item.id && styles.menuTextActive
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}

          <View style={styles.sidebarFooter}>
            <Text style={styles.sidebarFooterText}>
              BIDU • Gestão de passeios
            </Text>
          </View>
        </View>
      )}

      <View style={styles.main}>
        <View style={styles.topbar}>
          {mobile ? (
            <Text style={styles.logoSmall}>🐶 BIDU</Text>
          ) : (
            <Text style={styles.breadcrumb}>
              Painel / {paginaAtual.label}
            </Text>
          )}

          <View style={styles.profile}>
            <View style={styles.avatar}>
              <Text>👤</Text>
            </View>
            {!mobile && (
              <View>
                <Text style={styles.profileName}>Minha conta</Text>
                <Text style={styles.profileRole}>Tutor</Text>
              </View>
            )}
          </View>
        </View>

        {mobile && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.mobileMenu}
          >
            {menu.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.mobileMenuItem,
                  pagina === item.id && styles.menuActive
                ]}
                onPress={() => setPagina(item.id)}
              >
                <Text style={[
                  styles.mobileMenuText,
                  pagina === item.id && styles.menuTextActive
                ]}>
                  {item.icon} {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.pageHeading}>
            <Text style={styles.pageTitle}>
              {paginaAtual.label}
            </Text>
            <Text style={styles.pageSubtitle}>
              Gerencie suas atividades no BIDU.
            </Text>
          </View>

          {renderConteudo()}

          <Text style={styles.footer}>
            BIDU © 2026 • Todos os direitos reservados.
          </Text>
        </ScrollView>
      </View>
    </View>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function QuickButton({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.quickButton} onPress={onPress}>
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: cores.fundo
  },
  sidebar: {
    width: 250,
    backgroundColor: cores.superficie,
    padding: 22,
    paddingTop: 30
  },
  logo: {
    fontSize: 29,
    fontWeight: '900',
    color: cores.texto
  },
  sidebarSubtitle: {
    color: cores.textoApoio,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 45
  },
  menuLabel: {
    color: cores.textoSuave,
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 15
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 10,
    marginBottom: 8
  },
  menuActive: {
    backgroundColor: cores.primaria
  },
  menuIcon: {
    fontSize: 18,
    marginRight: 13,
    color: cores.texto
  },
  menuText: {
    color: cores.texto,
    fontSize: 14,
    fontWeight: '600'
  },
  menuTextActive: {
    color: cores.textoSobrePrimaria,
    fontWeight: '800'
  },
  sidebarFooter: {
    marginTop: 'auto',
    paddingTop: 25
  },
  sidebarFooterText: {
    color: cores.textoSuave,
    fontSize: 11
  },
  main: {
    flex: 1,
    minWidth: 0
  },
  topbar: {
    height: 75,
    backgroundColor: cores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: cores.card,
    paddingHorizontal: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  breadcrumb: {
    color: cores.textoApoio,
    fontSize: 14
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  avatar: {
    backgroundColor: cores.card,
    padding: 10,
    borderRadius: 30
  },
  profileName: {
    fontWeight: 'bold',
    color: cores.texto,
    fontSize: 13
  },
  profileRole: {
    color: cores.textoSuave,
    fontSize: 11
  },
  content: {
    flex: 1,
    paddingHorizontal: 25
  },
  pageHeading: {
    paddingTop: 30,
    paddingBottom: 25
  },
  pageTitle: {
    color: cores.texto,
    fontSize: 27,
    fontWeight: '900'
  },
  pageSubtitle: {
    color: cores.textoApoio,
    fontSize: 14,
    marginTop: 7
  },
  welcome: {
    backgroundColor: cores.card,
    borderLeftWidth: 4,
    borderLeftColor: cores.primaria,
    padding: 23,
    borderRadius: 8,
    marginBottom: 22
  },
  welcomeTitle: {
    color: cores.texto,
    fontSize: 21,
    fontWeight: '900'
  },
  welcomeText: {
    color: cores.textoApoio,
    marginTop: 8,
    fontSize: 13
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 22
  },
  statsMobile: {
    flexDirection: 'column'
  },
  statCard: {
    flex: 1,
    minWidth: 130,
    backgroundColor: cores.superficie,
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
    borderColor: cores.card
  },
  statIcon: {
    fontSize: 23
  },
  statValue: {
    fontSize: 27,
    fontWeight: '900',
    color: cores.primaria,
    marginTop: 12
  },
  statTitle: {
    fontSize: 12,
    color: cores.textoApoio,
    marginTop: 5
  },
  panel: {
    backgroundColor: cores.superficie,
    borderRadius: 10,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: cores.card
  },
  panelTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: cores.texto,
    marginBottom: 20
  },
  emptyIcon: {
    fontSize: 38,
    textAlign: 'center',
    marginTop: 12
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: cores.texto,
    textAlign: 'center',
    marginTop: 12
  },
  emptyText: {
    color: cores.textoApoio,
    textAlign: 'center',
    lineHeight: 21,
    fontSize: 13,
    marginTop: 8,
      }
});