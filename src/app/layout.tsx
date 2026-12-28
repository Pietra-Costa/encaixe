import type { Metadata, Viewport } from 'next';
import { Archivo, Bricolage_Grotesque } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const texto = Archivo({ subsets: ['latin'], variable: '--fonte-texto' });
const titulo = Bricolage_Grotesque({ subsets: ['latin'], variable: '--fonte-titulo' });

export const metadata: Metadata = {
  metadataBase: new URL('https://encaixe-three.vercel.app'),
  title: { default: 'Encaixe', template: '%s | Encaixe' },
  description: 'O CRM da loja de planejados: a conversa do cliente vira projeto 3D e proposta.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function LayoutRaiz({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${texto.variable} ${titulo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
