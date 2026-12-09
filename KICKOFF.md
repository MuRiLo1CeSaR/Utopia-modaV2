# KICKOFF — como iniciar no OpenCode

## Antes de começar (uma vez)

1. Crie o repositório no GitHub, copie esta pasta inteira para ele e faça o primeiro commit:
   `git init && git add . && git commit -m "kickoff: documentos, assets e referência do v0"`.
2. Guarde `Porfólio_Utopia.pdf` fora do repo (ou em `reference/`, já ignorado pelo git).
3. Na pasta do projeto, rode `opencode`, **troque para o agente Plan** (Tab) e cole o prompt abaixo.
4. Leia o plano. Se estiver certo, responda "ok, execute a T00 e pare". Troque para **Build** só
   nesse momento. Siga a partir daí com o prompt de tarefa.

Decisão assumida: o **hero A** (foto à direita, título sobre a foto) é o canônico. Se o hero que você
quer manter é o B (bloco rosa), troque no prompt e no `design.md` antes de começar.

---

## Prompt de kickoff (cole tudo que está abaixo)

Você vai construir o site da Utopia Uniformes, uma fábrica de uniformes com produção própria há mais
de 20 anos. É um site institucional de uma página, em pt-BR, com um gerador de orçamento que envia a
mensagem pronta para o WhatsApp. O objetivo é qualidade de estúdio e uma identidade que não pareça
gerada por IA.

Ponto de partida: reference/v0/index.html é um protótipo em HTML único feito no v0. Ele é a
referência visual e de comportamento, e está congelado (nunca edite nada em reference/). Vamos portar
para Astro + TypeScript + CSS puro, corrigir o que a auditoria do design.md aponta e entregar o
site com desempenho e acessibilidade medidos.

Leia nesta ordem, por inteiro, antes de responder: AGENTS.md, SPEC.md, design.md,
content/catalogo.md, TASKS.md, assets/MANIFEST.md e, por último, reference/v0/index.html. Não leia
nem tente abrir PDFs.

Inegociáveis:
1. O hero A é a identidade da home. Reproduza-o como descrito no design.md e no v0: título em Archivo
   800 caixa-alta passando por cima da foto da equipe, "identidade" com sublinhado tracejado rosa,
   régua vertical ao lado da foto, no mobile o título sobe sobre a foto com fundo paper em cada linha.
   Remova a barra "Estudo de home" e o hero B. Qualquer outra mudança no hero exige minha aprovação.
   O teste visual contra reference/baseline (T00) é o árbitro.
2. Não invente nada. Textos, mínimos, contatos e etapas vêm de content/catalogo.md. Dado ausente é
   null e aparece como "A consultar".
3. Siga a lista Anti-slop do design.md: o que remover, o que manter e o que é proibido. Cada elemento
   visual precisa vir do ofício de costura ou do catálogo. Gaste a ousadia em um lugar só: o fio de
   costura que desce a página e termina no laço.
4. Stack fixa (AGENTS.md). Sem React, Tailwind, bibliotecas de UI ou CDN em runtime. Dependência nova
   só com justificativa de uma linha.
5. O site funciona sem JavaScript; o JS melhora a experiência. Respeite prefers-reduced-motion,
   teclado e foco visível.
6. Qualidade é medida, não declarada: Lighthouse, axe e o diff visual do hero, com as metas do
   SPEC.md.

Nesta sessão você só planeja, no modo Plan. Não crie nem altere arquivos. Responda com:
a) Seu entendimento do projeto em até 10 linhas, incluindo o que é invariante no hero.
b) Divergências, ambiguidades ou riscos que encontrou entre o v0, o SPEC.md, o design.md e o
   catálogo. Seja específico e cite arquivo e trecho. Se não achar nenhuma, diga e explique como
   verificou.
c) Plano detalhado da T00 e da T01: arquivos que serão criados, comandos, versões das dependências
   (apenas versões com mais de 14 dias de publicação) e como cada critério de aceite será verificado.
d) Perguntas que bloqueiam a T00 ou a T01. Faça só as que realmente bloqueiam, no máximo três.

Depois pare e aguarde meu OK. Não avance para a T02 sem eu pedir.

---

## Prompt de tarefa (use a cada tarefa seguinte)

Modo Plan primeiro. Execute a TNN do TASKS.md.

Releia o AGENTS.md e as seções do SPEC.md e do design.md que essa tarefa cita. Mostre o plano
(arquivos, decisões, riscos) e espere meu OK. Depois de aprovado, implemente, rode npm run check,
npm run test e, para interface, npm run build e npm run test:e2e. Faça o commit no formato
"tNN: o que mudou". Reporte: arquivos alterados, resultado de cada comando, critérios de aceite um a
um (cumprido ou não e como verificou), o que ficou de fora e riscos. Pare ao terminar.

## Prompt de correção do hero (se o diff passar de 0,5%)

O teste do hero falhou em LARGURA px com X% de diferença. Compare o resultado com
reference/baseline/hero-LARGURA.png e com a seção hero do reference/v0/index.html. Liste, em
CSS, o que difere (tamanhos, espaçamentos, posição da foto, sobreposição do título, quebra de
linha). Corrija o código do site. Não altere o baseline e não aumente o limite do teste.

## Prompt de revisão anti-slop (T12, ou quando algo "parecer genérico")

Gere prints da página com o Playwright em 390 e 1440 px, olhe-os e percorra a lista Anti-slop do
design.md item a item. Para cada
item de remover, manter e proibido, responda: cumprido, violado ou não se aplica, com o trecho de
código ou o print que prova. Em seguida liste até cinco elementos que parecem template (mesmo que não
estejam na lista) e proponha, para cada um, a alternativa que vem do ofício de costura ou do
catálogo. Não aplique nada; só proponha.
