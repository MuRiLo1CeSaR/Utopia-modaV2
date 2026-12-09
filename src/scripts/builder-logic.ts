import {
  BUILDER_WHATSAPP,
  techniquePhotoKeys,
  type PhotoKey,
  type Piece,
  type Technique,
  type TechniqueName,
} from '../data/catalogo';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99999;

/** `info` = mínimo desconhecido; `low` = abaixo do mínimo; `ok` = pode pedir. */
export type BuilderState = 'ok' | 'low' | 'info';

export interface BuilderEvaluation {
  readonly quantity: number;
  readonly minimum: number | null;
  readonly minimumText: string;
  readonly state: BuilderState;
  readonly statusText: string;
  readonly message: string;
  readonly whatsappUrl: string;
  readonly whatsappEnabled: boolean;
}

/** Mesma regra do v0: inválido ou < 1 vira 1; acima de 99999 vira 99999. */
export function normalizeQuantity(raw: string | number): number {
  const parsed = typeof raw === 'number' ? Math.trunc(raw) : Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < MIN_QUANTITY) return MIN_QUANTITY;
  return Math.min(parsed, MAX_QUANTITY);
}

/** Rótulo curto da opção de técnica no builder. */
export function techniqueLabel(technique: Technique): string {
  if (technique.min === null) return 'Consultar mínimo';
  if (technique.min === 0) return 'Sem mínimo';
  return `Mín. ${technique.min} unid.`;
}

/** Texto da caixa "Mínimo da combinação". */
export function minimumText(technique: Technique): string {
  if (technique.min === null) return 'A consultar';
  if (technique.min === 0) return 'Sem mínimo';
  return `${technique.min} unid.`;
}

export function minimumState(technique: Technique, quantity: number): BuilderState {
  const { min } = technique;
  if (min === null) return 'info';
  return quantity < min ? 'low' : 'ok';
}

/**
 * Trocar a peça mantém a técnica atual se ela existir na nova peça; senão
 * escolhe a primeira com mínimo conhecido; senão a primeira oferecida.
 */
export function selectTechnique(piece: Piece, currentName?: string): Technique {
  const current = piece.techniques.find((technique) => technique.name === currentName);
  if (current) return current;

  const known = piece.techniques.find((technique) => technique.min !== null);
  if (known) return known;

  const first = piece.techniques[0];
  if (!first) throw new Error(`Peça sem técnicas: ${piece.name}`);
  return first;
}

/** Aviso do resultado, palavra por palavra como a função `update` do v0. */
export function statusMessage(piece: Piece, technique: Technique, quantity: number): string {
  const { min } = technique;

  if (min === null) {
    return `O catálogo não informa mínimo para ${technique.name.toLowerCase()} em ${piece.quoteName}. A equipe confirma no orçamento.`;
  }

  if (quantity < min) {
    const missing = min - quantity;
    return `Abaixo do mínimo: faltam ${missing} ${
      missing === 1 ? 'unidade' : 'unidades'
    } para ${technique.name.toLowerCase()} em ${piece.quoteName}.`;
  }

  return `${quantity} ${quantity === 1 ? 'unidade' : 'unidades'} atende ao mínimo desta combinação.`;
}

export function quoteMessage(piece: Piece, technique: Technique, quantity: number): string {
  return `Olá! Quero orçamento de ${piece.quoteName} com ${technique.name}, ${quantity} unidades.`;
}

export function whatsappUrl(message: string, number: string = BUILDER_WHATSAPP): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Foto da combinação; sem foto específica, a padrão da peça. */
export function photoKeyFor(piece: Piece, techniqueName: TechniqueName): PhotoKey {
  return techniquePhotoKeys[piece.id][techniqueName] ?? piece.defaultPhoto;
}

/**
 * Resumo de mínimos da lista de soluções, sem ponto médio (proibido pelo
 * design.md). `null` não entra: só o que o catálogo informa é afirmado.
 */
export function minimumsSummary(piece: Piece): readonly string[] {
  const known = piece.techniques.filter(
    (technique): technique is Technique & { min: number } => technique.min !== null,
  );

  if (known.length > 1 && known.every((technique) => technique.min === 0)) {
    return ['Sem pedido mínimo'];
  }

  return known.map((technique) =>
    technique.min === 0 ? `${technique.name} sem mínimo` : `${technique.name} mín. ${technique.min}`,
  );
}

export function evaluateBuilder(
  piece: Piece,
  technique: Technique,
  rawQuantity: string | number,
): BuilderEvaluation {
  const quantity = normalizeQuantity(rawQuantity);
  const state = minimumState(technique, quantity);
  const message = quoteMessage(piece, technique, quantity);

  return {
    quantity,
    minimum: technique.min,
    minimumText: minimumText(technique),
    state,
    statusText: statusMessage(piece, technique, quantity),
    message,
    whatsappUrl: whatsappUrl(message),
    whatsappEnabled: state !== 'low',
  };
}
