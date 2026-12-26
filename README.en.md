# filme-blender-claude — Claude makes your 3D film in Blender

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Filme 3D no Blender](guia/assets/banner.jpg)](https://inematds.github.io/filme-blender-claude/guia/en/)

## What it is

**You want a 3D film that looks like a commercial for your brand, your channel or your class, without paying a production company.**
In this free kit, Claude Code writes the code and Blender turns it into a film. It includes:

- **3 film prompts to fill in**: A Garra (The Claw), A Equipe da Madrugada and O Salto, in Portuguese;
- **[Watch The Claw: 60 seconds, made in Blender with code written by Claude](guia/assets/a-garra.mp4)**;
- **an atlas of 14 3D styles** in 7 families, each with its own recipe and a clip made with code;
- **a character guide**: 6 decisions and 5 recipes.

You decide and approve; Claude is the one operating Blender. Full guide: https://inematds.github.io/filme-blender-claude/guia/en/

## To get started: paste this request into Claude Code

```text
Read the repository https://github.com/inematds/filme-blender-claude (the README, the prompts for the 3 films, the style atlas and the character guide). Check whether Blender is installed on this computer and tell me the version. Then ask me which of the 3 films (A Garra, A Equipe da Madrugada or O Salto) or which style from the atlas I want, and what my brand or my subject is. Before animating, show me a still test frame and the shot list, and wait for my OK. Ask for my logo file instead of drawing it. Do not install or download anything without my approval.
```

## How much it costs

The guide, the kit and Blender are free. You need a paid Claude plan to use Claude Code: check the price on the official website. The kit doesn't call any service that charges per use. In Film 3, the voice only costs money if you choose a paid service.

- **🧠 AI:** Claude reads the kit, proposes ideas, writes the code for the scenes and fixes whatever you ask. All of this uses up your plan's limit.
- **⚙️ Software, no AI:** Blender generates the frames on your computer, without using any AI. ffmpeg joins everything into a video. The cost here is time: a complete film takes hours.
- **🔌 External service:** None required. In Film 3, you can use a voice service you already subscribe to, and it may charge. Recording your own voice is free.

## What’s in the kit

This kit helps you ask Claude Code for a 3D film for your brand, your channel or your class, with ready-made prompts to fill in and your approval at every step. Here’s what you get:

**The main pieces**

- **[Prompt for the film The Claw (in Portuguese)](prompts/01-garra.md)**: asks for a commercial with no narration in which a claw machine grabs the capsule holding what your brand delivers.
- **[Prompt for the film The Night Shift Team (in Portuguese)](prompts/02-equipe.md)**: asks for a commercial with little robots that come out of the screen and includes a table with 8 of them: task, shape, color and object.
- **[Prompt for the film The Leap (in Portuguese)](prompts/03-salto.md)**: asks for a narrated film, with the look of real footage, that starts from the narration script and shows one era per shot.
- **[Atlas of 3D styles (in Portuguese)](ESTILOS.md)**: describes the look of each style, in 7 families, and includes a prompt to fill in with your subject.
- **[Character guide (in Portuguese)](PERSONAGENS.md)**: explains the 6 decisions for a character, gives 5 recipes and includes a ready-made prompt to create your own.

**What comes with it**

- **[Setup guide (in Portuguese)](PREPARO.md)**: lists what you need to have and explains the two ways to connect Claude to Blender.
- **[Animated scenes of the 14 styles](clipes/estilos)**: shows a short scene of each style in the browser, made with code alone; needs a local server (a page open on your PC).
- **[Scene-to-video recorder](clipes/render.mjs)**: turns the scene of a style into a silent MP4 video; needs Node, Playwright and ffmpeg installed.
- **[Sample little robot](exemplos/robo_prova.py)**: builds a toy robot in Blender that rolls in, turns to the camera and blinks; it generates images, not the finished video.
- **[Video proof, with the time measured](prova)**: shows the little robot in 4 seconds of video and records the 780 seconds the computer took to generate the images.
- **[List of what hasn't been tested](LIMITES.md)**: tells you what has not been tested yet, such as the films The Night Shift Team and The Leap and the use of a graphics card.

## The process, from start to finish

| # | step | command | who does it |
|---|---|---|---|
| 1 | install Blender and open Claude Code in a folder | `PREPARO.md` | 🧠 you |
| 2 | choose the film or the style | `prompts/` or `ESTILOS.md` | 🧠 you |
| 3 | define the characters (6 decisions) | `PERSONAGENS.md` | 🧠 you + Claude |
| 4 | paste the filled-in prompt and approve the test frame and shot list | prompt in Claude Code | 🧠 you + Claude |
| 5 | Claude builds and renders the previews | `blender -b -P cena.py` (or Blender MCP) | 🤖 Claude |
| 6 | sound, final 1920×1080 render and logo | prompt, steps 4–5 | 🤖 Claude |
| 7 | check the timing and the result | `prova/medida.json` as reference | 🧠 you |

## Technical installation

### Prerequisites

- **Claude Code** (the Claude desktop app, *Code* tab, or the terminal), with a paid Claude plan.
- **Blender** (free, open source): blender.org (Windows/Mac/Linux x86) or your package manager (Linux ARM).
- A working folder with Claude Code open in it; the strongest model you have, with high effort.
- Details and the two ways to connect Claude to Blender (MCP or headless script): `PREPARO.md`.

### Files

| file | what it is |
|---|---|
| `prompts/01-garra.md` | Film 1: short prompt, Claude decides almost everything (claw machine in a laundromat) |
| `prompts/02-equipe.md` | Film 2: a team of little robots that comes out of the monitor, with the cast table |
| `prompts/03-salto.md` | Film 3: narrated, with a live-action footage look (one era per shot) |
| `ESTILOS.md` | style atlas in 7 families: recipe for shape, material, light, camera and motion + base prompt |
| `PERSONAGENS.md` | the 6 decisions behind a character and 5 recipes (toy robot, clay, low-poly, paper, mascot) |
| `PREPARO.md` | what to install and the two ways to connect Claude to Blender (MCP or script) |
| `clipes/` | a 6 s clip of each style, made with three.js code only (`clipes/estilos/NN-name.js`) + the MP4 renderer (`clipes/render.mjs`) |
| `exemplos/robo_prova.py` | little robot made purely with code in Blender, without downloading anything |
| `prova/medida.json` | the actual render time of the proof |
| `LIMITES.md` | what was not tested here |

### Quick test (2 minutes)

```bash
blender -b -P exemplos/robo_prova.py -- --saida /tmp/robo_ --res 960x540 --amostras 24 --still
```

Clip of one style (Node 18+, playwright and ffmpeg):
```bash
node clipes/render.mjs 01-lowpoly /tmp/estilo-01.mp4
```
Generates `/tmp/robo_still.png`. Here (Blender 4.0.2, CPU only) a frame like this comes out in ~2 s; the 4 s animation at
1280×720 took 780 s in the current version (the 1st version, without wheel axles, took 740 s) (`prova/medida.json`).

The film The Claw (60 s, 1920×1080, with sound) took about 42 hours to render, on the processor only.

## License

MIT. Free projects and courses: https://inema.club
