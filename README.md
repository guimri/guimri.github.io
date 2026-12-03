# Portfólio · Guilherme Mendes Ribeiro

Portfólio pessoal de QA e desenvolvimento Java: **https://guimri.github.io**

Site estático feito à mão, sem framework, build ou bibliotecas: HTML, CSS, JavaScript e um shader GLSL
(objeto de vidro renderizado em WebGL por raymarching).

## Rodar localmente

```
python -m http.server 5500
```

Acesse http://localhost:5500.

## Estrutura

```
index.html        conteúdo da página
css/              estilos base e um arquivo por componente
js/core.js        namespace e utilitários compartilhados
js/modules/       um módulo por efeito (tema, vidro WebGL, cursor, galeria...)
js/main.js        inicialização dos módulos
fonts/            fontes servidas localmente
```

## Detalhes

- Tema claro/escuro e tipografia sans/mono, salvos no navegador.
- Respeita `prefers-reduced-motion`; sem WebGL ou sem JavaScript, o conteúdo continua acessível.
- Content Security Policy restrita ao próprio domínio, sem scripts inline nem requisições a terceiros.

## Créditos

Fontes [Space Grotesk](https://github.com/floriankarsten/space-grotesk) e
[IBM Plex Mono](https://github.com/IBM/plex), sob a SIL Open Font License.
