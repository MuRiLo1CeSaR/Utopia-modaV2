# Design — Utopia Uniformes

Este documento descreve o que o `reference/v0/index.html` já decidiu e o que o site final **não pode
perder**. Os valores abaixo foram lidos do CSS do v0. Em caso de dúvida, o v0 é a referência visual
e este arquivo é a referência de regras.

## Conceito

**Ateliê, não template.** A identidade vem do ofício de quem produz uniformes: fio de costura, fita
métrica, borda serrilhada de tecido cortado, ponto pontilhado, casa de botão e o laço da marca. Cada
um desses elementos aparece porque existe no mundo da costura, não porque "fica bonito".

O momento memorável do site é **um só**: o fio de costura que desce pela página e termina no laço.
O resto fica quieto e disciplinado. Se algo novo competir com o fio, corta o novo.

## Paleta

| Token | Hex | Uso |
|-------|-----|-----|
| `--ink` | `#272728` | Texto, botões escuros, seções escuras |
| `--paper` | `#F7F6F6` | Fundo base, texto sobre ink |
| `--rosa` | `#F63E81` | Fundo de seção, números grandes, fio, detalhes |
| `--rosa-texto` | `#C71F5E` | Rosa para texto pequeno sobre paper |
| `--linha` | `#D9D6D6` | Linhas finas sobre paper |

Razões de contraste medidas (WCAG):

| Combinação | Razão | Pode ser texto pequeno? |
|------------|-------|-------------------------|
| ink sobre paper | 13,8 | sim |
| rosa-texto sobre paper | 5,1 | sim |
| ink sobre rosa | 4,2 | só texto grande ou em negrito ≥ 18,66 px |
| rosa sobre ink | 4,2 | só texto grande ou em negrito ≥ 18,66 px |
| rosa sobre paper | 3,3 | nunca para texto; só gráfico/decoração |

**Problema herdado do v0:** há texto pequeno em rosa sobre ink (`.row .min`, `footer dt`, `.opt small`
marcada, rótulo do resultado) que dá 4,2:1 e **reprova AA**. Correção: criar `--rosa-claro` (ponto de
partida `#FF7BAA`, 6,2:1 sobre ink) e usá-lo para todo texto pequeno rosa sobre fundo escuro. Texto
sobre botão rosa (`.btn-wa`, ink sobre rosa a 4,2:1) deve ter pelo menos 18,66 px em negrito ou
trocar para ink sobre `--rosa-claro`. Valide com ferramenta, não de cabeça.

Não adicionar cores novas. Cinzas de apoio já existem no v0 (`#cfcdcd`, `#d9d7d7`, `#6a6a6c`,
`#4a4a4c`, `#ecebeb`); consolide em 2–3 tokens nomeados.

## Tipografia

- **Display:** Archivo, peso 800, caixa-alta, `line-height: .9`, `letter-spacing: -.01em`.
  Usada em títulos de seção, números, nomes de peça e botões de quantidade.
- **Texto:** Open Sans 400 / 600 / 700, `line-height: 1.55`, 16 px de base.
- Escala (do v0): hero `clamp(52px, 9.4vw, 140px)`; títulos de seção `clamp(44px, 7vw, 104px)`;
  CTA final `clamp(60px, 11vw, 170px)`; subtítulo 20 px; corpo 15–16 px.
- Linha de texto abaixo de 80 caracteres (`max-width` em `ch`, como o v0 já faz).
- **Self-host** das fontes (nada de Google Fonts em runtime): só o necessário, subset latin cobre
  pt-BR, `font-display: swap`, preload da Archivo 800.
- Nenhuma terceira família.

## Forma e espaço

- Largura útil `1200px` (`--wrap`), gutter lateral `max(20px, (100vw − 1200px) / 2)`.
- Raio: `4px` em imagens, caixas e cartões; `999px` só em botões e opções em pílula.
- Seções com respiro vertical de 120–150 px no desktop e 88–112 px no mobile.
- Sem sombras. Hierarquia vem de cor, linha e escala.

