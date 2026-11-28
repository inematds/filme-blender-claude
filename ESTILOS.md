# Atlas de estilos 3D (feitos só com código)

Cada estilo é uma **receita**: forma, material, luz, câmera e movimento. Com ela o Claude monta a cena em
**three.js** (roda no navegador, rápido, ótimo para explicativo) ou no **Blender** (mais lento, mais realista).
Nenhum estilo baixa modelo, imagem ou textura: tudo nasce de formas simples e materiais procedurais.

**Clipe de cada estilo:** os 14 estilos com imagem têm um clipe de 6 s feito só com código three.js em `clipes/estilos/`
(o clipe toca no guia). Abra `clipes/clipe.html?e=01-lowpoly` num servidor local para ver ao vivo, ou gere o MP4 com
`node clipes/render.mjs 01-lowpoly saida.mp4`. Para um estilo novo, peça ao Claude um arquivo no mesmo formato.

## Prompt-base (use com qualquer estilo da lista)

```text
Faça um vídeo explicativo 3D de [DURAÇÃO, ex.: 30 segundos] sobre [SEU ASSUNTO], no estilo [NOME DO ESTILO]:
[COLE A RECEITA DO ESTILO].
Monte em [three.js numa página HTML | Blender], só com código: sem baixar modelos, imagens ou texturas.
Trabalhe assim e espere meu OK em cada passo:
1. Um quadro parado do visual, com o assunto.
2. A lista de tomadas: uma ideia por tomada, com o texto curto que aparece na tela.
3. A animação, com prévia pequena.
4. [Narração com a minha voz | só música e efeitos].
5. Exporte em 1920 x 1080 (ou 1080 x 1920 para vertical).
Pergunte antes de instalar, baixar ou gastar qualquer coisa.
```

**Modos:** *narrado* (você manda o texto e ele sincroniza cada tomada com a frase) ou *storyboard* (ele mostra os
quadros parados de todas as tomadas antes de animar). Para começar, peça o storyboard: é barato e mostra o erro cedo.

---

## Família 1 — Assunto plano que vira objeto
Pega uma ideia abstrata e transforma em coisa que dá para tocar.

### Pop-up de papel  ·  `guia/assets/estilo-02-popup.jpg`
- **Forma:** livro aberto; cada elemento é um cartão recortado, em pé, em camadas; vinco no meio.
- **Material:** papel fosco impresso em 3–4 cores chapadas, borda branca do corte, leve curvatura.
- **Luz:** abajur quente de um lado, sombra entre as camadas (é ela que dá a profundidade).
- **Câmera:** de cima a 45°, empurra devagar para dentro do livro.
- **Movimento:** as páginas viram e as peças se levantam com mola (passam um pouco e voltam).
- **Bom para:** história, receita, passo a passo.

### Néon na parede  ·  `estilo-07-neon.jpg`
- **Forma:** tubos de vidro curvados formando ícones e frases curtas, presos na parede por suportes.
- **Material:** núcleo quase branco + brilho colorido em volta; parede de tijolo escuro; chão molhado.
- **Luz:** os próprios tubos; quase nenhuma luz de fora.
- **Câmera:** frontal, pequenos travellings laterais para o reflexo andar.
- **Movimento:** o néon acende por partes, com piscada curta, como ligado na tomada.
- **Bom para:** abertura, frase de impacto, conceito em uma palavra.

## Família 2 — Máquinas que explicam
O processo vira mecanismo: o que entra, o que gira, o que sai.

### Pista de bolinhas  ·  `estilo-09-marble.jpg`
- **Forma:** trilhos de madeira, pinos e portinholas; cada bolinha é um dado/pedido que percorre o caminho.
- **Material:** nogueira e bordo envernizados, latão, vidro com espiral colorida.
- **Luz:** de comercial de produto: recorte forte atrás, fundo escuro desfocado.
- **Câmera:** acompanha a bolinha, lente longa, foco que corre junto.
- **Movimento:** física real (o Blender simula; no three.js use um motor de física leve).
- **Bom para:** fluxo, funil, "como funciona por dentro".

### Linha de produção  ·  (sem imagem nesta versão)
- **Forma:** esteira, braços e carimbos; o produto muda de estado a cada estação.
- **Material:** carcaças azul-cobalto com etiquetas brancas, peças laranja que se movem, esteira de borracha escura.
- **Bom para:** etapas de um serviço, automação.

## Família 3 — Mundos de material
O material é o estilo: o olho reconhece a massinha, o vidro, a madeira.

### Massinha (stop-motion)  ·  `estilo-03-massinha.jpg`
- **Forma:** tudo gordinho, um pouco torto, sem aresta viva.
- **Material:** plasticina: rugosidade média, um pouco de subsuperfície, **marcas de dedo e de ferramenta**
  (ruído fino no relevo).
