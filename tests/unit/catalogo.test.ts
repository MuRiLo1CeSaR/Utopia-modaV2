import { describe, expect, it } from 'vitest';
import {
  PHOTO_KEYS,
  businessName,
  contacts,
  findPiece,
  initialSelection,
  pieces,
  processSteps,
  techniquePhotoKeys,
  type TechniqueName,
} from '../../src/data/catalogo';

const MINIMUMS: Readonly<
  Record<string, Partial<Record<TechniqueName, number | null>>>
> = {
  camisetas: { DTF: 0, 'Silk screen': 10, Sublimação: null, Bordado: null },
  polos: { 'Silk screen': 10, Bordado: 4, DTF: null },
  promocionais: { DTF: 0, 'Silk screen': 0, Sublimação: 0 },
  sociais: { Bordado: 4 },
  operacionais: { Bordado: 4 },
};

describe('catalogo', () => {
  it('tem as 5 peças na ordem do catálogo impresso', () => {
    expect(businessName).toBe('Utopia Uniformes');
    expect(pieces.map((piece) => piece.id)).toEqual([
      'camisetas',
      'polos',
      'promocionais',
      'sociais',
      'operacionais',
    ]);
    expect(pieces.map((piece) => piece.ref)).toEqual(['01', '02', '03', '04', '05']);
    expect(pieces.map((piece) => piece.name)).toEqual([
      'Camisetas',
      'Polos',
      'Camisas promocionais',
      'Camisas sociais',
      'Uniformes operacionais',
    ]);
  });

  it('reproduz os textos encurtados do v0 para a lista de soluções', () => {
    expect(pieces.map((piece) => piece.description)).toEqual([
      'Versátil e confortável, ideal para o dia a dia, equipes operacionais, atendimento e comércio.',
      'Conforto e apresentação alinhada para vendas, recepção e ambientes corporativos.',
      'Opção econômica para eventos, campanhas e datas comemorativas.',
      'Apresentação elegante e profissional para escritórios, recepção e atendimento.',
      'Peças para a rotina de trabalho mais pesada, em brim, helanca e outros tecidos.',
    ]);
    expect(pieces.map((piece) => piece.quoteName)).toEqual([
      'camisetas',
      'polos',
      'camisas promocionais',
      'camisas sociais',
      'uniformes operacionais',
    ]);
  });

  it('bate a tabela de mínimos do catalogo.md (12 combinações)', () => {
    const combos: string[] = [];

    for (const piece of pieces) {
      const expected = MINIMUMS[piece.id];
      expect(expected, `mínimos ausentes no teste: ${piece.id}`).toBeDefined();

      for (const technique of piece.techniques) {
        expect(
          technique.min,
          `${piece.id} × ${technique.name} saiu da tabela do catálogo`,
        ).toBe(expected?.[technique.name]);
        combos.push(`${piece.id}/${technique.name}`);

        if (technique.min !== null) {
          expect(Number.isInteger(technique.min)).toBe(true);
          expect(technique.min).toBeGreaterThanOrEqual(0);
        }
      }

      // Nenhuma técnica inventada e nenhuma esquecida.
      expect(piece.techniques.map((technique) => technique.name)).toEqual(
        Object.keys(expected ?? {}),
      );
    }

    expect(combos).toHaveLength(12);
    expect(new Set(combos).size).toBe(12);
  });

  it('só usa chaves de foto existentes e cobre peça × técnica', () => {
    const keys = new Set<string>(PHOTO_KEYS);

    for (const piece of pieces) {
      expect(keys.has(piece.defaultPhoto), `foto padrão de ${piece.id}`).toBe(true);
    }

    for (const [pieceId, byTechnique] of Object.entries(techniquePhotoKeys)) {
      for (const [technique, key] of Object.entries(byTechnique)) {
        expect(keys.has(key), `${pieceId} × ${technique} → ${key}`).toBe(true);
      }
    }
  });

  it('tem as 4 etapas do processo com o texto completo do catálogo', () => {
    expect(processSteps.map((step) => step.number)).toEqual(['01', '02', '03', '04']);
    expect(processSteps.map((step) => step.title)).toEqual([
      'Orçamento',
      'Layout personalizado',
      'Medidas',
      'Produção',
    ]);
    expect(processSteps.map((step) => step.description)).toEqual([
      'Definição dos modelos, quantidades, tecidos, personalizações e valores do pedido.',
      'Preparação da arte para visualização de como ficará o uniforme, conforme as informações e a identidade visual da sua empresa.',
      'Temos tabela de medidas digital e também medidas físicas para aprovação. As peças físicas ficam com o cliente por até 7 dias.',
      'Após a aprovação das etapas anteriores e a confirmação do pedido, iniciamos a produção dos uniformes, acompanhando cada fase até a finalização.',
    ]);
  });

  it('tem os contatos e endereços do catálogo, sem cidade inventada', () => {
    expect(contacts.whatsapp.map((whatsapp) => [whatsapp.id, whatsapp.display, whatsapp.intl])).toEqual(
      [
        ['principal', '28 99959-7551', '5528999597551'],
        ['secundario', '28 99964-8493', '5528999648493'],
      ],
    );
    expect(contacts.email).toBe('utopiauniformes@hotmail.com');
    expect(contacts.instagram).toEqual({
      handle: '@utopia.uniformes',
      url: 'https://instagram.com/utopia.uniformes',
    });
    expect(contacts.addresses).toEqual([
      { id: 'aeroporto', line: 'Rodovia Frederico Augusto Coser, nº 07 — Aeroporto' },
      { id: 'rui-pinto-bandeira', line: 'Rua Abel Cardoso Coelho, nº 49 — Rui Pinto Bandeira' },
    ]);
    expect(contacts.city).toBeNull();
    expect(contacts.state).toBeNull();
  });

  it('mantém o estado inicial do v0: camisetas + silk screen + 10', () => {
    expect(initialSelection).toEqual({
      pieceId: 'camisetas',
      techniqueName: 'Silk screen',
      quantity: 10,
    });
    expect(findPiece(initialSelection.pieceId).name).toBe('Camisetas');
  });

  it('falha alto para peça desconhecida', () => {
    // @ts-expect-error id fora do catálogo precisa estourar em runtime
    expect(() => findPiece('inexistente')).toThrow('Peça desconhecida: inexistente');
  });
});
