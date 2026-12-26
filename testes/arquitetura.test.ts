import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = join(process.cwd(), 'src');
const arquivos = readdirSync(raiz, { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(ts|tsx|css)$/.test(f))
  .map((f) => ({ nome: relative(raiz, join(raiz, f)).split(sep).join('/'), codigo: readFileSync(join(raiz, f), 'utf8') }));
const em = (...pastas: string[]) => arquivos.filter(({ nome }) => pastas.some((p) => nome.startsWith(`${p}/`)));
const queContem = (lista: typeof arquivos, padrao: RegExp) => lista.filter(({ codigo }) => padrao.test(codigo)).map(({ nome }) => nome);

describe('tokens', () => {
  it('não há cor escrita à mão na interface', () => {
    expect(em('componentes', 'secoes', 'app').length).toBeGreaterThan(10);
    expect(queContem(em('componentes', 'secoes', 'app'), /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/i)).toEqual([]);
  });
});

describe('camadas', () => {
  it('ui não conhece marca, seções nem servidor', () => {
    expect(queContem(em('componentes/ui'), /from '@\/(componentes\/marca|secoes|servidor|app)/)).toEqual([]);
  });
  it('componentes não dependem de seções, páginas ou servidor', () => {
    expect(queContem(em('componentes'), /from '@\/(secoes|servidor|app)/)).toEqual([]);
  });
  it('o domínio não conhece React, Next nem as outras camadas', () => {
    expect(queContem(em('dominio'), /from '(react|next|@\/(componentes|secoes|servidor|app))/)).toEqual([]);
  });
});
