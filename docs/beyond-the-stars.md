# Beyond the Stars

Desde `game.html`, entra al Pueblito y elige **Cohete espacial**. En teléfono está en **Menú**. La estación también se alcanza en el muelle o desde el tranvía de Nueva Orleans.

**Iniciar aventura espacial** te lleva a la estación sin borrar descubrimientos. **Continuar exploración** abre el último lugar seguro con la pareja en suelo firme. En la estación, toca el cohete o elige **Despegar**. Ya a bordo, **Sistema solar** abre la navegación. Puedes visitar cualquier mundo desde el principio. Para regresar a casa usa **Cohete → Sistema solar → Tierra → Regresar a la Tierra → Nuestra casita**.

## Controles

| Acción | Teclado | Pantalla |
| --- | --- | --- |
| Caminar o desplazarse en vuelo | Flechas o WASD | Tocar suelo o cielo |
| Interactuar | E | Tocar un objeto o elegir **Explorar** |
| Saltar | J | **Saltar** |
| Volar juntos o aterrizar | F | **Volar** o **Aterrizar** |
| Altura | Mantener R o C | **Subir** o **Bajar** |
| Unir estrellas | E | Tocar el brillo dorado o usar el botón |
| Cerrar un panel o saltar una secuencia repetida | Esc | **Regresar** u **Omitir** |

La sombra indica dónde aterrizarán. Si están sobre una roca o la isla alta, busquen suelo despejado. La altura es independiente de las coordenadas de marcha. La puerta de la cabina devuelve a la órbita actual. En **Explorar** puedes cambiar las luces, descansar o mirar por la ventana.

## Descubrimientos

| Destino | Lugar y recompensa |
| --- | --- |
| Mercurio | Escucha los cristales. Equipa las botas en Tesoros y prueba el salto. |
| Venus | Abre el jardín. La flor brilla en la repisa de casa. |
| La Luna | Deja huellas, planta la bandera y encuentra la lámpara lunar. |
| Marte | Lee las runas y sigue los destellos a la cueva del este. Acércate a Cosmi en el templo. La escena se puede omitir incluso la primera vez. |
| Júpiter | Mira la tormenta y recoge el lanzador de burbujas. Desde Tesoros puedes iluminar el cristal de cada isla. |
| Saturno | Contempla los anillos y lleva una miniatura a casa. |
| Urano | Sigue la corriente y desbloquea cinco colores de estela. |
| Neptuno | Llama a las medusas. Activa la linterna en Tesoros o en **Más en casa**. |
| Plutón | Disfruta del mirador y encuentra el corazón de hielo. |

Después del regalo de Cosmi, activa **Volar** y toca la isla suspendida de cada mundo. Cada estrella da acceso a una constelación. Los nueve tesoros principales y los nueve aterrizajes desbloquean **Nuestro pequeño universo** al volver a bordo. Puedes repetir la celebración en **Explorar**.

## Guardado y pruebas

La expansión usa el campo opcional `space` de `oowwww-game-v1`. Conserva el lugar, la órbita y los descubrimientos en el navegador y origen actuales. Los trajes y la gravedad son locales a la escena. Las postales se guardan con identificadores únicos en el álbum Canon, cuyo límite compartido es de 60 fotos. Si se llena, libera espacio y vuelve a visitar el lugar o reproduce la secuencia.

Los fondos de cada destino se decodifican bajo demanda. El controlador mantiene un solo ciclo de animación, libera el audio al salir y descarta imágenes de destinos anteriores. El archivo `game/space/worlds.js` define los puntos de interés y las zonas que bloquean el paso.

```sh
npm ci
npm run dev
# http://localhost:5173/game.html
npm test
npm run art:check
npm run build
npm run test:e2e -- tests/e2e/space.spec.js
```

## Capturas de la partida

![Estación terrestre](beyond-estacion.jpg)

![El encuentro con Cosmi](beyond-cosmi.jpg)

![Vuelo compartido junto a los anillos de Saturno](beyond-saturno.jpg)
