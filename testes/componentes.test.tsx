import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TemaLoja } from '@/componentes/marca/TemaLoja';
import { Botao } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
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
