# filme-blender-claude — Claude makes your 3D film in Blender

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Filme 3D no Blender](guia/assets/banner.jpg)](https://inematds.github.io/filme-blender-claude/guia/en/)

## What it is

**You want a 3D film that looks like a commercial for your brand, your channel or your class, without paying a production company.**
In this free kit, Claude Code writes the code and Blender turns it into a film. It includes:

- **3 ready-made films**: A Garra, A Equipe da Madrugada and O Salto, in Portuguese;
- **an atlas of 14 3D styles** in 7 families, each with its own recipe and a clip made with code;
- **a character guide**: 6 decisions and 5 recipes.

You decide and approve; Claude is the one operating Blender. Full guide: https://inematds.github.io/filme-blender-claude/guia/en/

## To get started: paste this request into Claude Code

```text
Read the repository https://github.com/inematds/filme-blender-claude (the README, the prompts for the 3 films, the style atlas and the character guide). Check whether Blender is installed on this computer and tell me the version. Then ask me which of the 3 films (A Garra, A Equipe da Madrugada or O Salto) or which style from the atlas I want, and what my brand or my subject is. Before animating, show me a still test frame and the shot list, and wait for my OK. Ask for my logo file instead of drawing it. Do not install or download anything without my approval.
```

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

## License

MIT. Free projects and courses: https://inema.club
