# filme-blender-claude — o Claude faz o seu filme 3D no Blender

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Filme 3D no Blender](guia/assets/banner.jpg)](https://inematds.github.io/filme-blender-claude/guia/)

## O que é

**Você quer um filme 3D com cara de comercial para a sua marca, o seu canal ou a sua aula, sem pagar produtora.**
Neste kit gratuito, o Claude Code escreve o código e o Blender transforma em filme. Ele traz:

- **3 pedidos de filme para preencher**: A Garra, A Equipe da Madrugada e O Salto, em português;
- **[Assista A Garra: 60 segundos, feito no Blender com código escrito pelo Claude](guia/assets/a-garra.mp4)**;
- **um atlas de 14 estilos 3D** em 7 famílias, cada um com a sua receita e um clipe feito com código;
- **um guia de personagens**: 6 decisões e 5 receitas.

Você decide e aprova; quem opera o Blender é o Claude. Guia completo: https://inematds.github.io/filme-blender-claude/guia/

## Para começar: cole este pedido no Claude Code

```text
Leia o repositório https://github.com/inematds/filme-blender-claude (o README, os prompts dos 3 filmes, o atlas de estilos e o guia de personagens). Confira se o Blender está instalado neste computador e me diga a versão. Depois me pergunte qual dos 3 filmes (A Garra, A Equipe da Madrugada ou O Salto) ou qual estilo do atlas eu quero, e qual é a minha marca ou o meu assunto. Antes de animar, me mostre um quadro de teste parado e a lista de tomadas, e espere o meu OK. Peça o arquivo da minha logo em vez de desenhar. Não instale nem baixe nada sem o meu sim.
```

## Quanto custa

O guia, o kit e o Blender são grátis. Você precisa de um plano pago do Claude para usar o Claude Code: confira o preço no site oficial. O kit não chama serviço que cobre por uso. No Filme 3, a voz só custa se você escolher um serviço pago.

- **🧠 IA:** O Claude lê o kit, propõe ideias, escreve o código das cenas e corrige o que você pedir. Tudo isso gasta o limite do seu plano.
- **⚙️ Programa, sem IA:** O Blender gera os quadros no seu computador, sem gastar IA. O ffmpeg junta tudo em vídeo. O custo aqui é tempo: um filme completo leva horas.
- **🔌 Serviço externo:** Nenhum obrigatório. No Filme 3, você pode usar um serviço de voz que já assina, e ele pode cobrar. Gravar a sua voz é grátis.

## O que vem no kit

Este kit serve para você pedir ao Claude Code um filme 3D da sua marca, canal ou aula, com pedidos prontos para preencher e aprovação sua em cada etapa. Para isso, você recebe:

**As peças principais**

- **[Pedido do filme A Garra](prompts/01-garra.md)**: pede um comercial sem narração em que uma máquina de garra pega a cápsula com o que a sua marca entrega.
- **[Pedido do filme A Equipe da Madrugada](prompts/02-equipe.md)**: pede um comercial com robozinhos que saem da tela e traz uma tabela com 8 deles: tarefa, forma, cor e objeto.
- **[Pedido do filme O Salto](prompts/03-salto.md)**: pede um filme narrado, com cara de filmagem real, que começa pelo texto da narração e mostra uma época por tomada.
- **[Atlas de estilos 3D](ESTILOS.md)**: descreve o visual de cada estilo, em 7 famílias, e traz um pedido para preencher com o seu assunto.
- **[Guia de personagens](PERSONAGENS.md)**: explica as 6 decisões de um personagem, dá 5 receitas e traz um pedido pronto para criar o seu.

**O que vem junto**

- **[Guia de preparo](PREPARO.md)**: lista o que você precisa ter e explica os dois jeitos de ligar o Claude ao Blender.
- **[Cenas animadas dos 14 estilos](clipes/estilos)**: mostra no navegador uma cena curta de cada estilo, feita só com código; precisa de um servidor local (página aberta no seu PC).
- **[Gravador das cenas em vídeo](clipes/render.mjs)**: transforma a cena de um estilo em vídeo MP4 sem som; precisa de Node, Playwright e ffmpeg instalados.
- **[Robozinho de exemplo](exemplos/robo_prova.py)**: monta no Blender um robô de brinquedo que entra rolando, vira para a câmera e pisca; gera imagens, não o vídeo pronto.
- **[Prova em vídeo, com o tempo medido](prova)**: mostra o robozinho em 4 segundos de vídeo e registra os 780 segundos que o computador levou para gerar as imagens.
- **[Lista do que não foi testado](LIMITES.md)**: avisa o que ainda não foi testado, como os filmes A Equipe da Madrugada e O Salto e o uso da placa de vídeo.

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

O filme A Garra (60 s, 1920×1080, com som) levou cerca de 42 horas de render, só no processador.

## Licença

MIT. Projetos e cursos gratuitos: https://inema.club
