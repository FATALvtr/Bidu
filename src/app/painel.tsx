import { Redirect } from "expo-router";

// A rota permanece bloqueada até o provedor de autenticação real estar pronto.
// O design do painel foi preservado em components/PainelView.tsx.
export default function Painel() {
  return <Redirect href="/" />;
}
