BIDU Mobile
Aplicativo Expo SDK 58 para tutores e cuidadores.
Desenvolvimento
Na raiz do projeto, execute:
npm ci
npx expo start --clear
As rotas estão em src/app; o design compartilhado em src/components,
src/constants e src/hooks. O cliente Supabase está em src/lib.
Autenticação em preparação
O cliente Supabase fica desativado por padrão. Copie .env.example para
.env.local se ainda não existir; mantenha a flag false e a chave vazia.
Nunca coloque chaves secretas ou service_role em variáveis públicas.

Nesta fase podemos visualizar as telas de login/cadastro e alternar temas,
mas os formulários estão bloqueados. O painel redireciona para a tela inicial.
Seu componente visual está preservado em src/components/PainelView.tsx,
para integração futura exclusivamente com uma sessão real.

Não há chamadas à API antiga. Não execute os rascunhos SQL no banco remoto.
A homologação AUTH.2 usa apenas PostgreSQL descartável.
Validação
npx tsc --noEmit
npx expo lint
npx expo-doctor
node --experimental-strip-types --test scripts/auth3-config.test.mjs
A integração real, armazenamento seguro de sessão, provisionamento de perfis
e as operações de pets exigem etapas próprias de implementação e teste.
