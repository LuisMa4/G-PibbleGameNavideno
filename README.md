# El Pibble Juego Navideño

Regalo web de navidad: deslizarse sobre un regalo para abrirlo, una intro y "El Pibble Juego Navideño", con perfil y niveles que se desbloquean uno por uno.

- **Nivel 1**: La pibble palabra navideña (Wordle de 5 palabras navideñas, con vidas y un pibble al que hay que sobarle la pancita al final).
- **Nivel 2**: El emoliente de Pompompurin (ayudar a Flan a servir emolientes a 5 pibbles armándolos en orden).
- **Nivel 3**: Plunke reparte regalos (próximamente).

## Usar

Abrir `index.html` en el navegador (no necesita instalar nada).

- `index.html?prueba`: muestra los botones *Saltar intro* y *Saltar nivel*.
- `index.html?reset`: empieza de cero (borra el perfil y el progreso guardados).

## Probar

```
node tools/test_game.mjs index.html
```

El contexto completo del proyecto, las decisiones tomadas y cómo extenderlo están en [CLAUDE.md](CLAUDE.md).
