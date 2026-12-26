'use client';

import { useId, useState } from 'react';
import { Aviso } from '@/componentes/ui/Aviso';
import { Botao } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Cartao } from '@/componentes/ui/Cartao';
import { Selo } from '@/componentes/ui/Selo';

const VARIANTES = [['principal', 'Enviar proposta'], ['secundario', 'Copiar link'], ['discreto', 'Cancelar'], ['perigo', 'Excluir']] as const;
const TAMANHOS = ['compacto', 'normal', 'grande'] as const;

/** As mesmas peças, sem saber em qual tema estão. */
export function SecaoVitrine({ titulo }: { titulo: string }) {
  const [ultimo, setUltimo] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [altura, setAltura] = useState('');
  const idTitulo = useId();
  return (
    <section aria-labelledby={idTitulo} className="min-w-0 space-y-9 bg-fundo px-5 py-8 sm:px-8">
      <h2 id={idTitulo} className="text-3xl font-bold">{titulo}</h2>
      <div>
        <h3 className="mb-3 text-xl font-bold">Botao</h3>
        <div className="flex flex-wrap gap-2">
          {VARIANTES.map(([variante, texto]) => <Botao key={variante} variante={variante} onClick={() => setUltimo(texto)}>{texto}</Botao>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {TAMANHOS.map((tamanho) => <Botao key={tamanho} tamanho={tamanho} onClick={() => setUltimo(tamanho)}>{tamanho}</Botao>)}
          <Botao variante="secundario" carregando={carregando} onClick={() => { setCarregando(true); setTimeout(() => setCarregando(false), 1500); }}>
            {carregando ? 'Salvando' : 'Ver carregando'}
          </Botao>
          <Botao disabled>Desabilitado</Botao>
        </div>
        <p role="status" className="mt-2 min-h-6 text-sm text-texto-suave">{ultimo && `Você tocou em "${ultimo}"`}</p>
      </div>
      <div>
        <h3 className="mb-3 text-xl font-bold">Campo</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Nome do cliente" placeholder="Ana Ribeiro" ajuda="Como a pessoa se apresenta" required />
          <Campo rotulo="Altura da parede" inputMode="decimal" placeholder="2,60 m" required value={altura} onChange={(e) => setAltura(e.target.value)} erro={altura.trim() ? undefined : 'Falta a altura da parede'} />
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xl font-bold">Selo</h3>
        <div className="flex flex-wrap gap-2">
          <Selo>Rascunho</Selo><Selo tom="destaque">Nova mensagem</Selo><Selo tom="completo">Aprovada</Selo><Selo tom="falta">Falta a altura</Selo>
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xl font-bold">Aviso</h3>
        <div className="grid gap-3">
          <Aviso titulo="Canais simulados">As mensagens ficam só dentro do sistema.</Aviso>
          <Aviso tom="sucesso" titulo="Proposta enviada">A Ana já pode abrir o link.</Aviso>
          <Aviso tom="alerta" titulo="Esse desconto precisa do Nivaldo">O limite da Rute é 5%.</Aviso>
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xl font-bold">Cartao</h3>
        <Cartao>
          <Cartao.Titulo>Cozinha da Ana</Cartao.Titulo>
          <Cartao.Texto>Parede de 3,20 m, com ilha</Cartao.Texto>
          <Cartao.Acoes><Botao tamanho="compacto" onClick={() => setUltimo('Montar projeto')}>Montar projeto</Botao></Cartao.Acoes>
        </Cartao>
      </div>
    </section>
  );
}
