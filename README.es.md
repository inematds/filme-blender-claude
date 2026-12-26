# filme-blender-claude — Claude hace tu película 3D en Blender

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Filme 3D no Blender](guia/assets/banner.jpg)](https://inematds.github.io/filme-blender-claude/guia/es/)

## Qué es

**Quieres una película 3D con aspecto de comercial para tu marca, tu canal o tu clase, sin pagarle a una productora.**
En este kit gratuito, Claude Code escribe el código y Blender lo convierte en película. Incluye:

- **3 pedidos de película para completar**: A Garra, A Equipe da Madrugada y O Salto, en portugués;
- **[Mira la película A Garra: 60 segundos, hecha en Blender con código escrito por Claude](guia/assets/a-garra.mp4)**;
- **un atlas de 14 estilos 3D** en 7 familias, cada uno con su receta y un clip hecho con código;
- **una guía de personajes**: 6 decisiones y 5 recetas.

Tú decides y apruebas; quien opera Blender es Claude. Guía completa: https://inematds.github.io/filme-blender-claude/guia/es/

## Para empezar: pega este pedido en Claude Code

```text
Leia o repositório https://github.com/inematds/filme-blender-claude (o README, os prompts dos 3 filmes, o atlas de estilos e o guia de personagens). Confira se o Blender está instalado neste computador e me diga a versão. Depois me pergunte qual dos 3 filmes (A Garra, A Equipe da Madrugada ou O Salto) ou qual estilo do atlas eu quero, e qual é a minha marca ou o meu assunto. Antes de animar, me mostre um quadro de teste parado e a lista de tomadas, e espere o meu OK. Peça o arquivo da minha logo em vez de desenhar. Não instale nem baixe nada sem o meu sim.
```

## Cuánto cuesta

La guía, el kit y Blender son gratis. Necesitas un plan de pago de Claude para usar Claude Code: revisa el precio en el sitio oficial. El kit no llama a ningún servicio que cobre por uso. En la Película 3, la voz solo cuesta si eliges un servicio de pago.

- **🧠 IA:** Claude lee el kit, propone ideas, escribe el código de las escenas y corrige lo que le pidas. Todo eso consume el límite de tu plan.
- **⚙️ Programa, sin IA:** Blender genera los cuadros en tu computadora, sin gastar IA. ffmpeg junta todo en video. Aquí el costo es tiempo: una película completa tarda horas.
- **🔌 Servicio externo:** Ninguno obligatorio. En la Película 3, puedes usar un servicio de voz al que ya estés suscrito, y ese servicio puede cobrar. Grabar tu propia voz es gratis.

## Qué incluye el kit

Este kit te ayuda a pedirle a Claude Code una película 3D de tu marca, tu canal o tu clase, con pedidos listos para completar y tu aprobación en cada etapa. Para eso, recibes lo siguiente:

**Las piezas principales**

- **[Pedido de la película A Garra (en portugués)](prompts/01-garra.md)**: pide un comercial sin narración en el que una máquina de garra atrapa la cápsula con lo que entrega tu marca.
- **[Pedido de la película A Equipe da Madrugada (en portugués)](prompts/02-equipe.md)**: pide un comercial con robots pequeños que salen de la pantalla e incluye una tabla con 8 de ellos: tarea, forma, color y objeto.
- **[Pedido de la película O Salto (en portugués)](prompts/03-salto.md)**: pide una película narrada, con aire de filmación real, que empieza por el texto de la narración y muestra una época por toma.
- **[Atlas de estilos 3D (en portugués)](ESTILOS.md)**: describe el aspecto de cada estilo, en 7 familias, e incluye un pedido para completar con tu tema.
- **[Guía de personajes (en portugués)](PERSONAGENS.md)**: explica las 6 decisiones de un personaje, da 5 recetas e incluye un pedido listo para crear el tuyo.

**Lo que viene incluido**

- **[Guía de preparación (en portugués)](PREPARO.md)**: enumera lo que necesitas tener y explica las dos formas de conectar Claude con Blender.
- **[Escenas animadas de los 14 estilos](clipes/estilos)**: muestra en el navegador una escena corta de cada estilo, hecha solo con código; necesita un servidor local (página abierta en tu PC).
- **[Grabador de las escenas en video](clipes/render.mjs)**: convierte la escena de un estilo en un video MP4 sin sonido; necesita Node, Playwright y ffmpeg instalados.
- **[Robot pequeño de ejemplo](exemplos/robo_prova.py)**: arma en Blender un robot de juguete que entra rodando, gira hacia la cámara y parpadea; genera imágenes, no el video terminado.
- **[Prueba en video, con el tiempo medido](prova)**: muestra el robot pequeño en 4 segundos de video y registra los 780 segundos que tardó la computadora en generar las imágenes.
- **[Lista de lo que no se probó](LIMITES.md)**: avisa lo que todavía no se ha probado, como las películas A Equipe da Madrugada y O Salto y el uso de la tarjeta gráfica.

## El proceso, de principio a fin

| # | paso | comando | quién lo hace |
|---|---|---|---|
| 1 | instalar Blender y abrir Claude Code en una carpeta | `PREPARO.md` | 🧠 tú |
| 2 | elegir la película o el estilo | `prompts/` o `ESTILOS.md` | 🧠 tú |
| 3 | definir los personajes (6 decisiones) | `PERSONAGENS.md` | 🧠 tú + Claude |
| 4 | pegar el prompt completado y aprobar el cuadro de prueba y la lista de tomas | prompt en Claude Code | 🧠 tú + Claude |
| 5 | Claude construye y renderiza las vistas previas | `blender -b -P cena.py` (o MCP de Blender) | 🤖 Claude |
| 6 | sonido, render final 1920×1080 y logo | prompt, pasos 4–5 | 🤖 Claude |
| 7 | revisar el tiempo y el resultado | `prova/medida.json` como referencia | 🧠 tú |

## Instalación técnica

### Requisitos previos

- **Claude Code** (app de Claude en la computadora, pestaña *Code*, o la terminal), con un plan pago de Claude.
- **Blender** (gratis, código abierto): blender.org (Windows/Mac/Linux x86) o el gestor de paquetes (Linux ARM).
- Una carpeta de trabajo con Claude Code abierto en ella; el modelo más potente que tengas, con esfuerzo alto.
- Detalles y las dos formas de conectar Claude con Blender (MCP o script sin ventana): `PREPARO.md`.

### Archivos

| archivo | qué es |
|---|---|
| `prompts/01-garra.md` | Película 1: prompt corto, Claude decide casi todo (máquina de garra en una lavandería) |
| `prompts/02-equipe.md` | Película 2: equipo de robotitos que sale del monitor, con la tabla del elenco |
| `prompts/03-salto.md` | Película 3: narrada, con aspecto de filmación real (una era por toma) |
| `ESTILOS.md` | atlas de estilos en 7 familias: receta de forma, material, luz, cámara y movimiento + prompt base |
| `PERSONAGENS.md` | las 6 decisiones de un personaje y 5 recetas (robot de juguete, plastilina, low-poly, papel, mascota) |
| `PREPARO.md` | qué instalar y las dos formas de conectar Claude con Blender (MCP o script) |
| `clipes/` | clip de 6 s de cada estilo, hecho solo con código three.js (`clipes/estilos/NN-nombre.js`) + el render a MP4 (`clipes/render.mjs`) |
| `exemplos/robo_prova.py` | robotito hecho solo con código en Blender, sin descargar nada |
| `prova/medida.json` | el tiempo real del render de la prueba |
| `LIMITES.md` | lo que no se probó aquí |

### Prueba rápida (2 minutos)

```bash
blender -b -P exemplos/robo_prova.py -- --saida /tmp/robo_ --res 960x540 --amostras 24 --still
```

Clip de un estilo (Node 18+, playwright y ffmpeg):
```bash
node clipes/render.mjs 01-lowpoly /tmp/estilo-01.mp4
```
Genera `/tmp/robo_still.png`. Aquí (Blender 4.0.2, solo CPU) un cuadro de estos sale en ~2 s; la animación de 4 s en
1280×720 tardó 780 s en la versión actual (la 1.ª versión, sin eje en las ruedas, tardó 740 s) (`prova/medida.json`).

La película A Garra (60 s, 1920×1080, con sonido) tardó cerca de 42 horas de render, solo en el procesador.

## Licencia

MIT. Proyectos y cursos gratuitos: https://inema.club
