# Lo que nos ata

[Entrar en la niebla](https://juanchaveztoriz.github.io/lo-que-nos-ata/) · [Abrir la galería](https://juanchaveztoriz.github.io/lo-que-nos-ata/galeria.html)

Dicen que un hilo rojo une a dos personas destinadas a encontrarse.

*Pocas veces nos preguntamos quién hizo el nudo.*

Hinako se pregunta *¿Y si lo que mi familia llama destino no es lo que yo quiero?*

Un homenaje interactivo a *Silent Hill f* en forma de álbum de fotografías. La primera elección acerca al lector a un recuerdo de Hinako. La segunda lo invita a ponerse en su lugar. Cada combinación abre una lámina distinta del álbum y cambia la pregunta de esa ruta y la nota dentro del zorro de papel. El cierre común deja una sola pregunta personal.

## Abrir

Abre [docs/index.html](docs/index.html) en el navegador. La carpeta contiene las imágenes, tipografías, música y efectos. También puedes generar un HTML que viaja solo con `npm run demo -- Lo-que-nos-ata-V13.html`. Los dos formatos funcionan sin conexión. El enlace al juego oficial en *Sobre el homenaje* requiere internet.

Para probar desde un servidor local, ejecuta `python3 -m http.server 8080 --bind 127.0.0.1 --directory docs` y abre [la portada](http://127.0.0.1:8080/). Para probar saltos de tiempo en Chrome conviene usar el HTML autónomo o un servidor con soporte de rangos HTTP. La carpeta `docs/` de `main` incluye `.nojekyll` y rutas relativas, lista para GitHub Pages.

## Cómo recorrerlo

- El sonido empieza apagado. Toca los audífonos si quieres activarlo. *Comenzar* respeta tu elección. Una vez en la portada, el icono superior controla la música.
- Las frases aparecen una debajo de otra. La escena continúa en movimiento y espera a que avances. Puedes deslizar, usar la rueda, tocar *Continuar* o usar las flechas del teclado. La pausa detiene la lectura y las animaciones.
- En el celular, toca una foto para explorar y vuelve a tocarla para decidir. Puedes cambiar de lado antes de confirmar. En escritorio usa el ratón o Tab y Enter. Las teclas 1 y 2 también permiten explorar y confirmar.
- Al encontrar el zorro basta con leer. Cuando avances, la hoja se pliega. La última pregunta permanece en pantalla. El contador muestra cuántos de los cuatro finales del homenaje descubriste. *Explorar otro final* te lleva a la primera elección. Para reiniciar desde la portada, pulsa *Volver al inicio*. La rueda, el deslizamiento hacia delante y las flechas de avance dejan la pregunta a la vista.
- El mapa se consulta por separado. Abre [Hilos del destino](docs/mapa.html) o añade `#mapa` al final de la dirección del HTML autónomo y recarga para ver tus fotos, regresar a una rama o borrar el progreso desde *Opciones*. El logotipo abre *Sobre el homenaje*. Allí puedes desplegar una nota sobre Kimie y Kanta que contiene revelaciones del juego.

## Lo que habita la niebla

Abre la galería con el icono de fotografía junto al sonido. Al cerrar el álbum vuelves al punto donde estabas. También puedes abrir [el álbum por separado](docs/galeria.html) o empaquetarlo con `node scripts/demo.cjs ../Galeria-V13.html --galeria`. Hay 30 imágenes, incluida la muñeca con hilos en *Recuerdos*. Antes del primer desenlace, cuatro imágenes se consultan tras el aviso de *Despedida*. Al completar un recorrido aparecen las 30 juntas en el álbum integrado. La galería independiente conserva el aviso. Toca una foto para ampliarla. Cambia de imagen con las flechas o deslizando en horizontal. Las ilustraciones y el recorrido funcionan sin conexión. Los enlaces a las nueve capturas de Steam y a los diseños de las criaturas necesitan internet.

En *Hilos del destino* se puede volver a ver la aparición de cada final descubierto. Retroceder desde una aparición permite cambiar la segunda respuesta. Los enlaces entre las decisiones y los monstruos son una interpretación del homenaje. Los cuatro itinerarios atraviesan el santuario, el recuerdo de Junko, el ritual de la máscara, la despedida y la pesadilla. Cambia el sentido de lo que ves según lo que elegiste. Las cuatro lecturas finales son del homenaje.

## Datos locales

Solo se guardan los identificadores de los finales alcanzados en `del-otro-lado.hilos.v4`. Cada identificador corresponde a una combinación de respuestas. El mapa puede variar si cambias de navegador, de origen o de archivo. Si el almacenamiento está bloqueado, funciona durante la sesión.

Las notas son textos originales del proyecto. La página carece de formularios, cuentas y analítica.

## Para editar

| Archivo | Contenido |
| --- | --- |
| [relato.js](docs/relato.js) | Preguntas, opciones, desenlaces y tiempos de lectura |
| [escenas.js](docs/escenas.js) y [story.css](docs/story.css) | Fotografías, recortes, máscaras, composición y movimiento |
| [app.js](docs/app.js) | Reloj, continuidad, gestos y control del papel |
| [hilo.js](docs/hilo.js) y [origami.js](docs/origami.js) | Hilo, atmósfera y pliegues del zorro |
| [ambiente.js](docs/ambiente.js) y [mapa.js](docs/mapa.js) | Mezcla de audio y álbum de finales |

El sitio se abre sin instalar paquetes. Node.js permite ejecutar `npm test`, `npm run rutas` y `npm run demo`. Las pruebas de navegador utilizan Playwright Core.

- [Mapa completo de decisiones y preguntas finales](RUTAS.md)
- [Pruebas y límites de la verificación](PRUEBAS.md)

## Créditos

Este homenaje independiente parte de [Silent Hill f](https://www.konami.com/games/silenthill/f/eu/es/) de KONAMI. Las decisiones, las notas y los desenlaces de este recorrido son interpretaciones del proyecto. Las ilustraciones se recrearon con ayuda de IA. Los retratos familiares y la figura de blanco toman como referencia una escena compartida por Gaming Zero.

La música es *The Wet Garden, Corridors of Darkness*, de la banda sonora de *Silent Hill f*. La pista se reproduce en bucle al activar el sonido. El efecto de risas se generó con Sound. Las fuentes incluyen sus licencias en [cormorant.txt](docs/cormorant.txt) y [sans.txt](docs/sans.txt). Los materiales de terceros conservan sus respectivos derechos.
