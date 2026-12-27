# Lo que nos ata · Pruebas locales

## Repetir las pruebas

El sitio es estático. Las pruebas utilizan Node.js, Playwright Core y Chrome. Para las pruebas en WebKit se requiere también el navegador de Playwright.

```sh
npm ci
npm test
npm run rutas
npm run demo -- ../Lo-que-nos-ata-V15.html
node scripts/demo.cjs ../Galeria-V15.html --galeria
npm run test:galeria -- ../Galeria-V15.html ../Lo-que-nos-ata-V15.html
npm run test:browser -- ../Lo-que-nos-ata-V15.html
npm run test:transiciones -- ../Lo-que-nos-ata-V15.html
npm run test:audio -- ../Lo-que-nos-ata-V15.html docs/index.html
npm run test:live -- ../Lo-que-nos-ata-V15.html
npx playwright-core install webkit
npm run test:regresos
npm run test:entrada
npm run test:carga
npm run test:pintado
MOBILE=1 ENGINE=chromium npm run test:regresos
ENGINE=webkit npm run test:audio -- ../Lo-que-nos-ata-V15.html docs/index.html
ENGINE=webkit npm run test:transiciones -- ../Lo-que-nos-ata-V15.html
ENGINE=webkit npm run test:live -- ../Lo-que-nos-ata-V15.html
ENGINE=webkit npm run test:fps -- ../Lo-que-nos-ata-V15.html
```

## Música

La prueba de audio abre la página en silencio, comprueba que *Comenzar* mantiene el silencio, activa el sonido en la portada y confirma que la música continúa al pasar al pueblo. Adelanta la pista a 1,6 segundos del final, espera a que vuelva al inicio por sí sola y comprueba el control de silencio y la reanudación. En la mezcla Web Audio se comprueba también la señal de salida de la canción antes y después del salto. Para comprobar una web servida por HTTP, pasa su URL como argumento a `npm run test:audio --`. Se necesita un servidor que gestione solicitudes de rangos de bytes para adelantar la reproducción de forma fiable en Chrome.

## Portada y decisiones en móvil

`npm run test:entrada` prueba la portada y la primera elección en WebKit y Chrome con interacción táctil, doble densidad de píxeles y movimiento activo a 320 × 568, 390 × 844 y 430 × 932. Revisa cada cuadro durante la apertura para detectar si reaparecen las frases anteriores o se interrumpe la entrada de la pregunta. Comprueba la posición de las fotos, el recorte y las respuestas al alternar rápidamente entre los dos lados, confirmar y volver a elegir. Admite un archivo o una URL después de `--`.

## Imágenes y fluidez

`npm run test:carga` intercepta las peticiones en Chrome con caché HTTP desactivada. Sirve los archivos locales con demoras de hasta dos segundos y acelera el avance por las 19 escenas de cada ruta. Revisa que la foto anterior se conserve durante la espera y comprueba las imágenes de fondo al entrar y al terminar cada transición. El lector muestra un aviso tras 400 ms y deja avanzar después de seis segundos aunque un recurso no responda.

`npm run test:pintado` recoge imágenes del compositor de Chrome en una ventana de 360 × 650 con densidad 3. Alterna las dos decisiones y vuelve hasta la portada. Busca líneas de alto contraste que recorran más del 32 % del ancho o el 21 % de la altura, salvo los bordes horizontales del papel central. Es una prueba visual aproximada. Las líneas deliberadas del diseño también pueden aparecer en el recuento y un fallo breve puede quedar entre capturas.

## Transiciones y regresos

La prueba de regresos ejecuta 34 transiciones en Chrome de escritorio a 1440 × 900 y otras 34 en WebKit con pantalla táctil emulada a 390 × 844. Comprueba el regreso desde las dos decisiones, cambios de ruta, la cancelación de un gesto, la pausa durante una consulta del homenaje y el pliegue del zorro. Solo adelanta el intervalo de lectura entre frases. Verifica que los rótulos y la nota no se adelanten al cambio de escena y que cada visita empiece sin selecciones previas.

Para probar únicamente un motor usa `ENGINE=webkit npm run test:regresos` o `ENGINE=chromium npm run test:regresos`. Con `MOBILE=1 ENGINE=chromium` se repite en Chrome táctil a 360 × 650 y densidad 3. El comando acepta también una URL o la ruta de la copia autónoma después de `--`.

La salida indica los intervalos entre llamadas de `requestAnimationFrame` en milisegundos. `p95` es el percentil 95 y `over50` cuenta intervalos mayores a 50 ms. Estos valores dependen del equipo y de su carga. Para comparar revisiones, ejecuta la prueba de forma aislada en la misma máquina.

## Cobertura y límites

- `npm test` revisa la sintaxis, las dos decisiones, los cuatro desenlaces y las referencias a recursos.
- `npm run test:browser` comprueba gestos, ratón, teclado, movimiento reducido, almacenamiento deshabilitado y tamaños de pantalla.
- `npm run test:transiciones` comprueba que la foto de Junko caiga una vez por visita y que el cierre permanezca hasta que el lector elija regresar.
- `npm run test:live` espera la lectura completa en tiempo real. Comprueba que las frases se acumulen y que el hilo permanezca en pantalla.
- `npm run test:galeria` abre las 30 imágenes y comprueba los enlaces y la vuelta al relato.

La emulación móvil permite comprobar la navegación y el diseño. El rendimiento de una pantalla física y la reproducción de audio pueden variar según el dispositivo.
