# KukyApp

Panel de estudio personal: calendario, plan de pomodoros, horario de clases, resúmenes animados, fichas tipo Anki, quiz y minijuegos.

Funciona como app instalable (PWA) y abre sin internet.

## Privacidad

Este repositorio contiene **solo el programa y el material de estudio**. Las notas, el horario, el progreso y cualquier dato personal se guardan únicamente en el navegador de cada dispositivo (IndexedDB) y nunca se envían a ningún servidor.

## Archivos

- `index.html` — la aplicación completa, en un solo archivo.
- `contenido.json` — material de estudio (resúmenes, fichas, juegos, preguntas).
- `sw.js` — service worker: guarda la app en el dispositivo para que abra sin conexión.
- `app.webmanifest` — hace que se pueda instalar.
