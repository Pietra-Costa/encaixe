import 'server-only';
import { cookies } from 'next/headers';
import { ehPerfil, type Perfil } from '@/dominio/perfil';

const COOKIE_PERFIL = 'encaixe_perfil';

export async function lerPerfil(): Promise<Perfil | null> {
  const valor = (await cookies()).get(COOKIE_PERFIL)?.value;
  return ehPerfil(valor) ? valor : null;
}

export async function guardarPerfil(perfil: Perfil) {
  (await cookies()).set(COOKIE_PERFIL, perfil, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function esquecerPerfil() {
  (await cookies()).delete(COOKIE_PERFIL);
}
