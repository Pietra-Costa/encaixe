'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Botao } from '@/componentes/ui/Botao';
import { COOKIE_MENU } from '@/dominio/perfil';

const Menu = createContext({ aberto: true, trocar: () => {} });

/** No computador, o menu pode virar uma faixa só de ícones. A escolha fica guardada neste navegador. */
export function MenuRecolhivel({ abertoNoInicio, menu, children }: { abertoNoInicio: boolean; menu: ReactNode; children: ReactNode }) {
  const [aberto, setAberto] = useState(abertoNoInicio);
  function trocar() {
    setAberto(!aberto);
    document.cookie = `${COOKIE_MENU}=${aberto ? 'fechado' : 'aberto'}; path=/; max-age=31536000; samesite=lax`;
  }
  return (
    <Menu value={{ aberto, trocar }}>
      <div data-menu={aberto ? 'aberto' : 'fechado'} className="group/menu lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:data-[menu=fechado]:grid-cols-[4.5rem_minmax(0,1fr)] print:block">
        {menu}
        <div className="min-w-0 pb-16 lg:pb-0">{children}</div>
      </div>
    </Menu>
  );
}
export function BotaoMenu() {
  const { aberto, trocar } = useContext(Menu), Icone = aberto ? PanelLeftClose : PanelLeftOpen, rotulo = aberto ? 'Fechar menu' : 'Abrir menu';
  return <Botao variante="discreto" tamanho="icone" aria-label={rotulo} title={rotulo} aria-expanded={aberto} onClick={trocar} className="text-texto-suave"><Icone aria-hidden className="size-5" /></Botao>;
}