## Motivos de identidade (preservar)

| Motivo | Como é no v0 | Por que existe |
|--------|--------------|----------------|
| **Fio de costura** | SVG absoluto na página inteira, tracejado rosa que alterna entre as duas laterais a cada seção e se desenha conforme o scroll, terminando no laço do CTA | O elemento memorável do site |
| **Borda serrilhada** | Máscara de triângulos de 24×12 px no topo das seções (`.zz`) | Tesoura de picotar, acabamento de tecido |
| **Régua** | Faixa de marcações de fita métrica (horizontal no processo, vertical ao lado da foto do hero) | Medidas são uma etapa real do processo |
| **Ponto pontilhado** | Linhas tracejadas 1,5 px (divisórias da lista de soluções, do builder, do rodapé) | Costura aparente |
| **Casa de botão** | Anel vazio de 8 px antes das etiquetas | Botão do uniforme |
| **Laço** | Recorte do logo, no fechamento da página | Assinatura da marca |

O laço agora é um arquivo próprio: `assets/brand/laco.png` (transparente). **Não** replicar o
recorte por porcentagem do v0 (`width: 576.9%`, `left: -474.4%`), que é frágil.

## Hero — congelado

O hero A é a identidade da home e **não muda sem aprovação explícita do Murilo**. O hero B
(bloco rosa) e a barra "Estudo de home · direção cartela de tecidos" foram estudos do v0 e são
removidos.

Invariantes do hero A (desktop):
- Fundo `--paper`; cabeçalho de 84 px com o logo de 44 px de altura.
- Grade de duas colunas (`1fr` e `40%`), `column-gap: 40px`, padding `40px 0 120px`.
- **Título:** "Uniformes que carregam a identidade da sua empresa." em Archivo 800 caixa-alta,
  `clamp(52px, 9.4vw, 140px)`, `max-width: 12.5ch`, ocupa as duas colunas e **passa por cima da foto**
  (`z-index: 2`), com `padding-top: clamp(24px, 5vw, 80px)`.
- **"identidade"** com sublinhado tracejado rosa (`text-decoration-style: dashed`, espessura `.07em`,
  `underline-offset: .1em`). É o **único** destaque de uma palavra permitido no site inteiro.
- **Foto da equipe** na coluna direita, proporção `3 / 4.4`, `object-fit: cover`,
  `object-position: 50% 45%`, raio 4 px, com a régua vertical espelhada ao lado direito e a legenda
  "Equipe Utopia / Produção própria" embaixo.
- Subtítulo "Produção própria há mais de 20 anos. Do tecido ao acabamento." em 20 px, `max-width: 30ch`.
- Dois botões: "Pedir orçamento" (sólido ink) e "Ver soluções" (contorno).

Invariantes do hero A (até 900 px):
- Foto primeiro (`aspect-ratio: 4 / 3.4`, `object-position: 50% 62%`), régua e legenda ocultas.
- Título logo abaixo, subindo sobre a foto com `margin-top: -.62em`, e cada linha do título tem fundo
  `--paper` (`box-decoration-break: clone`, `padding: 0 .08em`) para ler sobre a imagem.
- Tamanho do título `clamp(44px, 12.6vw, 96px)`; subtítulo 18 px.

**Teste de identidade:** a diferença de pixels do hero contra o baseline gerado na T00
(`reference/baseline/`) não pode passar de 0,5% em 1440, 1024, 768 e 390 px de largura.

## Anti-slop: regras específicas deste projeto

"Cara de IA" é o que aparece em qualquer site, de qualquer assunto. Aqui, cada escolha precisa
vir da costura, do catálogo ou da região do cliente. Auditoria do `index.html` do v0:

**Remover ou corrigir**
1. Barra "Estudo de home" e hero B: artefatos de estudo.
2. Etiquetas em caixa-alta com espaçamento largo (`.tag`, `.label`) que não carregam informação:
   - "Ref. 01…05" repete o número grande ao lado → remover.
   - "4 etapas" em Processo é derivável do conteúdo → remover.
   - "Arremate" embaixo do laço é decoração → remover a legenda (o laço fica).
   - O que sobrar passa para caixa normal (sentence case), peso 700.
