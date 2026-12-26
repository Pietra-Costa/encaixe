'use server';

import { redirect } from 'next/navigation';
import { ehPerfil } from '@/dominio/perfil';
import type { Resultado } from '@/dominio/resultado';
import { garantirEspaco, recomecar } from '@/servidor/espaco';
import { esquecerPerfil, guardarPerfil } from '@/servidor/sessao';

export async function entrar(formulario: FormData) {
  const perfil = formulario.get('perfil');
  if (!ehPerfil(perfil)) redirect('/');
  await garantirEspaco();
  await guardarPerfil(perfil);
  redirect('/atendimento');
}
export async function trocarPerfil() {
  await esquecerPerfil();
  redirect('/');
}
export async function recomecarDemonstracao(): Promise<Resultado> {
  return recomecar();
}
