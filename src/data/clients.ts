import type { ImageMetadata } from 'astro';
import agrovida from '../assets/clientes/agrovida.png';
import bmlStones from '../assets/clientes/bml-stones.png';
import cafCachoeiro from '../assets/clientes/caf-cachoeiro.png';
import cafesul from '../assets/clientes/cafesul.png';
import centroTreinamento from '../assets/clientes/centro-treinamento-avaliacao.png';
import cimefMetalurgia from '../assets/clientes/cimef-metalurgia.png';
import flexcontabil from '../assets/clientes/flexcontabil.png';
import gfGranitos from '../assets/clientes/gf-granitos.png';
import granlubGranitos from '../assets/clientes/granlub-granitos.png';
import grupoPedra from '../assets/clientes/grupo-pedra-do-pombal.png';
import incaServicos from '../assets/clientes/inca-servicos-industriais.png';
import luchoa from '../assets/clientes/luchoa.png';
import stonePlaza from '../assets/clientes/stone-plaza-hotel.png';
import toledoTransportes from '../assets/clientes/toledo-transportes.png';
import vpGranitos from '../assets/clientes/vp-granitos.png';
import zoppe from '../assets/clientes/zoppe.png';

export const clientLogos: Record<string, ImageMetadata> = {
  agrovida,
  bmlStones,
  cafCachoeiro,
  cafesul,
  centroTreinamento,
  cimefMetalurgia,
  flexcontabil,
  gfGranitos,
  granlubGranitos,
  grupoPedra,
  incaServicos,
  luchoa,
  stonePlaza,
  toledoTransportes,
  vpGranitos,
  zoppe,
};

export const clients = [
  { name: 'Agrovida', key: 'agrovida' },
  { name: 'BML Stones', key: 'bmlStones' },
  { name: 'CAF Cachoeiro', key: 'cafCachoeiro' },
  { name: 'Cafesul', key: 'cafesul' },
  { name: 'Centro Treinamento Avaliacao', key: 'centroTreinamento' },
  { name: 'CIMEF Metalurgia', key: 'cimefMetalurgia' },
  { name: 'Flexcontabil', key: 'flexcontabil' },
  { name: 'GF Granitos', key: 'gfGranitos' },
  { name: 'Granlub Granitos', key: 'granlubGranitos' },
  { name: 'Grupo Pedra do Pombal', key: 'grupoPedra' },
  { name: 'Inca Servicos Industriais', key: 'incaServicos' },
  { name: 'Luchoa', key: 'luchoa' },
  { name: 'Stone Plaza Hotel', key: 'stonePlaza' },
  { name: 'Toledo Transportes', key: 'toledoTransportes' },
  { name: 'VP Granitos', key: 'vpGranitos' },
  { name: 'Zoppe', key: 'zoppe' },
] as const;