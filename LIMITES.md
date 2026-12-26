# Limites (o que NÃO foi testado aqui)

| data | o quê | por quê | status |
|---|---|---|---|
| 2026-12-26 | Filmes A Equipe da Madrugada e O Salto completos | só A Garra foi feito inteiro aqui (60 s, 1920×1080, cerca de 42 h de render na CPU); os outros dois não foram renderizados | aberto |
| 2026-11-28 | MCP do Blender | a prova usa o caminho por script (`blender -b -P`), que não precisa de MCP nem de janela | aberto |
| 2026-11-28 | Render na GPU | nesta máquina (ARM64, GB10) o Blender 4.0.2 do apt enxerga a GPU mas não renderiza nela; em PC com NVIDIA e Blender 4.x/5.x oficial, CUDA/OptiX devem acelerar muito | aberto |
| 2026-11-28 | Estilos em three.js | as receitas estão em `ESTILOS.md` e as imagens do guia são ilustrações; nenhum vídeo three.js foi gerado neste kit | aberto |
