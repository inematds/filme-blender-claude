# Como criar personagens nesses estilos

Um personagem 3D que prende o olho tem sempre as mesmas 6 decisões. Diga as 6 no prompt e o Claude acerta
na primeira; deixe em aberto e ele inventa um boneco genérico.

| decisão | pergunta | exemplo (robozinho do Filme 2) |
|---|---|---|
| 1. Forma | de que objeto ele nasce? | corpo de máquina de escrever |
| 2. Proporção | cabeça grande ou pequena? | cabeça = 60% do corpo (fofo) |
| 3. Olhos | como ele olha? | dois ovais de luz numa tela escura |
| 4. Material | do que é feito? | vinil creme, rugosidade média |
| 5. Cor | qual a cor dele, e só dele? | uma cor forte por personagem |
| 6. Jeito de mexer | como ele anda e reage? | rodinhas, antena que balança, pisca |

**Regra de ouro:** forma = função. Se o personagem escreve, ele é uma máquina de escrever; se filma, tem uma câmera
na cabeça. Ninguém precisa de legenda para entender quem faz o quê.

---

## 1. Robozinho de brinquedo (vinil e massinha)  ·  `guia/assets/personagem-01-robos.png`
- **Forma:** caixa de cantos bem arredondados (bisel grande), base com rodinhas ou perninhas curtas.
- **Olhos:** tela escura no rosto + dois ovais emissivos (ciano ou branco). Piscar = achatar o oval por 2 quadros.
- **Material:** vinil fosco (rugosidade 0,35–0,45) com um pouco de subsuperfície; borracha preta nas rodas.
- **Cor:** creme no corpo + **uma** cor forte por robô (amarelo, coral, azul).
- **Detalhe que vende:** antena com bolinha que balança atrasada (segue o corpo com atraso).
- **Câmera:** na altura dele, lente 50–70 mm, foco raso. Visto de cima ele vira brinquedo; na altura, vira personagem.
- **Prova:** `exemplos/robo_prova.py` faz um desses no Blender, só com código (ver `prova/`).

## 2. Bichinho de massinha  ·  `personagem-02-massinha.png`
- **Forma:** gota ou feijão, sem pescoço; patas curtas como bolinhas.
- **Olhos:** botões pretos brilhantes com um ponto de luz.
- **Material:** plasticina com marcas de dedo (ruído fino no relevo) e uma pequena emenda visível.
- **Jeito de mexer:** 12 qps, cada pose 2 quadros; o corpo achata quando pousa (amassa e estica).

## 3. Personagem low-poly  ·  `personagem-03-lowpoly.png`
- **Forma:** poucas faces grandes; silhueta clara (orelhas e cauda exageradas).
- **Material:** sombreamento plano, cada face um tom; nada de textura.
- **Cor:** paleta curta do cenário + um acessório de cor forte (cachecol coral).
- **Jeito de mexer:** poses firmes e pausas; low-poly fica melhor com movimento mais "de boneco".

## 4. Personagem de papel recortado  ·  `personagem-04-papel.png`
- **Forma:** peças planas em camadas, com articulações de colchete (ombro, cotovelo, joelho).
- **Material:** papel colorido fosco, borda branca do corte, **sombra entre as camadas**.
- **Jeito de mexer:** gira nas articulações, sem deformar; troca de pose em saltos curtos.

## 5. Mascote de filme de animação  ·  `personagem-05-mascote.png`
- **Forma:** objeto do dia a dia (lâmpada, xícara, livro) com olhos grandes e braços finos.
- **Material:** plástico macio com brilho suave; olhos com reflexo.
- **Luz:** de estúdio: chave suave, preenchimento e uma luz de recorte atrás que desenha a silhueta.
- **Jeito de mexer:** antecipação (agacha antes de pular) e exagero; é o estilo que mais pede animação caprichada.

---

## Prompt de personagem (cole e preencha)

```text
Crie um personagem 3D no Blender (ou three.js), só com código, sem baixar modelos:
- Ele nasce de: [OBJETO/FUNÇÃO]
- Proporção: [ex.: cabeça grande, corpo curto]
- Olhos: [ex.: dois ovais de luz numa tela escura]
- Material: [ex.: vinil fosco creme]
- Cor só dele: [COR]
- Jeito de mexer: [ex.: rodinhas, antena que balança atrasada, pisca de vez em quando]
Primeiro me mostre uma folha com ele de frente, de lado e numa pose de ação. Espere meu OK antes de animar.
```

**Elenco:** para uma equipe, peça primeiro **3** personagens num quadro de teste. Se três ficam bons juntos,
o resto segue a mesma regra. Nunca dois com a mesma cor nem a mesma silhueta.