3. Texto funcional com 11–13 px (legendas, `dt` do rodapé, `.min`, `.opt small`) → mínimo 14 px.
4. Rosa sobre ink em texto pequeno (ver contraste acima).
5. Imagens `.png` pesadas (até 700 KB) sem versões responsivas → AVIF/WebP com `srcset`.
6. Revelar foto só no `:hover` da lista de soluções: em tela de toque grande (tablet) não revela.
   Usar `@media (hover: hover)` e mostrar a foto fixa quando não há hover.
7. Fontes via CDN do Google → self-host.
8. `onsubmit="return false"` no builder → formulário real, com fallback sem JavaScript.

**Manter (parecem enfeite, mas são conteúdo)**
- Números 01–05 nas soluções: são a numeração do catálogo impresso do cliente.
- Números 01–04 no processo: é uma sequência real.
- Aviso de mínimo por combinação: é a informação mais útil do site.

**Proibido**
- Fundo creme + serifada de alto contraste + terracota; fundo quase preto + verde-ácido; layout de
  jornal com filetes e raio zero; grade de cartões idênticos com sombra cinza e gradiente.
- Destaque de uma palavra em título (itálico, negrito, cor), **exceto** "identidade" no hero.
- Etiqueta em caixa-alta acima de todo título; textos "A · B · C" com ponto médio;
  rótulos "PALAVRA — fragmento"; fonte monoespaçada para rótulos; `→` colado em todo link.
- Entrada "fade + sobe" em toda seção; hover animado em todo cartão.
- Gradientes decorativos, glassmorphism, ícones de biblioteca genérica, emojis.
- Estatísticas, depoimentos, prêmios, prazos ou preços inventados. Nada de lorem ipsum.
- Imagens geradas por IA ou banco de imagens. Só fotos e mockups do cliente.

**Movimento**
- O fio de costura é o único movimento sem gesto do usuário. Mais um, no máximo, em uma entrada de
  página, se justificado.
- Movimento que responde ao gesto (abrir menu, trocar peça, revelar foto) é bem-vindo.
- `prefers-reduced-motion`: o fio aparece inteiro e parado; nada anima.

## Textos (voz)

- Direto, B2B, segunda pessoa ("você", "sua equipe"), verbos no ativo, frases curtas.
- Botão diz o que acontece: "Pedir orçamento", "Enviar no WhatsApp". O mesmo nome em toda a jornada.
- Sem superlativos ("o melhor", "incrível") e sem promessas que o catálogo não faz.
- Erro e vazio explicam o que fazer: "Faltam 3 unidades para silk screen em polos."
- Texto do catálogo é a fonte; reescrever só para encurtar, sem mudar o sentido.

## Imagens

- Mockups do catálogo são recortes com fundo transparente sobre `--paper`. Não colocar caixa, moldura
  grossa ou sombra além da borda `5px solid paper` que o v0 usa na revelação.
- **Limite de qualidade:** as fotos têm 561–898 px de largura (56–190 ppi no PDF). Não exibir acima
  de ~450 px CSS de largura. Para exibir maior (galeria, zoom), pedir originais ao cliente.
- A foto da equipe (1086×1448) aguenta ~480 px CSS em tela 2×.
- `alt` descreve o uniforme e a técnica, não repete o nome da seção.
- Logos de clientes: ver SPEC.md (precisam de autorização). Se usados, em escala de cinza com
  `mix-blend-mode: multiply` sobre paper para eliminar as caixas brancas; cor volta no foco/hover.

## Piso de qualidade (sem anunciar)

Responsivo de 320 a 1920 px; foco visível em tudo (`outline: 3px`); alvos de toque ≥ 44 px;
`prefers-reduced-motion` respeitado; contraste AA verificado com ferramenta; HTML semântico
(landmarks, `fieldset`/`legend` no builder, `aria-live` no resultado); sem rolagem horizontal.
