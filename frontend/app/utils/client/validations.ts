export function validarEmail(email: string): string | null {
  if (!email.trim()) return 'E-mail é obrigatório';
  if (!email.includes('@')) return 'E-mail inválido';
  return null;
}

export function validarSenha(senha: string): string | null {
  if (!senha.trim()) return 'Senha é obrigatória';

  if (senha.length < 8) return 'A senha deve ter pelo menos 8 caracteres';

  if (!/[A-Z]/.test(senha)) return 'A senha deve conter pelo menos uma letra maiúscula';

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(senha)) {
    return 'A senha deve conter pelo menos um caractere especial';
  }

  return null;
}

export function validarRole(role: string): string | null {
  if (role !== 'client') return 'Usuário não é administrador';
  return null;
}

export function validarAgendamento(data: string, horario: string, salaId: number): string | null {
  if (!data || !data.trim()) {
    return "Data é obrigatória";
  }
  if (!horario || !horario.trim()) {
    return "Horário é obrigatório";
  }
  if (!salaId || salaId <= 0) {
    return "Sala é obrigatória";
  }
  return null;
}


