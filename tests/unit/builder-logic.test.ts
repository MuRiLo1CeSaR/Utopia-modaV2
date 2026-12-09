import { describe, expect, it } from 'vitest';
import { findPiece, initialSelection, type PieceId, type TechniqueName } from '../../src/data/catalogo';
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  evaluateBuilder,
  minimumState,
  minimumText,
  minimumsSummary,
  normalizeQuantity,
  photoKeyFor,
  quoteMessage,
  selectTechnique,
  statusMessage,
  techniqueLabel,
  whatsappUrl,
  type BuilderState,
} from '../../src/scripts/builder-logic';

function techniqueOf(pieceId: PieceId, name: TechniqueName) {
  const technique = findPiece(pieceId).techniques.find((candidate) => candidate.name === name);
  if (!technique) throw new Error(`Técnica ausente: ${pieceId} × ${name}`);
  return technique;
}

function evaluate(pieceId: PieceId, name: TechniqueName, quantity: string | number) {
  return evaluateBuilder(findPiece(pieceId), techniqueOf(pieceId, name), quantity);
}

describe('normalizeQuantity', () => {
  it.each([
    ['', 1],
    ['0', 1],
    ['-3', 1],
    ['abc', 1],
    ['1.9', 1],
    ['12abc', 12],
    [' 7 ', 7],
    ['1', 1],
    ['99999', 99999],
    ['100000', 99999],
    [Number.NaN, 1],
    [Infinity, 1],
    [1.9, 1],
    [99999.9, 99999],
  ])('%s → %i', (raw, expected) => {
    expect(normalizeQuantity(raw)).toBe(expected);
    expect(normalizeQuantity(raw)).toBeGreaterThanOrEqual(MIN_QUANTITY);
    expect(normalizeQuantity(raw)).toBeLessThanOrEqual(MAX_QUANTITY);
  });
});

describe('rótulos de mínimo', () => {
  it.each([
    [{ name: 'DTF' as const, min: null }, 'Consultar mínimo', 'A consultar'],
    [{ name: 'DTF' as const, min: 0 }, 'Sem mínimo', 'Sem mínimo'],
    [{ name: 'Bordado' as const, min: 4 }, 'Mín. 4 unid.', '4 unid.'],
    [{ name: 'Silk screen' as const, min: 10 }, 'Mín. 10 unid.', '10 unid.'],
  ])('$name / $min', (technique, label, text) => {
    expect(techniqueLabel(technique)).toBe(label);
    expect(minimumText(technique)).toBe(text);
  });
});

