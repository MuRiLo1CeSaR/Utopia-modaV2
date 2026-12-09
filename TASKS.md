# TASKS

Uma tarefa por vez, na ordem. Cada uma começa em **Plan** e termina com os comandos rodados.
Tamanho-alvo: 15 a 40 minutos de agente. Se uma tarefa crescer demais, divida e avise.

Legenda: **Aceite** = o que precisa ser verdade e como verificar.

---

## T00 — Baseline do v0 (antes de tocar em qualquer coisa)

Rodar na máquina do Murilo, com internet (para as fontes carregarem).

- Instalar Playwright e Chromium (`npx playwright install chromium`).
- Servir `reference/v0/` com um servidor estático e tirar prints do **hero A** (botão "Hero A" já vem
  ativo) em 1440×900, 1024×768, 768×1024 e 390×844; mais um print de página inteira em 1440 e em 390.
- Salvar em `reference/baseline/` como `hero-1440.png`, `hero-1024.png`, `hero-768.png`,
  `hero-390.png`, `full-1440.png`, `full-390.png`. Guardar também o script em `scripts/baseline.mjs`.
- Garantir que a fonte Archivo carregou antes do print (`document.fonts.ready`).

**Aceite:** 6 PNGs existem; abrir `hero-1440.png` mostra o título em Archivo 800 e a foto da equipe,
não uma fonte de sistema. Commit `t00: baseline visual do v0`.

## T01 — Projeto Astro e fundação

- Criar o projeto Astro + TypeScript estrito na raiz (sem apagar `assets/`, `content/`,
  `reference/`, `*.md`). Sem React, sem Tailwind.
- Copiar de `assets/` para `src/assets/` as imagens que o site usa (logo, laço, equipe, produtos,
  extras). **Copiar, não mover.**
- `src/styles/tokens.css` com as cores, escalas e raios do `design.md` (incluindo `--rosa-claro`);
  `base.css` com reset, fontes self-host (Archivo 800; Open Sans 400/600/700, subset latin,
  `font-display: swap`), foco visível e `prefers-reduced-motion`.
- Layout base: `lang="pt-BR"`, meta viewport com `viewport-fit=cover`, `<main id="topo">`, link
  "Pular para o conteúdo".
- Scripts do `package.json` listados no `AGENTS.md`; Vitest e Playwright configurados com um teste
  de fumaça cada.

**Aceite:** `npm run check`, `npm run test`, `npm run build` passam; a página vazia carrega Archivo e
Open Sans do próprio domínio (aba Network sem requisições externas).

## T02 — Dados e lógica do builder

- `src/data/catalogo.ts` tipado com: peças (id, ref, nome, texto da mensagem, descrição, resumo de
  mínimos, imagem padrão, técnicas com `min: number | null`), etapas do processo, contatos e
  endereços. Valores exatamente como em `content/catalogo.md`.
- Mapa `foto por peça × técnica` usando `assets/MANIFEST.md`; combinações sem foto usam a padrão.
- Funções puras em `src/scripts/builder-logic.ts`: rótulo de mínimo, estado (`ok | low | info`),
  texto de status, mensagem e URL do WhatsApp.
- Vitest: tabela cobrindo **todas** as combinações peça × técnica e a quantidade nos limites
  (1, mínimo−1, mínimo, 99999, inválida).

**Aceite:** `npm run test` verde; os textos de status batem com os do v0 (copiar do
`reference/v0/index.html`, função `update`).

## T03 — Cabeçalho e hero A (congelado)

- Componentes `Header.astro` e `Hero.astro` reproduzindo o hero A do v0, sem a barra "Estudo de
  home" e sem o hero B. Menu mobile acessível (botão, `aria-expanded`, fechar ao clicar no link).
- Foto da equipe com `<Picture>`, `fetchpriority="high"`, sem lazy.
- Sem fio, sem serrilhado ainda (T04).

**Aceite:** teste Playwright `tests/e2e/hero.spec.ts` compara o hero com `reference/baseline/`
em 1440, 1024, 768 e 390 com `maxDiffPixelRatio: 0.005`. Se passar de 0,5%, corrigir o código, **não
afrouxar o limite**. Sem CLS (medir) e sem rolagem horizontal.

## T04 — Fio de costura, serrilhado e régua

> **Ordem ajustada em 08/12/2026:** a T04 depende das seções `.zz` e do laço da T07, então roda
> depois da T07 (T05 → T06 → T07 → T04).

- `thread.ts`: SVG com o fio que alterna entre as laterais a cada seção `.zz` e termina no laço do
  CTA. Recalcular com `ResizeObserver` (corpo e fontes), debounce em resize, cache do comprimento,
  `requestAnimationFrame` no scroll. Com `prefers-reduced-motion`, fio completo e estático.
- Borda serrilhada (`.zz`) e régua (horizontal e vertical) como componentes/utilitários de CSS.
- Usar `assets/brand/laco.png` como `<img>`; não reproduzir o recorte por porcentagem.
- `aria-hidden` no SVG, `pointer-events: none`.

