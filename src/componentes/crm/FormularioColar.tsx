'use client';

import { useMemo, useState } from 'react';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Botao } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Selecao } from '@/componentes/ui/Selecao';
import { EXEMPLO_DE_CONVERSA, lerColagem } from '@/dominio/colar';
import { CampoContato } from './CampoContato';
import { FormularioAcao, type AcaoDeFormulario } from './FormularioAcao';

type Props = { acao: AcaoDeFormulario; loja: string; canais: Record<string, string>; clientes: Record<string, string> };

/** RN-77: cola, confere quem é quem e vai direto para o projeto. */
export function FormularioColar({ acao, loja, canais, clientes }: Props) {
  const [texto, setTexto] = useState(''), [autor, setAutor] = useState<string | null>(null), [clienteId, setClienteId] = useState(''), [nome, setNome] = useState<string | null>(null);
  const { falas, autores } = useMemo(() => lerColagem(texto), [texto]);
  // Quem não é a loja costuma ser o cliente. Dá para trocar.
  const palpite = autores.find((a) => a.toLowerCase() !== loja.toLowerCase()) ?? '', cliente = autor !== null && autores.includes(autor) ? autor : palpite;
  const nomeSugerido = /^\+?[\d\s()-]+$/.test(cliente) ? '' : cliente;
  return (
    <FormularioAcao acao={acao} textoBotao="Trazer e montar o projeto" irPara="/pedidos/:id/projeto">
      <AreaTexto rotulo="Conversa" name="texto" required rows={8} maxLength={60_000} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Cole aqui as mensagens do WhatsApp" ajuda="No WhatsApp Web, selecione as mensagens e copie. Pelo celular, use Exportar conversa." />
      <Botao variante="secundario" tamanho="compacto" className="justify-self-start" onClick={() => { setTexto(EXEMPLO_DE_CONVERSA); setAutor(null); setNome(null); setClienteId(''); }}>Usar um exemplo</Botao>
      {falas.length > 0 && (
        <>
          <p role="status" className="font-semibold">{falas.length === 1 ? '1 mensagem encontrada' : `${falas.length} mensagens encontradas`}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {autores.length > 0 && <Selecao rotulo="Quem é o cliente na conversa" name="autorCliente" required opcoes={Object.fromEntries(autores.map((a) => [a, a]))} value={cliente} onChange={(e) => setAutor(e.target.value)} />}
            <Selecao rotulo="De onde veio" name="canal" required opcoes={canais} defaultValue="whatsapp" />
            <Selecao rotulo="Guardar em" name="clienteId" vazio="Novo cliente" opcoes={clientes} value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="sm:col-span-2" />
            {!clienteId && <><Campo rotulo="Nome do cliente" name="nome" required maxLength={120} value={nome ?? nomeSugerido} onChange={(e) => setNome(e.target.value)} /><CampoContato tipo="telefone" rotulo="WhatsApp" name="whatsapp" ajuda="Pode completar depois." /></>}
          </div>
        </>
      )}
    </FormularioAcao>
  );
}
