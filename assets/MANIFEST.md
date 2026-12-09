# Manifesto de assets

Originais do cliente. **Não editar** (o pipeline do Astro gera as versões otimizadas em `src/assets`).
Resoluções em pixels; "p. N" é a página do PDF do catálogo.

## Marca

| Arquivo | Dimensão | Observações |
|---------|----------|-------------|
| `brand/logo-utopia.png` | 2325×984, transparente | Logo "Utopia" com sublinhado rosa e laço. Usado no cabeçalho (44 px de altura) e no rodapé. |
| `brand/laco.png` | 393×380, transparente | Laço isolado do logo (feito para este projeto). Usado no fechamento do fio de costura, favicon e `apple-touch-icon`. |

## Foto da equipe

| Arquivo | Dimensão | Alt sugerido |
|---------|----------|--------------|
| `fotos/equipe.jpg` | 1086×1448 | "Equipe da Utopia Uniformes vestindo camisetas da campanha Setembro Amarelo produzidas pela própria fábrica" |

Aguenta ~480 px CSS em tela 2×. Não ampliar além disso.

## Produtos (padrão por peça — são as fotos do v0)

| Arquivo | Dimensão | Peça | Legenda do catálogo | Observação |
|---------|----------|------|---------------------|------------|
| `produtos/camisetas.png` | 786×982 | Camisetas | "Impressão em DTF — Sem mínimo" | Florente Joias |
| `produtos/polos.png` | 561×701 | Polos | "Bordado — Mínimo 4 unid." | AS Distribuidora |
| `produtos/promocionais.png` | 898×1122 | Promocionais | "Sem pedido mínimo" | Fullin Contabilidade |
| `produtos/sociais.png` | 898×1122 | Sociais | "Mínimo de 4 unidades" | Técnico em Agropecuária |
| `produtos/operacionais.png` | 820×820 | Operacionais | "Mínimo de 4 unidades" | **Jaqueta HAMD com dois telefones legíveis nas costas. Só a frente, ou borrar.** |

Todos transparentes (RGBA), pensados para ficar sobre `--paper`.

## Extras extraídos do catálogo

| Arquivo | Dimensão | Origem | Uso sugerido |
|---------|----------|--------|--------------|
| `produtos-extras/tecnica-silk-camisetas.png` | 674×842, transparente | p. 4 | Camisetas + Silk screen ("Mínimo 10 unid."), Agro Vida |
| `produtos-extras/tecnica-silk-polos.png` | 674×842, transparente | p. 5 | Polos + Silk screen ("Mínimo 10 unid."), Sítio Santa Luzia |
| `produtos-extras/tecnica-bordado-detalhe.png` | 561×701, transparente só nos cantos | p. 7 | Sociais + Bordado (detalhe; já contém o selo "LOGO EM BORDADO") |
| `produtos-extras/operacional-calca.png` | 717×960, transparente | p. 8 | Operacionais (calça cinza); alternativa à jaqueta, sem telefones |
| `produtos-extras/vitrine-polo-preta-bordada.png` | 573×687, fundo bege | p. 3 | Vitrine de polo bordada em manequim. **Sem transparência.** |
| `produtos-extras/vitrine-social-cinza.png` | 687×825, fundo bege | p. 3 | Camisa social em manequim. **Sem transparência.** |
| `produtos-extras/vitrine-camiseta-cinza.png` | 714×794, fundo bege | p. 3 | Camiseta em manequim. **Sem transparência.** |

As três "vitrine" são fotos de manequim com fundo bege, que destoam do `--paper`. Só usar em moldura
própria (recorte retangular) ou deixar de fora.

### Mapa sugerido: foto por peça × técnica (para o builder)

| Peça | Técnica | Foto |
|------|---------|------|
| Camisetas | DTF | `produtos/camisetas.png` |
| Camisetas | Silk screen | `produtos-extras/tecnica-silk-camisetas.png` |
| Polos | Silk screen | `produtos-extras/tecnica-silk-polos.png` |
| Polos | Bordado | `produtos/polos.png` |
| Promocionais | qualquer | `produtos/promocionais.png` |
| Sociais | Bordado | `produtos/sociais.png` (ou o detalhe `tecnica-bordado-detalhe.png`) |
| Operacionais | Bordado | `produtos-extras/operacional-calca.png` ou frente da jaqueta |
| demais combinações | — | foto padrão da peça |

## Clientes (`clientes/`, p. 10)

16 logos raster, **fundo branco, sem transparência**, 342–929 px de largura. **Uso depende de
autorização** (SPEC.md).

| Arquivo | Cliente |
|---------|---------|
| `cimef-metalurgia.png` | Cimef Metalurgia |
| `toledo-transportes.png` | Toledo Transportes Rodoviários |
| `bml-stones.png` | BML Stones — Mármores e Granitos |
| `luchoa.png` | Luchoa — Excellence in Stones |
| `agrovida.png` | Agro Vida — Agropecuária e Petshop |
| `caf-cachoeiro.png` | CAF Cachoeiro — Cooperativa da Agricultura Familiar |
| `vp-granitos.png` | VP Granitos |
| `flexcontabil.png` | Flex Contábil |
| `centro-treinamento-avaliacao.png` | Centro de Treinamento e Avaliação |
| `gf-granitos.png` | GF Granitos |
| `stone-plaza-hotel.png` | Stone Plaza Hotel |
| `granlub-granitos.png` | Granlub Granitos (o logo já traz um telefone) |
| `grupo-pedra-do-pombal.png` | Grupo Pedra do Pombal |
| `zoppe.png` | Zoppé |
| `inca-servicos-industriais.png` | INCA Serviços Industriais |
| `cafesul.png` | Cafesul — Cooperativa dos Cafeicultores do Sul do ES |

## Fora do repo

`Porfólio_Utopia.pdf` (36 MB, Canva): guardar fora do git (`reference/` está no `.gitignore` para
`*.pdf`). O texto relevante já está em `content/catalogo.md`.
