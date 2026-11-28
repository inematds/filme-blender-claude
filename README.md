# filme-blender-claude — o Claude faz o seu filme 3D no Blender

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Filme 3D no Blender](guia/assets/banner.jpg)](https://inematds.github.io/filme-blender-claude/guia/)

## O que é

**Você quer um filme 3D com cara de comercial para a sua marca, o seu canal ou a sua aula, sem pagar produtora.**
Neste kit gratuito, o Claude Code escreve o código e o Blender transforma em filme. Ele traz:

- **3 filmes prontos**: A Garra, A Equipe da Madrugada e O Salto, em português;
- **um atlas de 14 estilos 3D** em 7 famílias, cada um com a sua receita e um clipe feito com código;
- **um guia de personagens**: 6 decisões e 5 receitas.

Você decide e aprova; quem opera o Blender é o Claude. Guia completo: https://inematds.github.io/filme-blender-claude/guia/

## Para começar: cole este pedido no Claude Code

```text
Leia o repositório https://github.com/inematds/filme-blender-claude (o README, os prompts dos 3 filmes, o atlas de estilos e o guia de personagens). Confira se o Blender está instalado neste computador e me diga a versão. Depois me pergunte qual dos 3 filmes (A Garra, A Equipe da Madrugada ou O Salto) ou qual estilo do atlas eu quero, e qual é a minha marca ou o meu assunto. Antes de animar, me mostre um quadro de teste parado e a lista de tomadas, e espere o meu OK. Peça o arquivo da minha logo em vez de desenhar. Não instale nem baixe nada sem o meu sim.
```

## O processo, do início ao fim

| # | passo | comando | quem faz |
|---|---|---|---|
| 1 | instalar o Blender e abrir o Claude Code numa pasta | `PREPARO.md` | 🧠 você |
| 2 | escolher o filme ou o estilo | `prompts/` ou `ESTILOS.md` | 🧠 você |
| 3 | definir os personagens (6 decisões) | `PERSONAGENS.md` | 🧠 você + Claude |
| 4 | colar o prompt preenchido e aprovar quadro de teste e lista de tomadas | prompt no Claude Code | 🧠 você + Claude |
| 5 | o Claude constrói e renderiza as prévias | `blender -b -P cena.py` (ou MCP do Blender) | 🤖 Claude |
| 6 | som, render final 1920×1080 e logo | prompt, passos 4–5 | 🤖 Claude |
| 7 | conferir o tempo e o resultado | `prova/medida.json` como referência | 🧠 você |

## Instalação técnica

### Pré-requisitos

- **Claude Code** (app do Claude no computador, aba *Code*, ou o terminal), com plano pago do Claude.
- **Blender** (grátis, código aberto): blender.org (Windows/Mac/Linux x86) ou o gerenciador de pacotes (Linux ARM).
- Uma pasta de trabalho com o Claude Code aberto nela; o modelo mais forte que você tiver, com esforço alto.
- Detalhes e os dois jeitos de ligar o Claude ao Blender (MCP ou script sem janela): `PREPARO.md`.

### Arquivos

| arquivo | o que é |
|---|---|
| `prompts/01-garra.md` | Filme 1: prompt curto, o Claude decide quase tudo (máquina de garra numa lavanderia) |
| `prompts/02-equipe.md` | Filme 2: equipe de robozinhos que sai do monitor, com a tabela do elenco |
| `prompts/03-salto.md` | Filme 3: narrado, com cara de filmagem real (uma era por tomada) |
| `ESTILOS.md` | atlas de estilos em 7 famílias: receita de forma, material, luz, câmera e movimento + prompt-base |
| `PERSONAGENS.md` | as 6 decisões de um personagem e 5 receitas (robô de brinquedo, massinha, low-poly, papel, mascote) |
| `PREPARO.md` | o que instalar e os dois jeitos de ligar o Claude ao Blender (MCP ou script) |
| `clipes/` | clipe de 6 s de cada estilo, feito só com código three.js (`clipes/estilos/NN-nome.js`) + o render em MP4 (`clipes/render.mjs`) |
| `exemplos/robo_prova.py` | robozinho feito só com código no Blender, sem baixar nada |
| `prova/medida.json` | o tempo real do render da prova |
| `LIMITES.md` | o que não foi testado aqui |

### Teste rápido (2 minutos)

```bash
blender -b -P exemplos/robo_prova.py -- --saida /tmp/robo_ --res 960x540 --amostras 24 --still
```

Clipe de um estilo (Node 18+, playwright e ffmpeg):
```bash
node clipes/render.mjs 01-lowpoly /tmp/estilo-01.mp4
```
Gera `/tmp/robo_still.png`. Aqui (Blender 4.0.2, só CPU) um quadro desses sai em ~2 s; a animação de 4 s em
1280×720 levou 780 s na versão atual (a 1ª versão, sem eixo nas rodas, levou 740 s) (`prova/medida.json`).

## Licença

MIT. Projetos e cursos gratuitos: https://inema.club
