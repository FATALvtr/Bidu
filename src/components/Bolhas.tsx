import { Pressable, StyleSheet, Text, View } from "react-native";

const LARANJA = "#F08A2E";
const CREME = "#FFF3E2";
const ESCURO = "#1A100A";

// Coleira desenhada com formas: um aro e uma plaquinha
export function Coleira({ tamanho = 72 }: { tamanho?: number }) {
  return (
    <View style={{ alignItems: "center" }}>
      <View
        style={{
          width: tamanho,
          height: tamanho * 0.62,
          borderRadius: tamanho,
          borderWidth: tamanho * 0.13,
          borderColor: LARANJA,
        }}
      />
      <View
        style={[
          styles.plaquinha,
          {
            width: tamanho * 0.42,
            height: tamanho * 0.42,
            borderRadius: tamanho,
            marginTop: -tamanho * 0.14,
          },
        ]}
      >
        <Text style={{ fontSize: tamanho * 0.2 }}>🐾</Text>
      </View>
    </View>
  );
}

// Bolhas decorativas no fundo
export function FundoBolhas() {
  const bolhas = [
    { icone: "🐶", top: 20, left: -18, size: 84 },
    { icone: "🦴", top: 130, right: -14, size: 64 },
    { icone: "🐾", bottom: 120, left: -10, size: 56 },
    { icone: "🐱", bottom: 20, right: -16, size: 90 },
  ];

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
      {bolhas.map(({ icone, size, ...posicao }) => (
        <View
          key={icone}
          style={[
            styles.bolhaFundo,
            posicao,
            { width: size, height: size, borderRadius: size },
          ]}
        >
          <Text style={{ fontSize: size * 0.42 }}>{icone}</Text>
        </View>
      ))}
    </View>
  );
}

// Botão redondo de escolha de perfil
export function BolhaPerfil({
  icone,
  titulo,
  onPress,
}: {
  icone: string;
  titulo: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.bolha, { opacity: pressed ? 0.8 : 1 }]}
    >
      <Text style={styles.bolhaIcone}>{icone}</Text>
      <Text style={styles.bolhaTitulo}>{titulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plaquinha: {
    backgroundColor: CREME,
    borderWidth: 2,
    borderColor: LARANJA,
    alignItems: "center",
    justifyContent: "center",
  },
  bolhaFundo: {
    position: "absolute",
    backgroundColor: "rgba(240,138,46,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  bolha: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: LARANJA,
    borderWidth: 6,
    borderColor: "#F6C08A",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  bolhaIcone: { fontSize: 48 },
  bolhaTitulo: { fontSize: 16, fontWeight: "800", color: ESCURO },
});
