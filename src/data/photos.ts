import type { ImageMetadata } from 'astro';
import type { PhotoKey } from './catalogo';
import camisetas from '../assets/produtos/camisetas.png';
import polos from '../assets/produtos/polos.png';
import promocionais from '../assets/produtos/promocionais.png';
import sociais from '../assets/produtos/sociais.png';
import silkCamisetas from '../assets/produtos-extras/tecnica-silk-camisetas.png';
import silkPolos from '../assets/produtos-extras/tecnica-silk-polos.png';
import operacionalCalca from '../assets/produtos-extras/operacional-calca.png';

/**
 * Resolve as chaves de `catalogo.ts` para as imagens do pipeline do Astro.
 * O tipo `Record<PhotoKey, ImageMetadata>` faz o `check` falhar se alguma
 * chave ficar sem foto.
 *
 * A jaqueta `produtos/operacionais.png` fica de fora de propósito: tem dois
 * telefones legíveis nas costas (aviso do `assets/MANIFEST.md`). Operacionais
 * usa a calça cinza.
 */
export const photos: Record<PhotoKey, ImageMetadata> = {
  'produtos/camisetas': camisetas,
  'produtos/polos': polos,
  'produtos/promocionais': promocionais,
  'produtos/sociais': sociais,
  'produtos-extras/tecnica-silk-camisetas': silkCamisetas,
  'produtos-extras/tecnica-silk-polos': silkPolos,
  'produtos-extras/operacional-calca': operacionalCalca,
};
