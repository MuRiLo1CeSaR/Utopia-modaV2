# SPEC — Site da Utopia Uniformes

## O que é

Site institucional de uma página para a **Utopia Uniformes**, fábrica de uniformes com produção
própria há mais de 20 anos. Ele apresenta as cinco linhas de produto, mostra o mínimo de cada
combinação de peça e técnica, explica como o pedido é produzido e leva a pessoa para o WhatsApp com
o orçamento já descrito.

**Público:** quem decide uniforme para uma empresa (dono, gerente, RH, compras), em pequenas e médias
empresas da região. Os clientes do catálogo incluem metalúrgica, transporte, granitos, cooperativas,
contabilidade e hotel. Chega pelo celular, muitas vezes vindo do Instagram ou do Google.

**Trabalho principal do site:** fazer a pessoa clicar em "Enviar no WhatsApp" com peça, técnica e
quantidade certas. Tudo o mais serve a isso.

**Trabalhos secundários:** mostrar que a fábrica é real (produção própria, equipe, clientes);
explicar o processo e a aprovação de medidas; informar endereço e contatos.

## Fora de escopo (v1)

Preços e tabela de valores, loja/carrinho, login, blog, CMS, formulário com backend, chat, idiomas
além do pt-BR, cookies e analytics (decidir depois; ver T11), páginas separadas por produto.

A estrutura de dados deve permitir páginas por produto no futuro sem refatorar.

## Mapa da página

Uma página `/` com âncoras, mais `/404`.

| Âncora | Seção | Fundo | Conteúdo |
|--------|-------|-------|----------|
| `#topo` | Hero A | paper | Congelado (design.md) |
| `#solucoes` | Nossas soluções | ink, borda serrilhada | 5 linhas numeradas; hover/foco revela a foto; clique leva ao builder já com a peça escolhida |
| `#monte` | Monte seu pedido | rosa, borda serrilhada | Builder: peça → técnica → quantidade → mínimo → WhatsApp |
| `#processo` | Como produzimos | paper, borda serrilhada | 4 etapas; "Medidas" em destaque |
| — | Vamos vestir a sua equipe? | rosa, borda serrilhada | CTA final com o laço |
| `#clientes` | Alguns de nossos clientes | a definir | **Opcional**, depende de autorização (T08) |
| `#contato` | Rodapé/contato | ink, borda serrilhada | WhatsApp ×2, e-mail, Instagram, **os dois endereços** |

Navegação: Soluções, Monte seu pedido, Processo, Contato + botão "Pedir orçamento".
No mobile, menu em botão (já resolvido no v0; manter o comportamento e a acessibilidade).

## Builder ("Monte seu pedido")

Estado: `peça`, `técnica`, `quantidade`. Regras:

- Peças e técnicas vêm de `src/data/catalogo.ts` (espelho de `content/catalogo.md`).
- Trocar a peça reseleciona a primeira técnica com mínimo conhecido (se houver).
- Mínimo `0` → "Sem mínimo". Mínimo `null` → "A consultar" + aviso
  "O catálogo não informa mínimo para {técnica} em {peça}. A equipe confirma no orçamento."
  Nesse caso o botão do WhatsApp **fica habilitado**.
- Quantidade abaixo do mínimo → aviso "Abaixo do mínimo: faltam N unidade(s) para {técnica} em
  {peça}." e botão desabilitado (`aria-disabled`, sem foco).
- Quantidade entre 1 e 99999; entrada inválida vira 1 ao sair do campo.
- Mensagem do WhatsApp: `Olá! Quero orçamento de {peça} com {técnica}, {quantidade} unidades.`
  codificada com `encodeURIComponent`, para `https://wa.me/5528999597551`.
- Melhoria desejada: ao escolher a técnica, mostrar a foto do catálogo daquela combinação quando
  existir (mapa em design/dados; ver `assets/MANIFEST.md`); senão, a foto padrão da peça.
- Sem JavaScript: o formulário continua visível e há links diretos para os dois WhatsApps, sem texto
  pré-preenchido.

Os testes devem cobrir **todas** as combinações peça × técnica com o mesmo resultado do v0.

