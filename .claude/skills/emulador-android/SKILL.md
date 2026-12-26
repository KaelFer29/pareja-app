---
name: emulador-android
description: Probar la app en el emulador de Android desde WSL. Usar al abrir el emulador, compilar o instalar el development build, revisar mapa, notificaciones, widgets, cámara, gestos o animaciones, sacar capturas del teléfono o resolver una pantalla negra o un error de Metro.
---

# Emulador de Android

Es la forma principal de probar cambios en Android. La web sirve para iterar rápido en pantallas, pero no tiene mapa, notificaciones, widgets ni cámara.

## Esquema

- El AVD `Pixel_7_API_35` corre en Windows. Node, Metro, Gradle y el SDK Linux (`~/Android/Sdk`, JDK Zulu 17) corren en WSL.
- `~/Android/Sdk/platform-tools/adb` es un puente a `adb.exe` de Windows, para que haya un solo servidor ADB. Si `sdkmanager` lo sobrescribe, `scripts/env-android-wsl.sh` avisa y explica cómo recrearlo.
- El emulador llega directo a la IP de WSL. Metro no usa `--localhost` ni `adb reverse`, y en Windows no debe haber un `portproxy` sobre el 8081.
- `C:\Users\kdfh\.wslconfig` limita WSL a `memory=6GB` con `autoMemoryReclaim=gradual`. Sin ese límite, WSL, el emulador y Gradle agotan los 16 GB del PC.

## Comandos

```bash
npm run emulator             # abre el AVD de Windows desde WSL y espera a que arranque
npm run android:build        # compila para x86_64 e instala el development build, sin EAS
npm run start:emulator       # emulador más Metro en la IP de WSL, sin túnel
npm run start:demo           # emulador, Metro y un Supabase simulado con datos inventados
npm run start:go             # túnel en modo Expo Go
```

## Flujo diario

1. `npm run start:emulator` abre el emulador y Metro. Luego se presiona `a` en esa misma terminal.
2. Los cambios de JavaScript se ven al instante con Fast Refresh.
3. Si cambian dependencias con código nativo, `app.json` o `plugins/`, primero `npx expo prebuild --platform android --no-install` y luego `npm run android:build`. Compila solo para `x86_64`, tarda cerca de 2 minutos y apaga Gradle al terminar.
4. `expo prebuild` cambia solos los scripts `android` e `ios` de `package.json`. Hay que dejarlos en `expo start --android` y `expo start --ios`.

## Verificar como agente

- La persona corre su propio Metro. No dejar un Metro propio corriendo en paralelo: dos Metro y dos instancias de la app provocan el error `App react context shouldn't be created before`.
- Nunca levantar Metro con `CI=1`, porque deja de vigilar los archivos y sirve código viejo.
- Abrir la app sin el aviso del menú de Expo: `adb shell am start -n com.kaelfernandez.pareja/.MainActivity -a android.intent.action.VIEW -d "'exp+pareja-app://expo-development-client/?url=http%3A%2F%2F<IP>%3A8081&disableOnboarding=1'"`, con la IP de `hostname -I`.
- Ver la pantalla con `adb exec-out screencap -p > captura.png` y sus textos con `adb shell uiautomator dump`. Los errores de JavaScript salen en la terminal de Metro y los nativos en `adb logcat`.
- Para revisar pantallas se usa `npm run start:demo`. Con `start:emulator` la app usa el Supabase real, y lo que se haga con una cuenta real le llega a la pareja, con notificación incluida.

## Modo demo

`npm run start:demo` levanta `tests/demo/server.js` y crea un `.env.development.local` que le gana a `.env.local`. Al cerrar con Ctrl + C lo borra. No hay que crear otro a mano.

- La primera vez se entra con cualquier correo y contraseña. La sesión real queda guardada aparte y vuelve con `start:emulator`.
- Los datos viven en memoria: se puede crear, editar, ordenar y borrar, y todo vuelve al inicio al reiniciar.
- No hay Realtime ni avisos. Las funciones de la base que faltan responden vacío, y se agregan en `tests/demo/rpc.ts`.
- Las filas salen de `tests/support/database.ts`, igual que en las pruebas. Las fotos y notas de muestra están en `tests/demo/sample-data.ts`.
- Los widgets del emulador muestran los datos de muestra hasta abrir la app con los reales.

## Probar la versión de producción

El development build no muestra el logo de inicio ni cómo reacciona la app cuando Android la cierra. Eso, los widgets y los enlaces se comprueban en release.

1. En una copia fuera del repositorio, cambiar el paquete a `com.kaelfernandez.pareja.prueba` en `app.json` y `google-services.json`. Así convive con la app instalada.
2. `npm ci`, `npx expo prebuild --platform android --no-install` y, dentro de `android/`, `./gradlew :app:assembleRelease -PreactNativeArchitectures=x86_64`.
3. Tarda entre 11 y 14 minutos y deja a WSL con unos 350 MB disponibles. Se compila con el emulador cerrado y sin otros proyectos corriendo, y después se detiene Gradle.
4. Para usar datos inventados, `EXPO_PUBLIC_SUPABASE_URL` apunta a un servidor propio que imite a Supabase, y el manifiesto de la copia lleva `android:usesCleartextTraffic="true"`.

Un enlace con la app cerrada por Android se prueba así: abrirla por el ícono, presionar inicio, repetir `adb shell am kill <paquete>` hasta que el proceso muera y recién ahí mandar el enlace. `am force-stop` es otro caso.

## Problemas conocidos

- El emulador queda `offline` por minutos: se dañó su estado guardado. `adb emu kill` y arrancarlo en frío (Cold Boot Now o `-no-snapshot-load`).
- "Unable to load script" al abrir después de cerrar la app: el primer intento busca Metro en `10.0.2.2`. Se toca "Go home" y luego Pareja en "Recently opened".
- Sin red después de `adb reboot`, aunque aparezca el ícono de Wi-Fi: `adb shell svc wifi disable` y luego `enable`. Sin red los widgets quedan vacíos.
- El lanzador deja de recibir toques si se presiona inicio mientras una app se abre desde un widget. Se arregla reiniciando el emulador.
- En Inicio y en la mascota, `uiautomator dump` tarda unos 30 segundos por la animación. Ahí se usan capturas de pantalla.
- Pantalla negra sin errores: la pantalla del emulador se durmió. `npm run emulator` la despierta y la deja siempre encendida. A mano: `adb shell input keyevent KEYCODE_WAKEUP`.
- "System UI isn't responding": falta memoria o el emulador quedó degradado. Cerrar el emulador y arrancarlo en frío desde Device Manager (Cold Boot Now).
- `Theme.AppCompat` o el logo pegado en un build debug: revisar que `plugins/with-release-only-splash.js` siga en `app.json` y regenerar con `expo prebuild`.
- Para escribir con el teclado del PC, el AVD necesita `hw.keyboard = yes` en su `config.ini` y la ventana del emulador debe tener el foco en Windows.
