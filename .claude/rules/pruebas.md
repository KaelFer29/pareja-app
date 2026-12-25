---
paths:
  - "tests/**"
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "jest.config.js"
---

# Pruebas

## Dónde va cada una

- Lógica pura: junto a su módulo (`date.test.ts`).
- Pantallas, widgets, caché, Realtime y paridad con TRMNL: en `tests/`. Expo Router no permite pruebas dentro de `src/app/`.
- Los nombres van en inglés y dicen el comportamiento: "keeps the form open when saving fails".

## Arnés

- `renderScreen(Screen, params)` dibuja una ruta con sesión, pareja y datos fijos. Es el 24 de diciembre de 2026 a las 18:30 en Santiago, en Android. Para otro momento, `jest.setSystemTime`.
- `arrangeDatabase` cambia los datos antes de dibujar. `failNext('events.insert')` hace fallar la próxima llamada que empiece así. `recordedCalls` devuelve lo que se pidió a Supabase después de abrir la pantalla.
- `press`, `longPress`, `typeInto` y `replaceText` de `interactions.ts` actúan por el nombre o el texto visible. `toggleSwitch` va por posición y `pickDate` responde el selector abierto. `pressAlertButton` responde un `Alert`.
- `holdNext('notes.update')` deja esperando la próxima llamada y devuelve la función que la suelta. Sirve para probar una conexión lenta.
- `view.outline()` captura la pantalla y `view.outline('Eliminar foto')` solo el elemento con ese `accessibilityLabel`. Los estilos van aplanados, así que reordenar el código no cambia la captura.
- `recordMotion` anota las animaciones que parten y deja cada valor en su punto extremo, para capturarlo con `outline`. Sin eso, una captura solo ve el reposo.
- `openApp` abre la app completa con las rutas y el Expo Router reales, con o sin un enlace. La prueba empieza con `jest.unmock('expo-router')`.
- Un teléfono fuera de Chile se prueba con `@jest-environment ./tests/support/phone-in-tokyo.js` al inicio del archivo.
- Un módulo nativo nuevo necesita su simulador en `tests/__mocks__/`, con el nombre del paquete.

## Capturas

- Una captura completa por estado de la pantalla. Para lo demás, comprobar el texto o el elemento.
- Se revisan antes de guardarlas. Una lista vacía o un `[]` suele ser una prueba que no prueba nada.
- `npm test -- -u` solo después de leer el diff.

## Trampas conocidas

- Prettier 3 no permite capturas en línea (`toMatchInlineSnapshot`). Se escribe el valor.
- `jest.requireMock` entrega otra copia del simulador. Se importa el paquete o el archivo de `tests/__mocks__`.
- `jest.restoreAllMocks` borra los simuladores compartidos. Se restaura solo el espía propio.
- Si Jest no termina, quedó un temporizador vivo. No se tapa con `--forceExit`.
