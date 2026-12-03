# Pichincha 3D · post-guerra (escenario del RPG "CENIZA")

Documento de traspaso para otra IA o persona que siga el proyecto. Todo lo necesario para correrlo y modificarlo está en esta carpeta.

## Qué es

Escenario 3D en el navegador (un solo `index.html` con Three.js) de **6 manzanas del barrio Pichincha, Rosario (Argentina)**: entre **Pueyrredón y Bv. Oroño**, y de **Salta a Brown**. La geometría de calles sale de Google Maps y las fachadas, de Street View. El objetivo es que sea **reconocible, no perfecto**.

- **Época por defecto: post-guerra nuclear** (edificios cortados, escombros, autos abandonados, fuego, ceniza, campamento). Botón **"Hoy"** para ver el barrio intacto. Modos día / atardecer / noche.
- **Personaje jugable en tercera persona:** "El Repartidor" de CENIZA, un modelo estático generado con TRELLIS y riggeado a mano en el código. Arranca en el campamento del cantero de Oroño.
- **Sin autos en circulación ni gente** (pedido explícito del autor).
- Los assets 2D del autor (fachadas, frentes y autos de CENIZA) están aplicados como texturas.

## Cómo correrlo

Necesita un servidor HTTP, porque usa `fetch` y carga texturas; abrirlo con doble clic (`file://`) no anda.

```bash
cd pichincha3d
python3 -m http.server 8000
# abrir http://localhost:8000/
```

Las librerías se cargan por CDN: Three.js **r128** (cdnjs), más OrbitControls y BufferGeometryUtils de jsdelivr (`three@0.128.0`). Si se cambia de versión de Three, hay que revisar `onBeforeCompile` del shader de fachadas y `skinning:true`.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Todo el código (unas 1170 líneas, JS en un solo `<script>`). |
| `walls.jpg` | Atlas 4x2 de materiales de muro: cal, terracota, salvia, rosa, piedra, hormigón, ladrillo, cerámica. |
| `frentes.webp` | Atlas 4x4 de frentes italianizantes de CENIZA. Se aplica sobre casas bajas. |
| `autos.webp` | Atlas 2x2 (uno por auto): lateral rectificado, parabrisas, frente, cola, llanta. |
| `paint_{hatch,sedan,van,compact}.jpg` | Textura de chapa repetible de cada auto (techo y capó). |
| `ceniza_geo.json`, `ceniza_tex.jpg` | Malla del Repartidor (`{p, uv, i}`) y su textura. |
| `fuentes/` | Originales del autor: fachadas, `frentes.webp` con `frentes.json`, PNG de los autos. |
| `tools/construir_atlas.py` | Regenera `walls.jpg`, `frentes.webp`, `autos.webp` y `paint_*.jpg` desde `fuentes/`. |
| `tools/autos_rectificar.py` | Puntos y funciones para enderecer el lateral, el parabrisas y el frente de cada dibujo de auto. |
| `tools/stub_node.js` | Prueba rápida de sintaxis y ejecución sin navegador: `node tools/stub_node.js index.html` debe imprimir `ran ok`. |

> Restricción del hosting original (artifact de Claude): solo se pueden cargar archivos propios del sitio y de tipos servidos (`.jpg`, `.png`, `.webp`, `.json`, `.js`, `.css`). **`.glb` no se sirve**: por eso el personaje está convertido a JSON + JPG. Fuera de ese hosting se puede usar `GLTFLoader` sin problema.

## Arquitectura de `index.html` (orden de las secciones)

Cada sección arranca con un comentario `// ...`; buscalas por esos títulos.

