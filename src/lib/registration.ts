// AUTH.4.1: validação local. Nenhuma autenticação ou requisição é feita aqui.
export type RegistrationRole = "tutor" | "cuidador";

export type RegistrationInput = {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  perfil: string;
};

type Field = keyof RegistrationInput;
export type RegistrationErrors = Partial<Record<Field, string>>;

export type RegistrationResult =
  | { ok: false; errors: RegistrationErrors }
  | {
      ok: true;
      nome: string;
      email: string;
      perfilSolicitado: RegistrationRole;
    };

// A seleção do perfil é somente uma solicitação, nunca uma autorização.
// A senha não é retornada pelo validador, nem alterada ou registrada.
export function validateRegistration(
  input: RegistrationInput,
): RegistrationResult {
  const errors: RegistrationErrors = {};
  const nome = input.nome.trim();
  const email = input.email.trim().toLowerCase();
  const perfil = input.perfil;

  if (
    Array.from(nome).length < 2 ||
    Array.from(nome).length > 120 ||
    /[\x00-\x1f\x7f]/.test(input.nome)
  ) {
    errors.nome = "Informe um nome entre 2 e 120 caracteres.";
  }

  // Validação básica de entrada; confirmação do endereço será feita pelo Auth.
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Informe um e-mail válido.";
  }

  const passwordCharacters = Array.from(input.senha);
  // Limite em bytes, para evitar truncamento ou rejeição pelo bcrypt.
  const passwordBytes = passwordCharacters.reduce((total, character) => {
    const code = character.codePointAt(0) ?? 0;
    return (
      total + (code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4)
    );
  }, 0);

  if (
    passwordCharacters.length < 12 ||
    passwordBytes > 72 ||
    !input.senha.trim()
  ) {
    errors.senha =
      "Use ao menos 12 caracteres, até 72 bytes, não apenas espaços.";
  }

  if (input.confirmarSenha !== input.senha || !input.confirmarSenha) {
    errors.confirmarSenha = "As senhas precisam ser iguais.";
  }

  if (perfil !== "tutor" && perfil !== "cuidador") {
    errors.perfil = "Selecione tutor ou cuidador.";
    return { ok: false, errors };
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, nome, email, perfilSolicitado: perfil };
}
