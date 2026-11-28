# Preparo: o que você precisa

| # | o quê | como | custo |
|---|---|---|---|
| 1 | **Claude Code** | app do Claude no computador (aba *Code*) ou o terminal. Não funciona no chat do site: ele precisa mexer em arquivos | plano pago do Claude |
| 2 | **Blender** | baixe em blender.org (Windows/Mac/Linux x86) ou pelo gerenciador de pacotes (Linux ARM) | grátis, código aberto |
| 3 | **Uma pasta de trabalho** | crie, por exemplo, `Filmes`, e abra o Claude Code nela; confie na pasta quando ele pedir | — |
| 4 | **Modelo e esforço** | o modelo mais forte que você tiver, com esforço alto | — |
| 5 | **Ligação Claude ↔ Blender** | dois caminhos, abaixo | — |

## Dois jeitos de o Claude usar o Blender

**A. Blender aberto + MCP do Blender.** O MCP é a "tomada" que deixa o Claude conversar com um programa.
Você pede no próprio prompt: *"encontre e instale o MCP do Blender e me mostre o que vai instalar antes"*.
Bom para quem quer ver a cena sendo montada na tela.

**B. Blender sem janela, por script (o que usamos aqui).** O Claude escreve um arquivo Python (`bpy`) e roda
`blender -b -P cena.py`. Não precisa de MCP nem de tela, funciona em servidor e fica tudo guardado em arquivo,
fácil de repetir e corrigir. Exemplo pronto: `exemplos/robo_prova.py`.

```bash
blender -b -P exemplos/robo_prova.py -- --saida saida/robo_ --quadros 96 --res 1280x720 --amostras 48
ffmpeg -framerate 24 -i saida/robo_%04d.png -c:v libx264 -pix_fmt yuv420p robo.mp4
```

## Quanto tempo leva

O tempo quase todo é **render** (gerar cada quadro em alta qualidade), não a conversa.
Medido aqui (ver `prova/medida.json`): a prova de 4 s do robozinho em 1280×720 renderizou na CPU,
sem placa de vídeo. Um filme de 60–75 s com cenário completo, em 1080p, leva horas; com placa de vídeo
NVIDIA (CUDA/OptiX) cai muito.

**Dicas para não perder tempo**
- Peça prévias pequenas (640×360, poucas amostras) e só o final em 1080p.
- Aprove o quadro parado antes de animar e a lista de tomadas antes de construir.
- Um filme por vez. Se o computador esquentar demais, reduza amostras ou resolução.
