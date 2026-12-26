import 'server-only';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Deposito, Gravado } from './deposito';

/** Para rodar o projeto sem conta no Supabase. As operações são síncronas, então não se misturam. */
export function depositoLocal(): Deposito {
  const pasta = join(process.cwd(), '.dados-locais');
  const arquivo = (id: string) => join(pasta, `${id}.json`);
  const ler = (id: string): Gravado | null => (existsSync(arquivo(id)) ? JSON.parse(readFileSync(arquivo(id), 'utf8')) : null);
  const escrever = (id: string, conteudo: Gravado) => {
    mkdirSync(pasta, { recursive: true });
    writeFileSync(`${arquivo(id)}.tmp`, JSON.stringify(conteudo));
    renameSync(`${arquivo(id)}.tmp`, arquivo(id));
  };
  return {
    async criar(dados) { const id = randomUUID(); escrever(id, { dados, versao: 1 }); return id; },
    async ler(id) { return ler(id); },
    async gravar(id, dados, versaoLida) {
      if (ler(id)?.versao !== versaoLida) return false;
      escrever(id, { dados, versao: versaoLida + 1 });
      return true;
    },
    async criarLinks(links) {
      mkdirSync(pasta, { recursive: true });
      for (const { token, ...destino } of links) writeFileSync(arquivo(`link-${token}`), JSON.stringify(destino));
    },
    async lerLink(token) { return existsSync(arquivo(`link-${token}`)) ? JSON.parse(readFileSync(arquivo(`link-${token}`), 'utf8')) : null; },
  };
}