1. **Coordenadas y calles.**
   - `toUV(lat, lon)` pasa a metros: `E=(lon+60.65829)*93430`, `N=(lat+32.93555)*110900`, `u=E*.9747−N*.2235`, `v=E*.2235+N*.9747`.
   - En la escena, `x=u` y `z=−v`, y 1 unidad = 1 m. Origen: Callao y Salta. `u` crece hacia Oroño y `v` hacia el río (de Salta hacia Brown).
   - Arrays `NS` (calles norte-sur) y `EW` (calles este-oeste). Índices clave: `iL=5` Pueyrredón (u≈253), `iO=8` Oroño (u≈644, ancho 42 con cantero de 16 m), `jS=3` Salta (v=0). Jujuy v≈140, Brown v≈260.
   - La zona útil va de `ZU1=238` a `ZU2=672` y de `ZV1=−14` a `ZV2=274`.
2. **Escena, suelo y helpers.**
   - `lam(color)` crea un MeshLambert.
   - `inst(geo, mat, list, shadow)` arma un InstancedMesh. Cada item de `list` es `{x,y,z,rx,ry,rz,sx,sy,sz,c}`.
   - `instA(...)` hace lo mismo pero lo agrega al grupo `apocG`, que solo se ve en la época post-guerra.
   - `merge`, `vcol`, `R(a,b)` y `pick()` usan un `rnd()` con semilla: la escena es determinista.
3. **Shader de fachadas** (`facade()`, un MeshLambert con `onBeforeCompile`).
   - Atributos por instancia:
     - `aInfo` = (frenteX, frenteZ, altura de planta baja, tieneLocal).
     - `aH` = altura.
     - `aSpan` = (centro horizontal, ancho, tipo de persiana, **índice de material de muro + 1**).
     - `aFr` = **índice de celda de `frentes.webp` + 1** (0 si no tiene).
   - Dibuja por shader las ventanas centradas por edificio, las persianas, las vidrieras, el hollín, los agujeros de explosión (ruido `vn()`) y las ventanas con fuego.
   - Uniforms: `uLit` (luces de noche), `uApoc` (0 = hoy, 1 = post-guerra), `uTime`, `uFire`, `uWall`, `uWAvg`, `uFr`, `uFrL`.
   - Usa `textureGrad` en WebGL2 para que no aparezcan costuras al repetir la textura dentro del atlas.
   - `wallFor(color, type, pisos, seed)` elige el material de muro según el tono del color del edificio. `hseed(a,b)` es un hash determinista.
4. **Manzanas y lotes.** Datos de cada lote: `{type, fl, fh, h, w, d, pu, pv, fu, fv, cu, cv, c, shop, balc, biz, special, wall, frente}`.
   - Overrides a mano de Street View: `BIZ` (negocios reales), `CO` (esquinas), `SPEC` (edificios especiales: obra, toscana, ecléctico, parking, bmw, natalio, messi, vidrio, oro60, torre) y `FACE` (paletas de color por frente).
   - Las esquinas son prismas extruidos con ochava recta o redondeada.
   - El edificio antiguo de Oroño y Salta tiene ornamentos propios.
5. **Detalles de fachada y calle:** balcones, cornisas, árboles, faroles, cables, cordones, mobiliario, cantero de Oroño, parada de colectivo, nombres de calles.
6. **POST-GUERRA** (todo dentro de `apocG`):
   - `applyCut(on)` corta las alturas de los edificios y oculta las piezas que quedan arriba del corte.
   - Escombros, cráter en Oroño y Jujuy, asfalto agrietado.
   - **Autos CENIZA** (`CARS`, `carGeoF`, `placeCars`).
   - Barricadas, carteles, árboles secos, **campamento**, colectivo quemado, fuego, humo, ceniza y hongo nuclear.
   - `setEra('apoc'|'now')` y `setMode('day'|'dusk'|'night')` usan las tablas `APOC` y `MODES`.
7. **Autos CENIZA.** Cada auto es la **silueta lateral de su dibujo 2D, extruida**, con:
   - bordes biselados y el techo más angosto que la base;
   - pasarruedas recortados y ruedas cilíndricas;
   - textura del lateral rectificado en las tapas, chapa repetida en techo y capó, y quads con atlas para parabrisas, luneta, frente y cola.

   Cada tipo es un `InstancedMesh` con dos materiales: `[atlas, chapa]`. Los perfiles (`pts`) están en coordenadas normalizadas de la imagen lateral rectificada.
