import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BotaoMenu, MenuRecolhivel } from '@/componentes/crm/MenuRecolhivel';
import { TemaLoja } from '@/componentes/marca/TemaLoja';
import { Abas } from '@/componentes/ui/Abas';
import { Botao } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { BotaoGaveta, ConteudoGaveta, Gaveta } from '@/componentes/ui/Gaveta';
import { ehPerfil } from '@/dominio/perfil';

describe('Botao', () => {
  it('muda de aparência pela propriedade', () => {
    expect(html(<Botao>Enviar</Botao>)).toContain('bg-acao');
    expect(html(<Botao variante="perigo">Excluir</Botao>)).toContain('bg-alerta');
  });
  it('não envia formulário sem querer', () => expect(html(<Botao>Ver</Botao>)).toContain('type="button"'));
  it('bloqueia o toque enquanto carrega', () => {
    const saida = html(<Botao carregando>Salvando</Botao>);
    expect(saida).toContain('disabled=""');
    expect(saida).toContain('aria-busy="true"');
  });
});

describe('Campo', () => {
  it('liga rótulo, campo e erro', () => {
    const saida = html(<Campo id="altura" rotulo="Altura" erro="Falta a altura" />);
    expect(saida).toContain('for="altura"');
    expect(saida).toContain('aria-describedby="altura-nota"');
    expect(saida).toContain('aria-invalid="true"');
  });
});

describe('TemaLoja', () => {
  const tema = (corPrincipal: string) => html(<TemaLoja marca={{ nome: 'Teste', corPrincipal, corApoio: '#FFFFFF' }}>x</TemaLoja>);
  it('troca a cor de ação e mantém o texto legível', () => {
    expect(tema('#6E2436')).toContain('--sobre-acao:var(--branco)');
    expect(tema('#F5C400')).toContain('--sobre-acao:var(--grafite)');
  });
  it('não usa cor clara nos títulos', () => expect(tema('#F5C400')).toContain('--titulo:var(--grafite)'));
});

describe('perfil', () => {
  it('aceita só os perfis existentes', () => {
    expect(ehPerfil('rute')).toBe(true);
    expect(ehPerfil('admin')).toBe(false);
    expect(ehPerfil('toString')).toBe(false);
  });
});

describe('MenuRecolhivel', () => {
  const menu = (aberto: boolean) => html(<MenuRecolhivel abertoNoInicio={aberto} menu={<BotaoMenu />}>Tela</MenuRecolhivel>);
  it('já nasce como a pessoa deixou e diz o que o botão faz', () => {
    expect(menu(true)).toMatch(/data-menu="aberto".*aria-label="Fechar menu".*aria-expanded="true"/);
    expect(menu(false)).toMatch(/data-menu="fechado".*aria-label="Abrir menu".*aria-expanded="false"/);
  });
});

describe('Gaveta', () => {
  it('começa aberta, mas só em tela larga', () => {
    const saida = html(<Gaveta><BotaoGaveta rotulo="Detalhes" /><ConteudoGaveta titulo="Detalhes">Dados</ConteudoGaveta></Gaveta>);
    expect(saida).toContain('aria-expanded="true"');
    expect(saida).toMatch(/<aside[^>]*max-xl:hidden[^>]*>.*Dados/);
  });
});

describe('Abas', () => {
  const preco = { id: 'preco', nome: 'Preço', conteudo: 'Trena' }, moveis = { id: 'moveis', nome: 'Móveis', conteudo: 'Lista' };
  it('abre na primeira e guarda a outra escondida', () => {
    const saida = html(<Abas rotulo="Ajustar" abas={[preco, moveis]} />);
    expect(saida).toMatch(/aria-selected="true"[^>]*>Preço/);
    expect(saida).toMatch(/aria-selected="false"[^>]*>Móveis/);
    expect(saida).toMatch(/hidden=""[^>]*>Lista/);
  });
  it('com um conteúdo só, não mostra abas', () => expect(html(<Abas rotulo="Ajustar" abas={[moveis]} />)).toBe('Lista'));
});
