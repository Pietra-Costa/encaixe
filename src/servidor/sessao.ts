import 'server-only';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { ehPerfil, type Perfil } from '@/dominio/perfil';

const PERFIL = 'encaixe_perfil';
const ESPACO = 'encaixe_espaco';
const OPCOES = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 60 } as const;

export async function lerSessao(): Promise<{ perfil: Perfil | null; espacoId: string | null }> {
  const pote = await cookies();
  const perfil = pote.get(PERFIL)?.value;
  const espaco = z.uuid().safeParse(pote.get(ESPACO)?.value);
  return { perfil: ehPerfil(perfil) ? perfil : null, espacoId: espaco.success ? espaco.data : null };
}
export async function guardarPerfil(perfil: Perfil) { (await cookies()).set(PERFIL, perfil, OPCOES); }
export async function guardarEspaco(id: string) { (await cookies()).set(ESPACO, id, OPCOES); }
export async function esquecerPerfil() { (await cookies()).delete(PERFIL); }
