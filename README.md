# Ready to Issue: Superior Lofts

Estudo interativo de um prédio histórico em 1729 Superior Ave, Cleveland. Mostra o prédio em 3D, os andares mobiliados, a composição de apartamentos e o retorno com cada incentivo ligado ou desligado.

**Site:** https://mburity.github.io/ready-to-issue/

## Abrir no VS Code

1. Clone o repositório e abra a pasta no VS Code.
2. Instale a extensão recomendada, Live Server.
3. Clique em **Go Live**, no canto inferior direito.

Não há etapa de build: o site é HTML, CSS e JavaScript. O que entra no branch `main` é publicado.

## Arquivos

| Caminho | O que faz |
|---|---|
| `src/model.js` | Conta financeira e premissas iniciais |
| `src/layout.js` | Plantas do projeto e redistribuição dos apartamentos |
| `src/furniture.js` | Divisões e móveis ilustrativos |
| `src/scene.js` | Cena 3D (three.js) |
| `src/app.js` | Interface |
| `data/` | Fachada extraída do modelo Rhino |
| `tools/export_rhino.py` | Refaz `data/` a partir do `.3dm` (`pip install rhino3dm`) |
| `tests/` | `npm test` |

## Limites

Estudo acadêmico, não uma avaliação nem recomendação de investimento. As fontes e as simplificações estão na aba **Fontes** do site.

three.js está em `vendor/`, sob licença MIT (`vendor/three.LICENSE`).