- **Luz:** de mesa pequena: uma chave suave e um rebatedor.
- **Câmera:** fixa ou travelling curto, como num set de stop-motion.
- **Movimento:** **12 quadros por segundo** (cada pose dura 2 quadros) e um tremor mínimo de uma pose para a outra.
- **Bom para:** dinheiro, crescimento, assunto que assusta (a massinha deixa leve).

### Vidro e luz  ·  `estilo-12-vidro.jpg`
- **Forma:** frascos, garrafas e tubos finos com líquidos.
- **Material:** vidro com refração; líquido com superfície e menisco; tampo de pedra escura.
- **Luz:** fundo que brilha (atrás do vidro), cáusticas no tampo.
- **Bom para:** proporção, mistura, receita ("quanto de cada").

### Voxel  ·  `estilo-14-voxel.jpg`
- **Forma:** tudo feito de cubinhos, com leve chanfro; cada cubo num tom um pouco diferente do vizinho.
- **Bom para:** construção aos poucos, jogo, crescimento.

## Família 4 — Produtos e telas
O objeto é o herói: aparelho, embalagem, interface.

### Vista explodida  ·  `estilo-08-explodida.jpg`
- **Forma:** o produto se abre ao longo do próprio eixo; cada peça para no ar.
- **Material:** o real do produto; fundo claro sem emenda.
- **Extra:** cada peça ganha um círculo numerado e uma linha fina até o nome.
- **Bom para:** "o que tem dentro", recursos de um produto.

### Tela no objeto (a do Filme 1)  ·  `filme-01-garra.jpg`
- **Forma:** um aparelho com tela (máquina, celular, monitor) dentro de um lugar com personalidade.
- **Truque:** a tela mostra a interface de verdade, como textura emissiva; o resto do mundo é 3D.

## Família 5 — Diagramas com profundidade
O desenho técnico ganha volume.

### Planta azul (blueprint)  ·  `estilo-05-blueprint.jpg`
- **Forma:** linhas brancas finas e grossas, tracejado para o que está escondido, grade e carimbo de título.
- **Material:** papel azul de planta com grão e vincos.
- **Movimento:** as linhas se desenham (traço que cresce), depois sobem do papel e viram volume.
- **Bom para:** postura, medidas, projeto, "do jeito certo".

### Maquete branca  ·  `estilo-13-maquete.jpg`
- **Forma:** tudo em papel cartão e espuma brancos, foscos.
- **Cor:** **uma só**, reservada para o que você está explicando (o sol laranja, o fio azul).
- **Bom para:** energia, arquitetura, o caminho de alguma coisa.

## Família 6 — Espaços e viagens
O assunto é um lugar para passear.

### Diorama minúsculo  ·  `estilo-04-diorama.jpg`
- **Forma:** um mundo inteiro sobre um bloco flutuante; casas arredondadas, van de brinquedo, árvores de pirulito.
- **Material:** tinta fosca, poucas cores.
- **Câmera:** de cima, com foco raso (tilt-shift), seguindo um veículo pela estrada.
- **Bom para:** jornada do cliente, entrega, etapas num mapa.

### Palco de papel  ·  `estilo-06-palco.jpg`
- **Forma:** teatro de brinquedo: cortina de veludo, palco de madeira, cenário de recortes em camadas.
- **Luz:** um holofote; o resto escuro.
- **Extra:** um cavalete na frente segura a legenda.
- **Bom para:** história de época, biografia, "era uma vez".

### Cidade de circuito  ·  `estilo-11-circuito.jpg`
- **Forma:** placa de circuito vista como cidade: chips = prédios, capacitores = torres, trilhas = ruas.
- **Movimento:** pulsos de luz correndo pelas trilhas; câmera de drone, baixa.
- **Bom para:** como a informação viaja, processador, rede.

## Família 7 — Filtros sobre o 3D
Não é a cena, é o acabamento: qualquer cena passa por eles.

### Low-poly  ·  `estilo-01-lowpoly.jpg`
- **Forma:** facetas planas; **cada triângulo um tom**, vizinhos levemente diferentes.
- **Paleta:** curta (areia, coral, verde-água). Sombreamento plano (sem suavizar normais).
- **Bom para:** natureza, ciclos, geografia.

### Pintura a óleo  ·  `estilo-10-pintura.jpg`
- **Como:** a cena 3D comum passa por um filtro de pinceladas grossas e direcionais; as cristas de tinta pegam a luz rasante.
- **Bom para:** história, paisagem, tom poético.

---

### Os 3 filmes no Blender
Os três prompts de filme (`prompts/01-garra.md`, `02-equipe.md`, `03-salto.md`) são a oitava família: filme
completo, mais demorado, com cara de comercial.