describe('todas as combinações peça × técnica', () => {
  const rows: ReadonlyArray<{
    piece: PieceId;
    technique: TechniqueName;
    quantity: number;
    state: BuilderState;
    minimumText: string;
    statusText: string;
  }> = [
    {
      piece: 'camisetas',
      technique: 'DTF',
      quantity: 1,
      state: 'ok',
      minimumText: 'Sem mínimo',
      statusText: '1 unidade atende ao mínimo desta combinação.',
    },
    {
      piece: 'camisetas',
      technique: 'Silk screen',
      quantity: 10,
      state: 'ok',
      minimumText: '10 unid.',
      statusText: '10 unidades atende ao mínimo desta combinação.',
    },
    {
      piece: 'camisetas',
      technique: 'Sublimação',
      quantity: 10,
      state: 'info',
      minimumText: 'A consultar',
      statusText:
        'O catálogo não informa mínimo para sublimação em camisetas. A equipe confirma no orçamento.',
    },
    {
      piece: 'camisetas',
      technique: 'Bordado',
      quantity: 10,
      state: 'info',
      minimumText: 'A consultar',
      statusText:
        'O catálogo não informa mínimo para bordado em camisetas. A equipe confirma no orçamento.',
    },
    {
      piece: 'polos',
      technique: 'Silk screen',
      quantity: 10,
      state: 'ok',
      minimumText: '10 unid.',
      statusText: '10 unidades atende ao mínimo desta combinação.',
    },
    {
      piece: 'polos',
      technique: 'Bordado',
      quantity: 4,
      state: 'ok',
      minimumText: '4 unid.',
      statusText: '4 unidades atende ao mínimo desta combinação.',
    },
    {
      piece: 'polos',
      technique: 'DTF',
      quantity: 10,
      state: 'info',
      minimumText: 'A consultar',
      statusText:
        'O catálogo não informa mínimo para dtf em polos. A equipe confirma no orçamento.',
    },
    {
      piece: 'promocionais',
      technique: 'DTF',
      quantity: 1,
      state: 'ok',
      minimumText: 'Sem mínimo',
      statusText: '1 unidade atende ao mínimo desta combinação.',
    },
    {
      piece: 'promocionais',
      technique: 'Silk screen',
      quantity: 1,
      state: 'ok',
      minimumText: 'Sem mínimo',
      statusText: '1 unidade atende ao mínimo desta combinação.',
    },
    {
      piece: 'promocionais',
      technique: 'Sublimação',
      quantity: 1,
      state: 'ok',
      minimumText: 'Sem mínimo',
      statusText: '1 unidade atende ao mínimo desta combinação.',
    },
    {
      piece: 'sociais',
      technique: 'Bordado',
      quantity: 4,
      state: 'ok',
      minimumText: '4 unid.',
      statusText: '4 unidades atende ao mínimo desta combinação.',
    },
    {
      piece: 'operacionais',
      technique: 'Bordado',
      quantity: 4,
      state: 'ok',
      minimumText: '4 unid.',
      statusText: '4 unidades atende ao mínimo desta combinação.',
    },
  ];

  it('cobre as 12 combinações sem repetir', () => {
    expect(rows).toHaveLength(12);
    expect(new Set(rows.map((row) => `${row.piece}/${row.technique}`)).size).toBe(12);
  });

  it.each(rows)('$piece × $technique @ $quantity', (row) => {
    const result = evaluate(row.piece, row.technique, row.quantity);
    expect(result.state).toBe(row.state);
    expect(result.minimumText).toBe(row.minimumText);
    expect(result.statusText).toBe(row.statusText);
    expect(result.whatsappEnabled).toBe(row.state !== 'low');
  });

  it('concatena com o `update` do v0 nos limites de quantidade', () => {
    // min = 10
    expect(evaluate('camisetas', 'Silk screen', 9).statusText).toBe(
      'Abaixo do mínimo: faltam 1 unidade para silk screen em camisetas.',
    );
    expect(evaluate('camisetas', 'Silk screen', 9).state).toBe('low');
    expect(evaluate('camisetas', 'Silk screen', 9).whatsappEnabled).toBe(false);
    expect(evaluate('camisetas', 'Silk screen', 1).statusText).toBe(
      'Abaixo do mínimo: faltam 9 unidades para silk screen em camisetas.',
    );
    expect(evaluate('camisetas', 'Silk screen', 10).state).toBe('ok');
    expect(evaluate('camisetas', 'Silk screen', 99999).state).toBe('ok');
    expect(evaluate('camisetas', 'Silk screen', 99999).statusText).toBe(
      '99999 unidades atende ao mínimo desta combinação.',
    );

    // min = 4
    expect(evaluate('sociais', 'Bordado', 3).statusText).toBe(
      'Abaixo do mínimo: faltam 1 unidade para bordado em camisas sociais.',
    );
    expect(evaluate('sociais', 'Bordado', 4).state).toBe('ok');

    // min = 0 e min = null não bloqueiam
    expect(evaluate('promocionais', 'DTF', 0).state).toBe('ok');
    expect(evaluate('promocionais', 'DTF', 'abc').state).toBe('ok');
    expect(evaluate('camisetas', 'Bordado', '').state).toBe('info');
    expect(evaluate('camisetas', 'Bordado', '').whatsappEnabled).toBe(true);
  });

  it('descreve o estado como o v0', () => {
    expect(minimumState(techniqueOf('polos', 'Bordado'), 3)).toBe('low');
    expect(minimumState(techniqueOf('polos', 'Bordado'), 4)).toBe('ok');
    expect(minimumState(techniqueOf('polos', 'DTF'), 1)).toBe('info');
  });
});

