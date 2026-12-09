# AGENTS.md — Site Utopia Uniformes

Site institucional de uma página, em pt-BR, para uma fábrica de uniformes. O objetivo é qualidade de
estúdio: leve, acessível, com identidade própria e **sem cara de gerado por IA**.

Leia nesta ordem antes de qualquer tarefa: `SPEC.md` → `design.md` → `content/catalogo.md` →
`TASKS.md` → `assets/MANIFEST.md`. Eles mandam mais que qualquer suposição sua.

## Stack (decidida)

- **Astro** (versão estável atual) + **TypeScript estrito**, saída estática.
- **CSS puro** com custom properties em `src/styles/` (`tokens.css`, `base.css`, uma folha por
  componente quando fizer sentido). O CSS do `reference/v0/index.html` é o ponto de partida.
- **JavaScript vanilla em módulos TS** (`src/scripts/`): `builder.ts`, `thread.ts`, `nav.ts`.
- Imagens com o pipeline do Astro (`astro:assets`, `<Picture>`): AVIF/WebP, `width`/`height`
  explícitos, `loading="lazy"` abaixo da dobra, `fetchpriority="high"` na foto do hero.
- Fontes self-host via pacotes `@fontsource/*` (Archivo 800; Open Sans 400/600/700), subset latin.
- Testes: **Vitest** (lógica) e **Playwright** (fluxos, acessibilidade com axe, diferença visual).
- Hospedagem prevista: Vercel (estático).

**Não usar:** React/Vue/Svelte, Tailwind, bibliotecas de UI ou de ícones, bibliotecas de animação,
jQuery, CDN em runtime (fontes, scripts, ícones). Se achar que algo disso é indispensável, pare e
pergunte, explicando o motivo em uma frase.

## Comandos (criados na T01)

    npm run dev        # servidor local
    npm run build      # build de produção
    npm run check      # astro check + tsc
    npm run test       # vitest
    npm run test:e2e   # playwright (inclui axe e diff visual do hero)

Antes de todo commit: `npm run check && npm run test`. Antes de fechar uma tarefa de interface:
também `npm run build` e `npm run test:e2e`.

## Estrutura

    assets/            # originais do cliente (não editar; o Astro lê de src/assets via cópia/otimização)
    content/           # catalogo.md: fonte de verdade do texto
    reference/v0/      # index.html do v0 + imagens. CONGELADO. Nunca editar.
    reference/baseline/# prints de referência do hero (T00)
    src/
      assets/          # imagens que entram no pipeline
      components/      # .astro
      data/catalogo.ts # peças, técnicas, mínimos, contatos, processo (tipado)
      layouts/ pages/ scripts/ styles/
    tests/             # unit/ e e2e/
    docs/              # review.md (T12)

## Regras de conteúdo (as mais importantes)

1. **Não invente fatos.** Nada de preços, prazos, números, depoimentos, certificações, anos além de
   "mais de 20 anos", cidades, horários. Se não está em `content/catalogo.md` ou em `SPEC.md`, não
   entra. Dado ausente vira `null` em `catalogo.ts` e "A consultar" na tela.
2. Textos em **pt-BR**, com acentos corretos, voz do `design.md`. Código e nomes de arquivo em inglês.
3. `src/data/catalogo.ts` é a única fonte para peças, técnicas, mínimos, contatos e etapas. Nada
   disso duplicado em componentes.
4. Sem lorem ipsum, sem texto de preenchimento, sem emojis.

## Regras de design

1. **Hero congelado.** Reproduza o hero A como descrito em `design.md`. Qualquer mudança no hero exige
   aprovação do Murilo; proponha por escrito em vez de aplicar.
2. Siga a lista "Anti-slop" de `design.md` à risca (remover / manter / proibido). Se estiver prestes a
   adicionar um elemento decorativo, pergunte: de que parte do ofício de costura ou do catálogo ele vem?
   Sem resposta, não entra.
3. Não adicionar cores, famílias de fonte nem componentes visuais fora do `design.md`.
4. Não usar tags/legendas em caixa-alta espaçada para decorar. Texto funcional ≥ 14 px.
5. Todo estado interativo precisa de foco visível, teclado e `prefers-reduced-motion`.

## Regras de código

- TypeScript `strict`; sem `any`; sem `@ts-ignore` sem comentário explicando.
- Funções puras para a lógica do builder (mínimos, mensagem do WhatsApp), em `src/scripts/` ou
  `src/data/`, testadas com Vitest.
- Progressive enhancement: a página funciona e é legível sem JavaScript; o JS melhora.
- HTML semântico; sem `div` clicável; sem `onclick` inline; sem `!important` (exceto no bloco de
  `prefers-reduced-motion`, se necessário).
- Cuidado com especificidade de CSS: evite seletor de tipo e de classe disputando padding/margem entre
  seções.
- Dependência nova só com justificativa de uma linha e tamanho. Fixe versões; escolha versões
  publicadas há mais de 14 dias.
- Não ler, copiar nem commitar o PDF do catálogo (36 MB). Ele está no `.gitignore`.

## Como trabalhar

1. **Uma tarefa por vez**, na ordem de `TASKS.md`. Comece sempre no modo **Plan**: mostre arquivos que
   vai tocar, decisões e riscos; só aplique depois do OK.
2. Faça commits pequenos, um por tarefa ou subtarefa, no formato `tNN: o que mudou` (português,
   imperativo, sem ponto final).
3. Ao terminar, reporte: arquivos alterados, resultado de `check`/`test`/`build`, o que ficou de fora e
   riscos. Não declare "pronto" sem rodar os comandos.
4. Se `SPEC.md`, `design.md` e o v0 divergirem, **pare e pergunte**; não escolha sozinho.
5. Não edite `reference/`, `assets/` nem `content/catalogo.md`. Se achar erro neles, aponte.
6. Em dúvida entre "mais bonito" e "mais fiel", fique com o mais fiel ao `design.md`.

## Definição de pronto (qualquer tarefa)

- Critérios de aceite da tarefa cumpridos e verificados por comando ou teste.
- Sem erros ou avisos no console; sem rolagem horizontal de 320 a 1920 px.
- Teclado e foco visível funcionando; contraste verificado.
- Nenhum item da lista "Proibido" do `design.md` introduzido.