## Contatos e dados do negócio

| Campo | Valor |
|-------|-------|
| Nome | Utopia Uniformes |
| WhatsApp principal | 28 99959-7551 → `5528999597551` |
| WhatsApp 2 | 28 99964-8493 → `5528999648493` |
| E-mail | utopiauniformes@hotmail.com |
| Instagram | @utopia.uniformes |
| Endereço 1 | Rodovia Frederico Augusto Coser, nº 07 — Aeroporto |
| Endereço 2 | Rua Abel Cardoso Coelho, nº 49 — Rui Pinto Bandeira |
| Cidade/UF | **pendente** (pistas: DDD 28 e a logo "CAF Cachoeiro" sugerem Cachoeiro de Itapemirim/ES; não afirmar sem confirmar) |

## SEO e metadados

- `lang="pt-BR"`, `<title>` com marca e serviço, `meta description` de até 155 caracteres, canonical.
- Open Graph e Twitter Card com imagem 1200×630 feita a partir do logo e da foto da equipe.
- JSON-LD `LocalBusiness` com nome, telefones, e-mail, Instagram (`sameAs`) e os dois endereços;
  só incluir `addressLocality`/`addressRegion` depois da confirmação do cliente.
- `sitemap.xml`, `robots.txt`, favicon (laço), `apple-touch-icon`.
- Títulos em ordem (um `h1`, `h2` por seção).

## Metas mensuráveis

Lighthouse (mobile, build de produção): Desempenho ≥ 95, Acessibilidade 100, Boas práticas 100,
SEO 100. LCP < 2,0 s, CLS < 0,02, TBT < 100 ms. JavaScript total < 20 KB comprimido (sem framework).
`axe`: zero violações. Peso total da home (sem o scroll de imagens lazy) < 800 KB.

## Pontos de atenção de conteúdo

1. **Telefones de terceiros no mockup.** `operacionais.png` mostra a jaqueta da HAMD Metalúrgica com
   dois telefones legíveis nas costas (28 99965-1541 e 27 99687-2297). Em tamanho maior, o visitante
   pode achar que são da Utopia. Usar só a frente da jaqueta (recorte) ou borrar os números.
2. **Marcas de clientes nos mockups** (Florente Joias, Agro Vida, AS Distribuidora, Fullin,
   Técnico em Agropecuária, HAMD, Sítio Santa Luzia, Zoppé, etc.) aparecem no catálogo do cliente.
   Para a web, **confirmar com a Utopia que há autorização** para exibir essas marcas.
3. **Logos de clientes** (`assets/clientes/`): 16 arquivos raster com fundo branco, resolução
   baixa (≈ 340–930 px). Não usar sem autorização; ideal pedir os arquivos originais.
4. **Resolução das fotos** de produto (561–898 px): ver limite em design.md.
5. `assets/produtos-extras/tecnica-bordado-detalhe.png` já tem o selo "LOGO EM BORDADO" dentro da
   imagem; não adicionar legenda por cima.

## Perguntas para o cliente (enviar antes do lançamento)

1. Qual a cidade/UF? Cada endereço é fábrica, loja ou escritório? Há horário de atendimento?
2. Podemos exibir as marcas dos clientes (mockups e logos)? Quais não?
3. Existem fotos originais em alta dos produtos e da fábrica/produção?
4. Qual WhatsApp é o principal para o botão? O segundo deve aparecer só no rodapé?
5. Sublimação e bordado em camisetas, e DTF em polos: têm mínimo? (hoje "a consultar")
6. Querem rastrear cliques no WhatsApp? (afeta cookies/LGPD)

## Critérios de aceite do site completo

- O hero passa no teste de identidade (design.md).
- Todas as seções do mapa existem, com o conteúdo de `content/catalogo.md`, sem nada inventado.
- Builder cobre todas as combinações e funciona por teclado e leitor de tela.
- Metas mensuráveis atingidas e `docs/review.md` com os prints de 320, 390, 768, 1024, 1440 e
  1920 px e a auditoria anti-slop feita item a item.
- Nenhum arquivo de `reference/` foi editado.
