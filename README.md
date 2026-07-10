# Simulador de Movimiento Parabolico

Simulador interactivo de trayectoria de un meteorito con portada, musica de fondo, sonidos de botones, reto aleatorio, puntaje, animacion planeta a planeta, calculos fisicos y exportacion de datos a Excel.

## Archivos principales

- `index.html`: pagina principal para GitHub Pages.
- `estilos.css`: estilos de la interfaz.
- `simulador.js`: calculos, animacion y exportacion.
- `music/espacio.mp3`: musica de fondo.
- `music/clickmc.mp3`: sonido de botones.
- `vista.html`: copia de trabajo local anterior.


## Uso

Ajusta velocidad, angulo, altura inicial, gravedad y objetivo. Luego pulsa `Lanzar meteorito` para ver la animacion. Tambien puedes usar presets, activar un reto aleatorio y acumular puntaje segun la precision del impacto. En modo reto el objetivo se bloquea: debes modificar los calculos para que el meteorito salga del planeta 1 y caiga en el planeta 2. Usa `Exportar Excel` para descargar los datos ordenados de la trayectoria.

Nota: los navegadores solo permiten iniciar musica despues de la primera interaccion del usuario, por eso el audio comienza al pulsar un boton o tocar la pantalla.
