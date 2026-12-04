# Pichincha 3D · CENIZA

Escenario 3D de Pichincha, Rosario, con recorrido en tercera persona y ambientación posterior a una guerra nuclear.

## Ejecutar en local

```sh
python3 -m http.server 4237
```

Abrir http://localhost:4237/. Las bibliotecas Three.js se cargan desde CDN y requieren conexión a Internet.

WASD o flechas para caminar, Shift para correr, arrastrar para girar. Los botones de vistas permiten revisar el campamento, sus edificios, calles y árboles. El selector «Hoy» muestra el barrio antes del abandono.

## Contenido

- `index.html`: escena, controles y personaje.
- `camp-scene.js`: campamento.
- `camp-buildings.js`: edificios frente al refugio.
- `camp-streets.js`: calles y veredas, desgaste y corredores transitables.
- `camp-vegetation.js`: árboles y vegetación local.
- `sidewalk-trees.js`: árboles de vereda con troncos continuos y ramas curvas; cuatro variantes compartidas y follaje seco sin animación.
- `shop-planters.js`: canteros deteriorados y plantas con follaje irregular, respetando entradas y paso peatonal.
- `shop-furniture.js`: toldos rotos y mobiliario abandonado junto a los locales, con una franja peatonal libre.
- `hero-motion.js`: zancada, apoyos y transiciones del personaje a partir de la distancia recorrida.
- `fuentes/`: originales de texturas y gráficos.
- `tools/`: herramientas para reconstruir atlas y una prueba básica sin navegador.

Consultar `LEEME_PARA_IA.md` para el contexto original del escenario.

## Publicación

Sitio estático, sin compilación ni dependencias de servidor. `vercel.json` sirve la raíz del proyecto.

## Comprobar la animación

```sh
node tools/test-hero-motion.cjs
```

Comprueba el alcance de las piernas, el apoyo, la cadencia independiente de la frecuencia de pantalla y el reposo al quedar bloqueado.
