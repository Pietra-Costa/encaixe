import type { Autor, Canal, Etapa, TipoAmbiente } from '@/esquemas/espaco';

export const ROTULO_CANAL: Record<Canal, string> = {
  instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp', email: 'E-mail',
  ligacao: 'Ligação', balcao: 'Balcão', link: 'Link de pedido',
};
export const ROTULO_ETAPA: Record<Etapa, string> = {
  chegou: 'Chegou', entendendo: 'Entendendo', projetando: 'Projetando',
  proposta_enviada: 'Proposta enviada', em_conversa: 'Em conversa', fechado: 'Fechado',
};
export const ROTULO_AMBIENTE: Record<TipoAmbiente, string> = {
  cozinha: 'Cozinha', quarto: 'Quarto', sala: 'Sala', banheiro: 'Banheiro', lavanderia: 'Lavanderia', escritorio: 'Escritório',
};
export const ROTULO_AUTOR: Record<Autor, string> = { rute: 'Rute', nivaldo: 'Nivaldo', cliente: 'Cliente', sistema: 'Encaixe' };
export const ROTULO_IMOVEL = { casa: 'Casa', apartamento: 'Apartamento' } as const;
export const ROTULO_SITUACAO_IMOVEL = { novo: 'Novo', em_obra: 'Em obra', reforma: 'Reforma' } as const;
export const ROTULO_ACABAMENTO = { branco: 'MDF branco', madeirado: 'Madeirado', laca: 'Laca' } as const;
export const ROTULO_FERRAGEM = { simples: 'Simples', amortecida: 'Com amortecedor' } as const;
export const ROTULO_ENTREGA = { conferencia: 'Conferência', producao: 'Produção', entrega: 'Entrega', montagem: 'Montagem', concluido: 'Concluído' } as const;
