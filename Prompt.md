# Objetivo

Gerar um jogo estilo *Pac-Man* retro que rode **apenas** no navegador usando **HTML, CSS e JavaScript puro** (sem bibliotecas externas). Deve ser jogável em desktop com teclado.

## Requisitos obrigatórios

1. **Arquivos / Entrega**

   * Fornecer um **único arquivo HTML** (`index.html`) que inclua CSS e JS inline ou, alternativamente, 3 arquivos (`index.html`, `styles.css`, `script.js`). Deve rodar abrindo `index.html` no navegador.
   * Código limpo, comentado e organizado.

2. **Controles de teclado** (obrigatórios)

   * `A` → mover para **esquerda**
   * `S` → mover para **direita**
   * `P` → mover para **cima**
   * `L` → mover para **baixo**
   * `Space` → **pausa / despausa**
   * `Enter` → **novo jogo** (reinicia pontuação, vidas e labirinto)
   * O jogo deve suportar maiúsculas e minúsculas (ou seja, tecla `a` e `A` funcionam).

3. **Jogabilidade básica**

   * Labirinto de blocos (mapa com paredes) e pontinhos (“pellets”) distribuídos; quando Pac-Man come um pellet, ganha pontos.
   * Pelo menos **3 fantasmas** com movimentação básica (AI simples — perseguir aleatoriamente ou seguir o jogador com lógica simples).
   * Colisão entre Pac-Man e fantasma causa perda de vida (mostrar contador de vidas — ex.: 3 vidas). Se vidas = 0 → tela de **game over** com opção de novo jogo via `Enter`.
   * Quando todos os pellets são comidos → tela de **vitória** (e opção de novo jogo).
   * Mostrar **pontuação** e **vidas** na UI.

4. **Controles de jogo**

   * Movimentação fluida em 4 direções (sem diagonais), com tile-based ou movimento livre, mas respeitando paredes.
   * `Space` pausa a atualização do jogo (movimento, fantasmas, animações). Mostrar indicador “PAUSE”.
   * `Enter` reinicia imediatamente (reset mapa, pellets, pontuação e vidas).

5. **Visual / Estilo**

   * Estética **retro** (pixel art feel) — usar CSS simples (gradientes leves, bordas, fontes monoespaçadas).
   * Elementos visíveis: Pac-Man (círculo amarelo com "boca"), fantasmas (formas simples coloridas), blocos do labirinto (retângulos), pellets (pequenos círculos).
   * Deve ser responsivo: centralizar o canvas/área do jogo e escalar proporcionalmente ao tamanho da janela, mantendo controle pelo teclado (não precisa de toque).

6. **Técnica**

   * Usar `<canvas>` ou elementos DOM (um dos dois é aceito), desde que seja performático.
   * Colisões precisas entre Pac-Man / paredes / pellets / fantasmas.
   * Logica de atualização usando `requestAnimationFrame`.
   * Separar lógica de renderização e física/movimento.
   * Comentários no código explicando cada parte crítica.

7. **Extras (desejáveis, não obrigatórios)**

   * Animação de boca do Pac-Man (abrir/fechar).
   * Som simples (efeitos curtos) usando Web Audio API (opcional).
   * Níveis com velocidade crescente.
   * Power-pellets que deixam fantasmas vulneráveis por alguns segundos (fantasmas ficam “azuis” e podem ser comidos).

8. **Testes e compatibilidade**

   * Deve funcionar nas versões modernas de Chrome e Firefox.
   * Não usar `import` de módulos externos; tudo local.

9. **Instruções visíveis**

   * Ao iniciar, mostrar um painel com controles (listar `A`, `S`, `P`, `L`, `Space`, `Enter`) e como jogar.

---

## Exemplo curto de saída esperada

> Um projeto entregue como `index.html` que, ao abrir no navegador, mostra: tela de início com instruções; pressionando Enter começa o jogo; `A S P L` controlam Pac-Man; `Space` pausa; quando perde todas as vidas aparece tela de game over e `Enter` reinicia; pontuação e vidas são exibidas.