describe('mensagem e URL do WhatsApp', () => {
  it('monta a mensagem exata do v0', () => {
    const message = quoteMessage(findPiece('camisetas'), techniqueOf('camisetas', 'Silk screen'), 10);
    expect(message).toBe('Olá! Quero orçamento de camisetas com Silk screen, 10 unidades.');
  });

  it('codifica a mensagem no link do WhatsApp principal', () => {
    const url = evaluate('camisetas', 'Silk screen', 10).whatsappUrl;
    expect(url).toBe(
      'https://wa.me/5528999597551?text=Ol%C3%A1!%20Quero%20or%C3%A7amento%20de%20camisetas%20com%20Silk%20screen%2C%2010%20unidades.',
    );

    const [, query] = url.split('?text=');
    expect(new URL(url).searchParams.get('text')).toBe(
      'Olá! Quero orçamento de camisetas com Silk screen, 10 unidades.',
    );
    expect(query).not.toMatch(/[ ]/);
  });

  it('usa o número do catálogo e o mesmo texto com 1 unidade', () => {
    const url = whatsappUrl('Olá! Quero orçamento de polos com Bordado, 1 unidades.');
    expect(url.startsWith('https://wa.me/5528999597551?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1] ?? '')).toBe(
      'Olá! Quero orçamento de polos com Bordado, 1 unidades.',
    );
  });
});

describe('selectTechnique', () => {
  it('mantém a técnica atual quando ela existe na nova peça', () => {
    expect(selectTechnique(findPiece('polos'), 'Bordado').name).toBe('Bordado');
    expect(selectTechnique(findPiece('camisetas'), 'Bordado').name).toBe('Bordado');
  });

  it('cai na primeira técnica com mínimo conhecido', () => {
    expect(selectTechnique(findPiece('polos')).name).toBe('Silk screen');
    expect(selectTechnique(findPiece('sociais')).name).toBe('Bordado');
    expect(selectTechnique(findPiece('camisetas')).name).toBe('DTF');
  });

  it('repete o estado inicial do v0', () => {
    const piece = findPiece(initialSelection.pieceId);
    const technique = selectTechnique(piece, initialSelection.techniqueName);
    const result = evaluateBuilder(piece, technique, initialSelection.quantity);

    expect(technique.name).toBe('Silk screen');
    expect(result.quantity).toBe(10);
    expect(result.state).toBe('ok');
    expect(result.minimumText).toBe('10 unid.');
    expect(result.statusText).toBe('10 unidades atende ao mínimo desta combinação.');
  });
});

describe('foto da combinação', () => {
  it.each([
    ['camisetas', 'DTF', 'produtos/camisetas'],
    ['camisetas', 'Silk screen', 'produtos-extras/tecnica-silk-camisetas'],
    ['camisetas', 'Sublimação', 'produtos/camisetas'],
    ['camisetas', 'Bordado', 'produtos/camisetas'],
    ['polos', 'Silk screen', 'produtos-extras/tecnica-silk-polos'],
    ['polos', 'Bordado', 'produtos/polos'],
    ['polos', 'DTF', 'produtos/polos'],
    ['promocionais', 'DTF', 'produtos/promocionais'],
    ['promocionais', 'Silk screen', 'produtos/promocionais'],
    ['promocionais', 'Sublimação', 'produtos/promocionais'],
    ['sociais', 'Bordado', 'produtos/sociais'],
    ['operacionais', 'Bordado', 'produtos-extras/operacional-calca'],
  ] as const)('%s × %s → %s', (pieceId, technique, key) => {
    expect(photoKeyFor(findPiece(pieceId), technique)).toBe(key);
  });
});

describe('resumo de mínimos', () => {
  it('deriva o resumo sem ponto médio', () => {
    expect(minimumsSummary(findPiece('camisetas'))).toEqual([
      'DTF sem mínimo',
      'Silk screen mín. 10',
    ]);
    expect(minimumsSummary(findPiece('polos'))).toEqual(['Silk screen mín. 10', 'Bordado mín. 4']);
    expect(minimumsSummary(findPiece('promocionais'))).toEqual(['Sem pedido mínimo']);
    expect(minimumsSummary(findPiece('sociais'))).toEqual(['Bordado mín. 4']);
    expect(minimumsSummary(findPiece('operacionais'))).toEqual(['Bordado mín. 4']);
  });

  it('não afirma mínimo desconhecido', () => {
    for (const piece of ['camisetas', 'polos'] as const) {
      const summary = minimumsSummary(findPiece(piece)).join(' ');
      expect(summary).not.toMatch(/·/);
      expect(summary).not.toContain('A consultar');
    }
  });

  it('não deixa técnica com mínimo fora do resumo', () => {
    const summary = minimumsSummary(findPiece('polos')).join(' ');
    expect(summary).toContain('Silk screen');
    expect(summary).toContain('Bordado');
    expect(summary).not.toContain('DTF');
  });
});

describe('statusMessage', () => {
  it('não depende de evaluateBuilder', () => {
    expect(statusMessage(findPiece('polos'), techniqueOf('polos', 'Bordado'), 2)).toBe(
      'Abaixo do mínimo: faltam 2 unidades para bordado em polos.',
    );
  });
});
