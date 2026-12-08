# Słówko

Una app para aprender vocabulario de polaco sin sentarse a estudiar. Durante el día te llegan notificaciones en momentos al azar con una palabra. La tocás, se abre una pregunta con cuatro opciones, contestás en unos segundos y listo.

*Słówko* quiere decir "palabrita".

## Cómo funciona

- **Notificaciones al azar.** El horario del día (por defecto de 9 a 21) se divide en tantos tramos como notificaciones quieras (por defecto 6) y en cada tramo se elige un momento al azar. Se dejan programados los próximos 3 días y se reprograman cada vez que contestás o cambiás un ajuste.
- **Repaso espaciado.** Cada palabra está en una caja del 0 al 6. Si acertás, sube una caja y vuelve más tarde: 4 horas, 1 día, 3 días, 1 semana, 16 días, 35 días. Si fallás, vuelve a la caja 0 y te la pregunta de nuevo en media hora. Si acertás pero tardaste más de 8 segundos, se queda en la misma caja.
- **Palabras nuevas con límite.** Por defecto entran hasta 5 palabras nuevas por día. El resto de las preguntas son repasos.
- **Las dos direcciones.** Al principio te pregunta qué significa la palabra en polaco. Desde la caja 2 también te puede preguntar cómo se dice en polaco una palabra en castellano.
- **Tus palabras.** Desde la pantalla Palabras podés agregar palabras que te cruzaste. Van primero en la fila de las nuevas.

El vocabulario inicial tiene 115 palabras: saludos y cortesía, preguntas, números, colores, días, comida, familia, lugares, verbos y adjetivos. Los saludos, las preguntas y los números traen una pronunciación aproximada para hispanohablantes.

Todo se guarda en el teléfono. No hay cuentas ni servidor.

## Probarla en el teléfono

1. Instalá **Expo Go** desde Google Play o la App Store.
2. En la carpeta del proyecto:

   ```bash
   npm install
   npm start
   ```

3. Escaneá el código QR con Expo Go (en Android, desde la app; en iPhone, con la cámara). El teléfono y la computadora tienen que estar en la misma red wifi.
4. Aceptá el permiso de notificaciones. En **Ajustes > Probar** podés mandarte una notificación que llega en 5 segundos.

Las notificaciones locales funcionan en Expo Go. Para tenerla instalada como una app normal hace falta un build propio (ver más abajo).

### Limitaciones de Expo Go

- En Android, Expo Go (SDK 58) no deja crear canales de notificación propios. La app lo detecta y usa el canal genérico, así que las notificaciones llegan igual.
- En Android, Expo Go 58 se cierra al tocar cualquier notificación, aunque sea de una app mínima ([expo/expo#53907](https://github.com/expo/expo/issues/53907)). Mientras se use Expo Go, no toques la notificación: abrí la app a mano. Al abrirse busca la última notificación de Słówko que quedó en la barra, la saca y va directo a esa pregunta. Con un build propio de la app no debería hacer falta.

## Verla en la computadora

```bash
npm run web
```

Sirve para revisar las pantallas. En el navegador no hay notificaciones.

## Comandos

```bash
npm test           # tests de la lógica de repaso y de los horarios
npm run typecheck  # chequeo de tipos
```

## Estructura

- `App.tsx`: navegación entre pantallas y conexión con las notificaciones.
- `src/data/words.ts`: el vocabulario. Para agregar palabras fijas, se suman acá.
- `src/lib/srs.ts`: repaso espaciado, orden de las preguntas y opciones.
- `src/lib/schedule.ts`: cálculo de los horarios al azar.
- `src/lib/notifications.ts`: permisos, programación y toques en las notificaciones.
- `src/lib/storage.ts` y `src/lib/store.ts`: guardado local y estado de la app.
- `src/screens/`: inicio, pregunta, palabras y ajustes.

## Próximos pasos

1. **Mandar una palabra desde cualquier app.** En Android, que aparezca "Słówko" en el menú que sale al mantener apretado un texto (el mismo menú donde está "Traducir"), que muestre la traducción al instante y la agregue a la lista. En iPhone, lo mismo desde el menú Compartir. Necesita un build propio, porque Expo Go no lo permite.
2. **Traducción automática** al agregar una palabra, para no tener que escribir el significado.
3. **Contestar escribiendo** en vez de elegir entre opciones, con corrección flexible (sinónimos y errores de tipeo).
4. **Niveles de dificultad**: elegir categorías y sumar vocabulario más avanzado.
5. **Audio** con la pronunciación de cada palabra.
6. **Otros idiomas.**
