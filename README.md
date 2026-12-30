# Afinador de guitarra en el navegador

*Proyecto 4 de mi serie de 10 proyectos de datos.*

Tocás una cuerda, la app escucha con el micrófono y te dice qué nota es y si hay que tensarla o aflojarla. Está hecho en JavaScript puro, sin librerías.

**[Probalo acá](https://ezequielpiseri.github.io/afinador-guitarra/)**

![Afinador de guitarra](img/afinador.png)

## El problema

La forma clásica de separar un sonido en frecuencias es la transformada de Fourier. Pero con las 4096 muestras que analizo por vez, divide todo en casilleros de unos 12 Hz. Entre el Mi grave (82,4 Hz) y el Fa (87,3 Hz) hay menos de 5: caen en el mismo casillero.

## El método

1. **Autocorrelación:** la onda de una cuerda se repite. La corro de a una muestra y la comparo con ella misma; cuando vuelve a coincidir, dio una vuelta completa.
2. **Frecuencia:** si el micrófono toma 48.000 muestras por segundo y la onda se repite cada 582, son 48.000 / 582 = 82,5 Hz.
3. **Nota:** cada octava duplica la frecuencia y tiene 12 semitonos, así que la distancia al La de 440 es `12 * log2(f / 440)`.
4. **Estabilidad:** un filtro saca los armónicos agudos, y la aguja muestra la mediana de las últimas 9 mediciones.

## ¿Funciona?

Afiné mi guitarra con la app y la controlé con mi afinador de siempre.

| | 6.ª Mi | 5.ª La | 4.ª Re | 3.ª Sol | 2.ª Si | 1.ª Mi |
|---|---|---|---|---|---|---|
| Primera versión | −11 | −10 | bien | bien | bien | bien |
| Versión final | −6 | bien | bien | bien | bien | bien |

Los números son cents: centésimas de semitono. Entre una y otra agregué el filtro y bajé la tolerancia de 5 a 3 cents. No sé cuánto aportó cada cambio, porque también volví a afinar.

## Limitaciones

- La sexta cuerda queda unos 6 cents baja.
- La prueba es con una sola guitarra y un solo afinador de referencia.
- El volumen mínimo está calibrado con el micrófono de mi computadora. En el celular anda, pero puede ser menos preciso.
- Detecta entre 70 y 400 Hz: sirve para la afinación estándar, no para notas más agudas.

## Cómo correrlo

```bash
python -m http.server 8000
```

Después abrí `http://localhost:8000`. El micrófono solo funciona en `localhost` o en una página con HTTPS.

## Archivos

- `frecuencia.js`: detecta la frecuencia
- `notas.js`: convierte la frecuencia en nota y cents
- `estado.js`: decide si hay que tensar o aflojar
- `afinador.js`: micrófono, filtro y pantalla