8. **Campamento** (punto de partida, cantero de Oroño entre v≈38 y v≈108):
   - Fogón con olla en (O, v=72), carpa militar, carpa canadiense, alero de lona, 3 ranchos de chapa.
   - Mesa, tendedero, bidones, la bici del Repartidor, barricadas de bolsas y un cartel.
   - Los rectángulos de `campBlocks` se suman a la grilla de colisión.
9. **Personaje** (`PERSONAJE JUGABLE`).
   - Malla cargada de `ceniza_geo.json`. Las articulaciones `J` están medidas sobre el modelo, que mira hacia +z; escala `S=1.75`.
   - Huesos: hips, spine, chest, neck, head, brazo/antebrazo/mano L y R, muslo/pierna/pie L y R.
   - Los pesos de piel se calculan en el código:
     - la mochila va al pecho;
     - la cadera es rígida;
     - el resto va al segmento óseo más cercano, con mezcla suave hacia un segundo hueso permitido.
   - `updateHero(dt)` hace la caminata y la carrera procedurales: fase, balanceo, rodillas, braceo, rebote.
   - Colisión: grilla de 0,5 m (`blocked`, `free`) y `groundAt` para la altura del piso.
   - Controles: WASD o flechas, Shift para correr, joystick táctil (`#joy`), Esc para salir del modo juego. Arranca en (Oroño − 0,6, v=66,5) mirando al fogón.

## Preferencias del autor (respetarlas)

- Escribe en español rioplatense. Quiere resultados visibles, no explicaciones largas.
- **"Reconocible, no perfecto"**, pero detesta lo plano: *"basta de cajas y rectángulos"*, *"basta de tubos"*. Pide más detalle a nivel de calle y más realismo.
- Nada de autos circulando ni gente.
- Usar sus diseños de CENIZA (carpetas `CENIZA-Edificios-2D` y `CENIZA-Autos-2D`) siempre que se pueda.
- El personaje es su modelo "El Repartidor": sin mate, con la mochila pegada a la espalda.

## Pendientes

1. **Campamento más realista.** Es el último pedido, que quedó interrumpido. Lo que hay que hacer:
   - reemplazar las cajas por formas orgánicas: lonas con caída y pliegues, ranchos con chapas superpuestas, bolsas de arena redondeadas, leña, ollas;
   - dar más vida: luz del fuego, humo, objetos personales.
2. **Animación de correr.** La ropa todavía se estira un poco. La mejor solución es riggear el modelo en **Mixamo** (gratis), bajar las animaciones de idle, caminar y correr, y reemplazar el rig procedural por un `AnimationMixer`.
3. **Modelos 3D generados por IA.** El autor quiere mejorar autos y objetos con generadores de imagen a 3D:
   - **Hugging Face**: el espacio `trellis-community/TRELLIS` tiene MCP y una herramienta `TRELLIS_generate_and_extract_glb` (pide una URL pública de la imagen). Alternativa: `WorldzTech/Hunyuan3D-2.1-Demo`.
   - **Meshy**: hay plugin y CLI.

   Hasta ahora lo frenó la configuración, no la técnica: la red estaba bloqueada y la ejecución de espacios desactivada en el conector de Hugging Face. Los GLB que se obtengan hay que simplificarlos y cargarlos: con `GLTFLoader` si el hosting sirve `.glb`, o convertidos a JSON + textura como el personaje.
4. Techos y azoteas: todavía son planos. Las celdas 14 y 15 de `fuentes/street-v2/frentes.webp` no están catalogadas en `frentes.json` y parecen techos: conviene revisarlas.

## Cómo probar cambios

- Sintaxis y ejecución básica: `node tools/stub_node.js index.html`.
- Visual: servirlo localmente y mirarlo. Para aislar una parte (un auto, el campamento), conviene copiar esa sección a una página mínima con Three r128, una luz y un plano.
