'use server';

import { redirect } from 'next/navigation';
import { ehPerfil } from '@/dominio/perfil';
import { esquecerPerfil, guardarPerfil } from '@/servidor/sessao';

export async function entrar(formulario: FormData) {
  const perfil = formulario.get('perfil');
  if (!ehPerfil(perfil)) redirect('/');
  await guardarPerfil(perfil);
  redirect('/atendimento');
}

export async function trocarPerfil() {
  await esquecerPerfil();
  redirect('/');
}