**Aceite:** o fio acompanha o scroll e chega ao laço; hero continua passando no diff (T03); sem erro
no console; em celular de baixo desempenho (CPU 4× no DevTools) o scroll não engasga. Se engasgar,
desativar o fio abaixo de 600 px e documentar.

## T05 — Nossas soluções

- Lista com as 5 peças de `catalogo.ts`: número grande, nome, descrição, resumo de mínimos, seta.
- Revelar a foto com `clip-path` somente em `@media (hover: hover)`; fora disso, foto estática (como
  o v0 faz no mobile, estendido a tablets). Foto também no `:focus-visible`.
- Clique seleciona a peça no builder e rola até `#monte`.
- Aplicar a auditoria do `design.md`: sem "Ref. 0X", legendas ≥ 14 px, rosa claro onde exigido.

**Aceite:** navegação por teclado revela cada foto; em emulação de toque a foto aparece sem hover;
axe sem violações na seção; imagens com AVIF/WebP e tamanhos corretos.

## T06 — Monte seu pedido

- Formulário real (`<form>`), `fieldset`/`legend` por passo, opções em `input[type=radio]`
  estilizados como no v0, quantidade com `−` e `+`, resultado com `aria-live="polite"`.
- Regras exatamente como no `SPEC.md`. Prévia da foto da combinação, quando existir.
- Sem JavaScript: links diretos para os dois WhatsApps, sem texto pré-preenchido, e aviso discreto.
- Botão do WhatsApp desabilitado com `aria-disabled` e `tabindex=-1` quando abaixo do mínimo.

**Aceite:** Playwright cobre: trocar peça atualiza técnicas; abaixo do mínimo desabilita; `null` mostra
"A consultar" e habilita; o `href` final é o esperado (decodificado); fluxo todo por teclado.
Testar também com JavaScript desligado.

## T07 — Processo, CTA e rodapé/contato

- Processo com 4 etapas (régua, etapa "Medidas" em destaque, versão vertical no mobile).
- CTA "Vamos vestir a sua equipe?" com o laço e o botão "Pedir orçamento" (sem a legenda "Arremate").
- Rodapé: logo, os **dois WhatsApps**, e-mail, Instagram e **os dois endereços**, com link para o
  Google Maps de cada um (busca pelo texto do endereço; não afirmar cidade).

**Aceite:** conteúdo idêntico ao `catalogo.md`; todos os links testados (`wa.me`, `mailto:`,
Instagram, Maps); sem texto fora do catálogo/SPEC.

## T08 — Clientes (OPCIONAL: só com autorização do cliente)

Perguntar ao Murilo antes de começar. Se aprovado:

- Seção `#clientes` com os 16 logos de `assets/clientes/`, nomes de arquivo como `alt`.
- Tratamento: escala de cinza + `mix-blend-mode: multiply` sobre paper para sumir com as caixas
  brancas; cor no foco/hover. Altura uniforme, grade que não vira "cartões iguais com sombra".
- Marcar no `docs/review.md` que são imagens de baixa resolução.

**Aceite:** nenhum logo borrado no tamanho exibido (≤ metade da largura original); axe ok.

## T09 — SEO e metadados

- `<title>`, description, canonical, Open Graph e Twitter Card, imagem 1200×630 (gerada a partir do logo e
  da foto, versionada em `public/`), favicon e `apple-touch-icon` a partir do laço.
- JSON-LD `LocalBusiness` conforme `SPEC.md` (sem cidade/UF até a confirmação).
- `sitemap.xml`, `robots.txt`, página `404` no estilo do site.

**Aceite:** Lighthouse SEO 100; JSON-LD válido (validador do schema.org); `<h1>` único.

## T10 — Desempenho e acessibilidade

- Lighthouse mobile e desktop; metas do `SPEC.md`.
- `axe` no Playwright em todas as seções e nos estados do builder (ok, abaixo do mínimo, a consultar).
- Contraste verificado por ferramenta; corrigir com `--rosa-claro` onde houver rosa sobre ink em
  texto pequeno.
- Teclado: ordem de foco, menu mobile, builder. Alvos de toque ≥ 44 px.

**Aceite:** metas atingidas ou desvio documentado com motivo; zero violações do axe.

## T11 — Publicação

- Configuração para Vercel (estático), `README.md` com "como atualizar o catálogo" (editar
  `catalogo.ts`) e como rodar os testes.
- Decisão sobre analytics e cliques no WhatsApp: **não ativar nada** sem decisão do Murilo; se
  ativado, preferir solução sem cookies e atualizar `SPEC.md`.

**Aceite:** deploy de pré-visualização abre sem erro; Lighthouse da URL pública confere com o local.

## T12 — Revisão final (`docs/review.md`)

- Prints de 320, 390, 768, 1024, 1440 e 1920 px de cada seção.
- Auditoria anti-slop **item a item** do `design.md` (remover / manter / proibido), com resultado.
- Lista de pendências do cliente (SPEC.md) e de qualquer desvio do plano.
- Teste de identidade do hero ainda verde.

**Aceite:** documento completo; Murilo aprova antes do lançamento.
