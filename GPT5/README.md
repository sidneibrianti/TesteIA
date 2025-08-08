# Pac‑Man Retro (HTML/CSS/JS puros)

Abra `index.html` no navegador (Chrome/Firefox modernos). Não há dependências externas.

## Controles

- A → esquerda
- S → direita
- P → cima
- L → baixo
- Espaço → pausar/retomar
- Enter → novo jogo

Suporta maiúsculas/minúsculas.

## Como jogar

Coma todos os pontinhos para vencer. Evite os fantasmas; pegue os power‑pellets para deixá‑los vulneráveis por alguns segundos.

## Técnicos

- Canvas 2D com `requestAnimationFrame`.
- Física/AI separadas de renderização.
- Colisões tile‑based com checagem contra paredes e raio do personagem.
- Responsivo via CSS (canvas escala mantendo proporção).

## Extras

- Animação de boca do Pac‑Man.
- Power‑pellets (fantasmas vulneráveis).

## Compatibilidade

- Testado em navegadores modernos (Chrome/Firefox). Nenhuma lib externa.
