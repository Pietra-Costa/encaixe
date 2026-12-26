import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { editarCliente } from '@/app/acoes/clientes';
import { enviarMensagem } from '@/app/acoes/atendimento';
import { deposito } from '@/servidor/deposito';
import { garantirEspaco } from '@/servidor/espaco';
import type { Espaco } from '@/esquemas/espaco';

const { pote } = vi.hoisted(() => ({ pote: new Map<string, string>() }));
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
vi.mock('next/navigation', () => ({ redirect: () => { throw new Error('redirect'); } }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: (n: string) => (pote.has(n) ? { value: pote.get(n) } : undefined), set: (n: string, v: string) => pote.set(n, v), delete: (n: string) => pote.delete(n) }) }));

const pasta = mkdtempSync(join(tmpdir(), 'encaixe-'));
vi.spyOn(process, 'cwd').mockReturnValue(pasta);
vi.stubEnv('SUPABASE_URL', ''); vi.stubEnv('SUPABASE_SECRET_KEY', ''); vi.stubEnv('VERCEL', '');
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

const form = (campos: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(campos)) f.set(k, v); return f; };
const ler = async (id = pote.get('encaixe_espaco')!) => (await deposito().ler(id))!.dados as Espaco;
const mensagem = (texto: string) => form({ clienteId: 'ana', canal: 'whatsapp', texto });

beforeEach(async () => { pote.clear(); pote.set('encaixe_perfil', 'rute'); await garantirEspaco(); });

describe('gravação', () => {
  it('três gravações ao mesmo tempo não apagam umas às outras', async () => {
    const r = await Promise.all(['um', 'dois', 'três'].map((t) => enviarMensagem(mensagem(t))));
    expect(r.every((x) => x.ok)).toBe(true);
    expect((await ler()).mensagens.map((m) => m.texto)).toEqual(expect.arrayContaining(['um', 'dois', 'três']));
  });
  it('dois visitantes não compartilham dados', async () => {
    const primeiro = pote.get('encaixe_espaco')!;
    await enviarMensagem(mensagem('só minha'));
    pote.delete('encaixe_espaco'); await garantirEspaco();
    expect(pote.get('encaixe_espaco')).not.toBe(primeiro);
    expect(JSON.stringify(await ler())).not.toContain('só minha');
    expect(JSON.stringify(await ler(primeiro))).toContain('só minha');
  });
  it('sem perfil, nada é gravado', async () => {
    pote.delete('encaixe_perfil');
    expect(await enviarMensagem(mensagem('oi'))).toMatchObject({ ok: false });
  });
  it('apagar um campo opcional apaga o valor gravado', async () => {
    expect(await editarCliente(form({ id: 'ana', nome: 'Ana Ribeiro', canal: 'instagram', whatsapp: '(11) 90000-0001', bairro: '' }))).toMatchObject({ ok: true });
    const ana = (await ler()).clientes.find((c) => c.id === 'ana')!;
    expect([ana.bairro, ana.email]).toEqual([undefined, undefined]);
  });
  it('explica o campo com problema', async () => {
    expect(await editarCliente(form({ id: 'ana', nome: '', canal: 'instagram' }))).toMatchObject({ ok: false, erro: 'Falta o nome do cliente.' });
  });
});
