# Utopia Uniformes — Site Institucional

Site de uma página (single-page) para fábrica de uniformes. Stack: **Astro 5 + TypeScript estrito + CSS puro** (sem React, sem Tailwind, sem bibliotecas de UI/ícones/animação). Saída estática para hospedagem no Vercel.

---

## 🚀 Como rodar local

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento (hot reload)
npm run dev

# Build de produção
npm run build

# Preview do build (serve a pasta dist)
npm run preview

# Testes unitários (Vitest)
npm run test

# Testes E2E + acessibilidade (Playwright + axe)
npm run test:e2e

# Verificação de tipos + Astro check
npm run check
```

**Requisitos:** Node.js 20+, npm. Fontes self-host (Archivo 800; Open Sans 400/600/700) já incluídas.

---

## 📝 Como atualizar o catálogo

**Arquivo único:** `src/data/catalogo.ts`

Nele estão tipados:
- **Peças** (`pieces`): id, ref, nome, descrição, técnicas com `min: number | null`, foto padrão
- **Processo** (`processSteps`): 4 etapas com número, título, descrição completa
- **Contatos** (`contacts`): 2 WhatsApps (intl + display), e-mail, Instagram, 2 endereços
- **Mínimos por peça×técnica** — usados pelo builder

**Não edite:** `content/catalogo.md` (fonte original), `assets/` (originais do cliente), `reference/` (congelado).

Se adicionar peça/técnica nova:
1. Adicione em `catalogo.ts`
2. Coloque a foto em `src/assets/produtos/` ou `src/assets/produtos-extras/`
3. Atualize `src/data/photos.ts` se for foto de peça×técnica específica
4. Rode `npm run check && npm run test && npm run build`

---

## 🧪 Testes

| Comando | O que roda |
|---------|------------|
| `npm run test` | 64 testes unitários (Vitest) — lógica do builder, mínimos, status, WhatsApp |
| `npm run test:e2e` | 48 testes Playwright — hero diff (≤ 0,5%), axe zero violações, teclado, mobile, sem JS, rolagem horizontal 320–1920px |
| `npm run check` | `astro check` + `tsc --noEmit` (0 erros/avisos) |

**Antes de commit:** `npm run check && npm run test`  
**Antes de fechar tarefa de UI:** + `npm run build && npm run test:e2e`

---

## 🌐 Deploy no Vercel

1. Conecte o repositório GitHub no Vercel
2. Framework: **Astro** (detecta automaticamente)
3. Build Command: `npm run build` (já no `vercel.json`)
4. Output Directory: `dist` (já no `vercel.json`)
5. **Variáveis de ambiente:** nenhuma necessária (site 100% estático)
6. Deploy automático a cada push na `main`

O `vercel.json` já está na raiz com a configuração padrão.

---

## 📁 Estrutura de pastas (resumo)

```
├── assets/                 # Originais do cliente (não editar)
├── content/catalogo.md     # Fonte de verdade do texto (não editar)
├── reference/              # v0 congelado + baseline hero (não editar)
├── public/                 # Arquivos servidos direto (favicons, og-image, robots, sitemap)
├── scripts/                # Scripts Node (baseline, lighthouse, og-image)
├── src/
│   ├── assets/             # Imagens otimizadas pelo Astro (brand, fotos, clientes)
│   ├── components/         # .astro (Header, Hero, Solutions, Builder, Process, CTA, Clients, Footer, Thread, JsonLd)
│   ├── data/               # catalogo.ts, photos.ts, clients.ts (fontes tipadas)
│   ├── layouts/Base.astro  # Layout base + SEO/OG/JSON-LD/favicons
│   ├── pages/              # index.astro, 404.astro, rss.xml.js
│   ├── scripts/            # TS vanilla (builder, thread, nav, solutions, micro-slats)
│   └── styles/             # CSS puro (tokens, base, buttons, hero, solutions, builder, process, cta, footer, clients, thread, edges)
├── tests/
│   ├── unit/               # Vitest (builder-logic)
│   └── e2e/                # Playwright (hero, solutions, builder, closing, edges, thread, foundation)
├── docs/review.md          # Revisão final (T12)
├── astro.config.mjs        # Config Astro + @astrojs/sitemap
├── vercel.json             # Config deploy Vercel
├── package.json
└── README.md               # Este arquivo
```

---

## 📊 Métricas de qualidade (última execução)

| Ferramenta | Desktop | Mobile |
|------------|---------|--------|
| **Lighthouse Performance** | 99 | 99 |
| **Lighthouse Accessibility** | 97 | 97 |
| **Lighthouse Best Practices** | 100 | 100 |
| **Lighthouse SEO** | 100 | 100 |
| **axe (Playwright)** | 0 violações | 0 violações |
| **Hero visual diff** | ≤ 0,5% (4 viewports) | ✅ |
| **CLS acumulado** | 0,0002 | ✅ |
| **Sem rolagem horizontal** | 320–1920px | ✅ |

---

## 🎨 Design system (resumo)

- **Cores:** `--ink` `#272728`, `--paper` `#f7f6f6`, `--rosa` `#f63e81`, `--rosa-claro` `#ff7baa`
- **Fontes:** Archivo 800 (display), Open Sans 400/600/700 (body) — self-host, subset latin
- **Serrilhado:** `.zz::before` com máscara SVG (tesoura de picotar) — herda `background` da seção
- **Régua:** `.ruler` (horizontal, processo) + `.ruler-v` (vertical, hero)
- **Fio animado:** SVG + WebGL (Thread.astro + thread.ts) — alterna lados nas seções `.zz`, termina no laço `#bow`
- **MicroSlats:** Canvas WebGL no hero desktop (cores da marca), desativado no mobile

---

## 🔒 Analytics / Telemetria

**Desativado por padrão.** Nenhum script de terceiros, cookies, ou tracking incluído.

Se for ativar no futuro:
- Preferir solução **sem cookies** (ex: Plausible, Umami, ou Vercel Analytics)
- Atualizar `SPEC.md` e este `README.md`
- Adicionar banner de consentimento se necessário (LGPD)

---

## 📄 Licença / Propriedade

Código e design: **Utopia Uniformes**.  
Imagens em `assets/` e `src/assets/`: propriedade do cliente — **não redistribuir**.