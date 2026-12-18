import { useMemo, useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BiduButton } from "./BiduButton";
import { BiduThemeToggle, useBiduColors } from "./BiduUI";

type Aba = "pet" | "rank" | "tutor";

export type Pet = {
  id: string;
  nome: string;
  especie: string;
  raca: string | null;
  idade: number | null;
  porte: string | null;
};

const PET_VAZIO = { nome: "", especie: "", raca: "", idade: "", porte: "" };

export type PainelViewProps = {
  usuario: { nome: string; email: string; tipoPerfil: "tutor" | "cuidador" };
  pets: Pet[] | null;
  onSalvarPet: (pet: {
    nome: string;
    especie: string;
    raca: string;
    idade: number | null;
    porte: string;
  }) => Promise<{ ok: boolean; mensagem: string }>;
  onSair: () => Promise<void>;
};

// Componente visual. O futuro controlador autenticado fornecerá dados e ações.
// Não montar em uma rota pública ou a partir de parâmetros de URL.
export function PainelView({
  usuario,
  pets,
  onSalvarPet,
  onSair,
}: PainelViewProps) {
  const c = useBiduColors();
  const styles = useMemo(() => criarEstilos(c), [c]);

  const [aba, setAba] = useState<Aba>("pet");
  const [perfilAberto, setPerfilAberto] = useState(false);
  const [form, setForm] = useState(PET_VAZIO);
  const [aviso, setAviso] = useState("");
  const [deixarDepois, setDeixarDepois] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const mudar = (campo: keyof typeof PET_VAZIO) => (valor: string) =>
    setForm((atual) => ({ ...atual, [campo]: valor }));

  async function salvarPet() {
    if (salvando) return;
    if (!form.nome.trim() || !form.especie.trim()) {
      setAviso("Informe nome e espécie do pet.");
      return;
    }
    if (form.idade && !/^\d+$/.test(form.idade)) {
      setAviso("A idade deve ser um número inteiro.");
      return;
    }
    setSalvando(true);
    try {
      const { ok, mensagem } = await onSalvarPet({
        ...form,
        idade: form.idade ? Number(form.idade) : null,
      });
      setAviso(mensagem);
      if (ok) {
        setForm(PET_VAZIO);
      }
    } catch {
      setAviso("Não foi possível salvar o pet.");
    } finally {
      setSalvando(false);
    }
  }

  async function sair() {
    try {
      await onSair();
    } catch {
      setAviso("Não foi possível encerrar a sessão. Tente novamente.");
    }
  }

  function abrirCadastro() {
    setAviso("");
    setPerfilAberto(true);
  }

  const mostrarConvite =
    usuario.tipoPerfil === "cuidador" && pets?.length === 0 && !deixarDepois;

  const abas: { id: Aba; icone: string; nome: string }[] = [
    { id: "pet", icone: "🐾", nome: "Pet" },
    { id: "rank", icone: "🏆", nome: "Rank" },
    {
      id: "tutor",
      icone: "👤",
      nome: usuario.tipoPerfil === "tutor" ? "Tutor" : "Cuidador",
    },
  ];

  return (
    <SafeAreaView style={styles.tela}>
      {/* Área de perfil no topo */}
      <View style={styles.topo}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: perfilAberto }}
          onPress={() => {
            setAviso("");
            setPerfilAberto(!perfilAberto);
          }}
          style={styles.perfilBotao}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>
              {usuario.nome.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.topoNome}>Olá, {usuario.nome}</Text>
            <Text style={styles.topoTipo}>{usuario.tipoPerfil}</Text>
          </View>
          <Text style={styles.topoNome}>{perfilAberto ? "✕" : "✏️"}</Text>
        </Pressable>
        <BiduThemeToggle />
      </View>

      <ScrollView
        contentContainerStyle={styles.rolagem}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.conteudo}>
          {perfilAberto ? (
            <View style={styles.cartao}>
              <Text style={styles.titulo}>Cadastrar pet 🐶</Text>
              {(
                [
                  ["nome", "Nome do pet"],
                  ["especie", "Espécie (cachorro, gato...)"],
                  ["raca", "Raça"],
                  ["idade", "Idade (anos)"],
                ] as const
              ).map(([campo, rotulo]) => (
                <TextInput
                  key={campo}
                  style={styles.campo}
                  placeholder={rotulo}
                  placeholderTextColor={c.textSecondary}
                  accessibilityLabel={rotulo}
                  keyboardType={campo === "idade" ? "number-pad" : "default"}
                  value={form[campo]}
                  onChangeText={mudar(campo)}
                />
              ))}

              <Text style={styles.texto}>Porte</Text>
              <View style={styles.linha}>
                {["Pequeno", "Médio", "Grande"].map((porte) => (
                  <Pressable
                    key={porte}
                    accessibilityRole="button"
                    accessibilityState={{ selected: form.porte === porte }}
                    onPress={() => mudar("porte")(porte)}
                    style={[
                      styles.chip,
                      form.porte === porte && styles.chipAtivo,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipTexto,
                        form.porte === porte && styles.chipTextoAtivo,
                      ]}
                    >
                      {porte}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}
              <BiduButton
                label={salvando ? "Salvando..." : "Salvar pet"}
                disabled={salvando}
                onPress={salvarPet}
              />
            </View>
          ) : aba === "pet" ? (
            <>
              {mostrarConvite && (
                <View style={[styles.cartao, styles.convite]}>
                  <Text style={styles.titulo}>Você também tem um pet? 🐾</Text>
                  <Text style={styles.texto}>
                    Cadastre o seu agora ou deixe para depois.
                  </Text>
                  <BiduButton
                    label="Cadastrar meu pet"
                    onPress={abrirCadastro}
                  />
                  <BiduButton
                    label="Cadastrar mais tarde"
                    secondary
                    onPress={() => setDeixarDepois(true)}
                  />
                </View>
              )}

              <Text style={styles.titulo}>Meus pets</Text>
              {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}
              {pets?.length === 0 && (
                <Text style={styles.texto}>Nenhum pet cadastrado ainda.</Text>
              )}
              {pets?.map((pet) => (
                <View key={pet.id} style={styles.cartao}>
                  <Text style={styles.petNome}>🐶 {pet.nome}</Text>
                  <Text style={styles.texto}>
                    {[
                      pet.especie,
                      pet.raca,
                      pet.idade != null ? `${pet.idade} ano(s)` : null,
                      pet.porte,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </Text>
                </View>
              ))}
              <BiduButton label="+ Adicionar pet" onPress={abrirCadastro} />
            </>
          ) : aba === "rank" ? (
            <View style={styles.cartao}>
              <Text style={styles.titulo}>Ranking 🏆</Text>
              <Text style={styles.texto}>
                Em breve: os cuidadores mais bem avaliados.
              </Text>
            </View>
          ) : (
            <View style={styles.cartao}>
              <Text style={styles.titulo}>Meu perfil</Text>
              <Text style={styles.texto}>Nome: {usuario.nome}</Text>
              <Text style={styles.texto}>E-mail: {usuario.email}</Text>
              <Text style={styles.texto}>Perfil: {usuario.tipoPerfil}</Text>
              {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}
              <BiduButton label="Sair" onPress={sair} />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Menu flutuante: a aba ativa vira uma bolinha */}
      <View style={styles.menu}>
        {abas.map((item) => {
          const ativa = aba === item.id && !perfilAberto;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              onPress={() => {
                setAba(item.id);
                setPerfilAberto(false);
                setAviso("");
              }}
              style={[styles.item, ativa && styles.itemAtivo]}
            >
              <Text style={{ fontSize: ativa ? 30 : 24 }}>{item.icone}</Text>
              {!ativa && <Text style={styles.itemNome}>{item.nome}</Text>}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function criarEstilos(c: ReturnType<typeof useBiduColors>) {
  return StyleSheet.create({
    tela: { flex: 1, backgroundColor: c.background },
    topo: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 20,
      backgroundColor: c.backgroundElement,
      borderBottomWidth: 1,
      borderColor: c.border,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    perfilBotao: {
      flex: 1,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    avatar: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: c.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarTexto: { fontSize: 22, fontWeight: "900", color: c.onPrimary },
    topoNome: { fontSize: 18, fontWeight: "800", color: c.text },
    topoTipo: { color: c.textSecondary, textTransform: "capitalize" },
    rolagem: { padding: 20, paddingBottom: 130, alignItems: "center" },
    conteudo: { width: "100%", maxWidth: 480, gap: 14 },
    cartao: {
      backgroundColor: c.backgroundElement,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: c.border,
      padding: 18,
      gap: 12,
    },
    convite: { borderColor: c.primary, borderWidth: 2 },
    titulo: { fontSize: 22, fontWeight: "800", color: c.text },
    texto: { fontSize: 16, color: c.textSecondary },
    petNome: { fontSize: 18, fontWeight: "800", color: c.text },
    aviso: { color: c.link, fontWeight: "700" },
    campo: {
      backgroundColor: c.background,
      color: c.text,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: c.border,
      paddingHorizontal: 20,
      paddingVertical: 12,
      fontSize: 16,
    },
    linha: { flexDirection: "row", gap: 8 },
    chip: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 12,
      borderRadius: 999,
      backgroundColor: c.background,
    },
    chipAtivo: { backgroundColor: c.primary },
    chipTexto: { fontWeight: "700", color: c.text },
    chipTextoAtivo: { color: c.onPrimary },
    menu: {
      position: "absolute",
      bottom: 20,
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 8,
      borderRadius: 999,
      backgroundColor: c.backgroundElement,
      borderWidth: 1,
      borderColor: c.border,
    },
    item: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: "center",
      justifyContent: "center",
    },
    itemAtivo: { backgroundColor: c.primary },
    itemNome: { fontSize: 12, color: c.textSecondary },
  });
}
