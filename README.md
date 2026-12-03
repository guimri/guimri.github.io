# Portfólio · Guilherme Mendes Ribeiro

Site estático, sem build e sem bibliotecas: HTML, CSS, JavaScript puro e um shader GLSL.

## Rodar localmente

Abrir `index.html` direto funciona. Para testar como ficará publicado, sirva a pasta:

```
python -m http.server 5500
```

e acesse http://localhost:5500.

## Estrutura

```
index.html                 conteúdo e prévias dos projetos (<template id="preview-...">)
fonts/                     Space Grotesk e IBM Plex Mono (woff2, OFL), servidas pelo próprio site
css/fonts.css              @font-face das fontes locais
css/base.css               tokens (cores, fontes), reset e layout das seções
css/components/
  controls.css             seletores de tema e de tipografia
  cursor.css               cursor personalizado
  glass.css                tela do objeto de vidro
  marquee.css              faixas de texto em movimento
  reveal.css               animações de entrada na rolagem
  spec.css                 bloco "perfil.cy.ts" e selo giratório
  gallery.css              lista interativa de projetos
js/boot.js                 aplica tema/tipografia salvos antes da pintura (único script no <head> sem defer)
js/core.js                 namespace Portfolio, preferências e utilitários
js/modules/
  theme.js                 claro/escuro (salvo no navegador) e barra do topo
  typeface.js              tipografia convencional/monoespaçada
  glass.js                 objeto de vidro em WebGL (raymarching) e coreografia por seção
  cursor.js                cursor que reage a links e a [data-cursor]
  reveal.js                IntersectionObserver para [data-reveal]
  marquee.js               duplica e cronometra as faixas [data-marquee]
  gallery.js               abrir/fechar projetos e prévia que segue o mouse
  clock.js                 hora de Brasília em [data-clock]
js/main.js                 inicializa os módulos
```

Cada módulo se registra com `Portfolio.register(nome, init)` e funciona sozinho:
para remover um efeito, tire o `<script>` e o `<link>` dele.

## Personalizar

- **Cor de destaque:** `--accent` em `css/base.css` (uma para o tema claro, outra para o escuro).
- **Print real de um projeto:** adicione `data-preview-src="img/arquivo.png"` no `<li class="project">`.
- **Novo projeto:** copie um `<li class="project">`, troque os ids e crie o `<template id="preview-...">`.
- **Texto no cursor:** qualquer elemento com `data-cursor="texto"`.

## Acessibilidade

- Com "reduzir movimento" ativo no sistema, o marquee, o selo e as entradas ficam parados; o objeto de vidro vira um quadro estático no hero e some suavemente ao rolar.
- O cursor personalizado só liga com mouse; em tela de toque fica o comportamento padrão.
- Sem JavaScript todo o conteúdo continua visível, com os projetos abertos.

## Objeto de vidro (glass.js)

Uma única peça, não uma textura: uma fita de vidro torcida 1,5 volta (quase uma Möbius) atravessada por duas
gotas líquidas que se fundem a ela. É desenhada por raymarching num fragment shader, com refração, dispersão
cromática (um índice de refração por canal) e reflexo de um estúdio procedural que usa as cores do tema.

**Coreografia.** Cada seção diz onde o objeto deve ficar, em frações da tela:

```html
<section data-glass="x y escala opacidade" data-glass-m="...versão para celular...">
```

Conforme a rolagem, o objeto desliza entre esses pontos, sempre para uma área vazia da composição
(à direita do nome no hero, na coluna livre de Experiência, ao lado de "Vamos conversar?" no fim).
Também vale em elementos internos (`.gallery`, `.certs`) para desviar de listas longas.
Para mudar a composição, ajuste esses atributos no `index.html`.

**Interação.** O mouse inclina o objeto; a velocidade da rolagem dá um impulso de giro que se dissipa.
Sem interação, ele continua girando e as gotas continuam orbitando, devagar.

**Desempenho.** Só os pixels perto do objeto fazem raymarching (o resto sai no primeiro teste), em resolução
reduzida, e o desenho pausa com a aba oculta. Sem WebGL, o canvas some e o site fica igual, só sem o objeto.

## Segurança

- **CSP** em `<meta http-equiv="Content-Security-Policy">` no `index.html`: só scripts, estilos, fontes e
  imagens do próprio site. Não existe JavaScript inline (por isso o `js/boot.js`); `style-src-attr`
  libera apenas os atributos `style` dos SVGs. Se adicionar um recurso externo, inclua o domínio na CSP.
- **Sem terceiros**: fontes locais, nenhum analytics, nenhum formulário. O site não faz requisição a outro domínio.
- **Currículo**: `CV_GuilhermeMendesRibeiro.pdf` é a versão sem telefone. Não troque pelo PDF com telefone.
