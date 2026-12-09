/**
 * Espelho de `content/catalogo.md` — única fonte de peças, técnicas, mínimos,
 * processo, contatos e endereços. O que o catálogo não informa fica `null`
 * (a interface mostra "A consultar"); nada aqui pode ser inventado.
 */

export const businessName = 'Utopia Uniformes';

export type PieceId = 'camisetas' | 'polos' | 'promocionais' | 'sociais' | 'operacionais';

export type TechniqueName = 'DTF' | 'Silk screen' | 'Sublimação' | 'Bordado';

/** Chaves de foto: pasta/arquivo dentro de `src/assets`, sem extensão. */
export const PHOTO_KEYS = [
  'produtos/camisetas',
  'produtos/polos',
  'produtos/promocionais',
  'produtos/sociais',
  'produtos-extras/tecnica-silk-camisetas',
  'produtos-extras/tecnica-silk-polos',
  'produtos-extras/operacional-calca',
] as const;

export type PhotoKey = (typeof PHOTO_KEYS)[number];

export interface Technique {
  readonly name: TechniqueName;
  /** `0` = sem mínimo; `null` = o catálogo não informa. */
  readonly min: number | null;
}

export interface Piece {
  readonly id: PieceId;
  /** Numeração do catálogo impresso do cliente (01–05). */
  readonly ref: string;
  readonly name: string;
  /** Nome em minúsculas usado na mensagem e nos avisos do builder. */
  readonly quoteName: string;
  /** Frase curta da lista de soluções (encurtamento do texto do catálogo). */
  readonly description: string;
  readonly defaultPhoto: PhotoKey;
  readonly techniques: readonly Technique[];
}

export interface ProcessStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export interface WhatsAppContact {
  readonly id: 'principal' | 'secundario';
  readonly display: string;
  readonly intl: string;
}

export interface Address {
  readonly id: 'aeroporto' | 'rui-pinto-bandeira';
  readonly line: string;
}

export interface Contacts {
  readonly whatsapp: readonly WhatsAppContact[];
  readonly email: string;
  readonly instagram: { readonly handle: string; readonly url: string };
  readonly addresses: readonly Address[];
  /** O catálogo não diz a cidade/UF: não afirmar até o cliente confirmar. */
  readonly city: string | null;
  readonly state: string | null;
}

/** Mínimos por combinação — tabela de `content/catalogo.md`, p. 4–8. */
export const pieces: readonly Piece[] = [
  {
    id: 'camisetas',
    ref: '01',
    name: 'Camisetas',
    quoteName: 'camisetas',
    description:
      'Versátil e confortável, ideal para o dia a dia, equipes operacionais, atendimento e comércio.',
    defaultPhoto: 'produtos/camisetas',
    techniques: [
      { name: 'DTF', min: 0 },
      { name: 'Silk screen', min: 10 },
      { name: 'Sublimação', min: null },
      { name: 'Bordado', min: null },
    ],
  },
  {
    id: 'polos',
    ref: '02',
    name: 'Polos',
    quoteName: 'polos',
    description: 'Conforto e apresentação alinhada para vendas, recepção e ambientes corporativos.',
    defaultPhoto: 'produtos/polos',
    techniques: [
      { name: 'Silk screen', min: 10 },
      { name: 'Bordado', min: 4 },
      { name: 'DTF', min: null },
    ],
  },
  {
    id: 'promocionais',
    ref: '03',
    name: 'Camisas promocionais',
    quoteName: 'camisas promocionais',
    description: 'Opção econômica para eventos, campanhas e datas comemorativas.',
    defaultPhoto: 'produtos/promocionais',
    techniques: [
      { name: 'DTF', min: 0 },
      { name: 'Silk screen', min: 0 },
      { name: 'Sublimação', min: 0 },
    ],
  },
  {
    id: 'sociais',
    ref: '04',
    name: 'Camisas sociais',
    quoteName: 'camisas sociais',
    description: 'Apresentação elegante e profissional para escritórios, recepção e atendimento.',
    defaultPhoto: 'produtos/sociais',
    techniques: [{ name: 'Bordado', min: 4 }],
  },
  {
    id: 'operacionais',
    ref: '05',
    name: 'Uniformes operacionais',
    quoteName: 'uniformes operacionais',
    description: 'Peças para a rotina de trabalho mais pesada, em brim, helanca e outros tecidos.',
    defaultPhoto: 'produtos-extras/operacional-calca',
    techniques: [{ name: 'Bordado', min: 4 }],
  },
];

