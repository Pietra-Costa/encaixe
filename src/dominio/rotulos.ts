import type { Autor, Canal, Etapa, MotivoPerda, TipoAmbiente, TipoAnotacao } from '@/esquemas/espaco';

export const ROTULO_CANAL: Record<Canal, string> = {
  instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp', email: 'E-mail',
  ligacao: 'Ligação', balcao: 'Balcão', link: 'Link de pedido',
};
export const ROTULO_ETAPA: Record<Etapa, string> = {
  chegou: 'Chegou', entendendo: 'Entendendo', projetando: 'Projetando',
  proposta_enviada: 'Proposta enviada', em_conversa: 'Em conversa', fechado: 'Fechado',
};
export const ROTULO_PERDA: Record<MotivoPerda, string> = {
  outra_loja: 'Fechou com outra loja', preco: 'Ficou acima do valor', demora: 'Demoramos a responder',
  adiou: 'Adiou ou desistiu', sumiu: 'Parou de responder', outro: 'Outro motivo',
};
export const ROTULO_AMBIENTE: Record<TipoAmbiente, string> = {
  cozinha: 'Cozinha', quarto: 'Quarto', sala: 'Sala', banheiro: 'Banheiro', lavanderia: 'Lavanderia', escritorio: 'Escritório',
};
export const ROTULO_ANOTACAO: Record<TipoAnotacao, string> = { ligacao: 'Ligação', visita: 'Visita', balcao: 'Balcão', anotacao: 'Anotação' };
export const ROTULO_AUTOR: Record<Autor, string> = { rute: 'Rute', nivaldo: 'Nivaldo', cliente: 'Cliente', sistema: 'Encaixe' };
export const ROTULO_IMOVEL = { casa: 'Casa', apartamento: 'Apartamento' } as const;
export const ROTULO_SITUACAO_IMOVEL = { novo: 'Novo', em_obra: 'Em obra', reforma: 'Reforma' } as const;
export const ROTULO_ACABAMENTO = { branco: 'MDF branco', colorido: 'MDF colorido', madeirado: 'Madeirado', vidro: 'Vidro refletivo', laca: 'Laca' } as const;
export const ROTULO_PAPEL = { venda: 'Venda', projeto: 'Medida e projeto', producao: 'Produção', montagem: 'Montagem' } as const;
export const ROTULO_COMPRA = { pedida: 'A caminho', recebida: 'Recebida', cancelada: 'Cancelada' } as const;
export const ROTULO_FERRAGEM = { simples: 'Simples', amortecida: 'Com amortecedor' } as const;
export const ROTULO_ENTREGA = { conferencia: 'Conferência', producao: 'Produção', entrega: 'Entrega', montagem: 'Montagem', concluido: 'Concluído' } as const;
