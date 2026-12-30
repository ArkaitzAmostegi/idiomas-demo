# App para aprender idiomas — demo

Demo jugable de una aplicación web para aprender idiomas de cero a B2.
No hay que instalar nada: se abre en el navegador y funciona también en el móvil.

**Pruébala: https://arkaitzamostegi.github.io/idiomas-demo/**

Esta demo publica la **primera unidad del nivel A1** de la combinación
castellano → inglés. La aplicación completa cubre cuatro combinaciones
(castellano ⇄ inglés y castellano ⇄ chino) y los niveles A1 a B2.

## Qué se puede probar

Cada tema recorre seis tipos de ejercicio, que el motor genera solo a partir
de las palabras y frases del tema:

| Ejercicio | Qué hace |
|---|---|
| Escucha | lee la palabra en voz alta con síntesis de voz |
| Habla | escucha por el micrófono y corrige la pronunciación |
| Traduce | de la lengua que aprendes a la tuya y al revés |
| Ordena | monta la frase colocando las palabras |
| Completa | rellena el hueco que falta |
| Empareja | une palabra e imagen |

El progreso (racha, nivel, aciertos) se guarda en el propio navegador.

## Cómo está hecho

JavaScript sin frameworks ni dependencias, HTML y CSS. Web Speech API para la
síntesis de voz y el reconocimiento del habla, `localStorage` para el progreso
y WebP para las imágenes.

El contenido vive separado del motor: el curso es una lista de temas con sus
palabras y frases, y los ejercicios se arman solos a partir de ella. Añadir un
idioma es añadir datos, no código.

---

© 2026 Arkaitz Amostegi