/**
 * Foto por peça × técnica (mapa de `assets/MANIFEST.md`).
 * Combinação ausente usa a foto padrão da peça.
 */
export const techniquePhotoKeys: Readonly<
  Record<PieceId, Readonly<Partial<Record<TechniqueName, PhotoKey>>>>
> = {
  camisetas: {
    DTF: 'produtos/camisetas',
    'Silk screen': 'produtos-extras/tecnica-silk-camisetas',
  },
  polos: {
    'Silk screen': 'produtos-extras/tecnica-silk-polos',
    Bordado: 'produtos/polos',
  },
  promocionais: {
    DTF: 'produtos/promocionais',
    'Silk screen': 'produtos/promocionais',
    Sublimação: 'produtos/promocionais',
  },
  sociais: { Bordado: 'produtos/sociais' },
  operacionais: { Bordado: 'produtos-extras/operacional-calca' },
};

/** Etapas do processo — texto completo de `content/catalogo.md`, p. 9. */
export const processSteps: readonly ProcessStep[] = [
  {
    number: '01',
    title: 'Orçamento',
    description:
      'Definição dos modelos, quantidades, tecidos, personalizações e valores do pedido.',
  },
  {
    number: '02',
    title: 'Layout personalizado',
    description:
      'Preparação da arte para visualização de como ficará o uniforme, conforme as informações e a identidade visual da sua empresa.',
  },
  {
    number: '03',
    title: 'Medidas',
    description:
      'Temos tabela de medidas digital e também medidas físicas para aprovação. As peças físicas ficam com o cliente por até 7 dias.',
  },
  {
    number: '04',
    title: 'Produção',
    description:
      'Após a aprovação das etapas anteriores e a confirmação do pedido, iniciamos a produção dos uniformes, acompanhando cada fase até a finalização.',
  },
];

const primaryWhatsApp: WhatsAppContact = {
  id: 'principal',
  display: '28 99959-7551',
  intl: '5528999597551',
};

const secondaryWhatsApp: WhatsAppContact = {
  id: 'secundario',
  display: '28 99964-8493',
  intl: '5528999648493',
};

/** Contatos e endereços — `content/catalogo.md`, p. 11. */
export const contacts: Contacts = {
  whatsapp: [primaryWhatsApp, secondaryWhatsApp],
  email: 'utopiauniformes@hotmail.com',
  instagram: {
    handle: '@utopia.uniformes',
    url: 'https://instagram.com/utopia.uniformes',
  },
  addresses: [
    { id: 'aeroporto', line: 'Rodovia Frederico Augusto Coser, nº 07 — Aeroporto' },
    { id: 'rui-pinto-bandeira', line: 'Rua Abel Cardoso Coelho, nº 49 — Rui Pinto Bandeira' },
  ],
  city: null,
  state: null,
};

/** Número do botão do builder (WhatsApp principal). */
export const BUILDER_WHATSAPP = primaryWhatsApp.intl;

/** Estado inicial do v0: camisetas + silk screen + 10 unidades. */
export const initialSelection = {
  pieceId: 'camisetas',
  techniqueName: 'Silk screen',
  quantity: 10,
} as const;

export function findPiece(id: PieceId): Piece {
  const piece = pieces.find((candidate) => candidate.id === id);
  if (!piece) throw new Error(`Peça desconhecida: ${id}`);
  return piece;
}
