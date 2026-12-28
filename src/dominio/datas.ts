const FUSO = 'America/Sao_Paulo';
const DIA_MS = 86_400_000;
const partesDia = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' });

/** Dia no calendário da loja, como 2026-12-26. */
/** "2027-03-01" vira "março de 2027". */
export const formatarMes = (dia: string) => new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(dia));
export const diaDe = (data: Date) => partesDia.format(data);
export const somarDias = (dia: string, dias: number) => new Date(Date.parse(`${dia}T12:00:00Z`) + dias * DIA_MS).toISOString().slice(0, 10);
export const diasEntre = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / DIA_MS);
/** Horário de Brasília, sem horário de verão desde 2019. */
export const momentoEm = (dia: string, hora: string) => new Date(`${dia}T${hora}:00-03:00`).toISOString();

const hora = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });
const curta = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' });

export const formatarHora = (iso: string) => hora.format(new Date(iso));
export function formatarDia(dia: string, hoje: string): string {
  const distancia = diasEntre(hoje, dia);
  if (distancia === 0) return 'hoje';
  if (distancia === -1) return 'ontem';
  if (distancia === 1) return 'amanhã';
  return curta.format(new Date(`${dia}T12:00:00Z`));
}
const semana = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long' });
/** "Segunda", sem o "feira". */
export const nomeDoDia = (dia: string) => { const n = semana.format(new Date(`${dia}T12:00:00Z`)).split('-')[0]!; return n[0]!.toUpperCase() + n.slice(1); };
export function formatarEspera(desde: string, agora: Date): string {
  const min = Math.max(1, Math.floor((agora.getTime() - Date.parse(desde)) / 60_000));
  if (min < 60) return `${min} min`;
  if (min < 1440) return `${Math.floor(min / 60)} h`;
  const dias = Math.floor(min / 1440);
  return dias === 1 ? '1 dia' : `${dias} dias`;
}

export function saudacao(agora: Date): string {
  const h = Number(formatarHora(agora.toISOString()).slice(0, 2));
  return h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde';
}
export const formatarData = (dia: string) => dia.split('-').reverse().join('/');

/** Segundos de vídeo em "1:05". */
export const formatarTempo = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
