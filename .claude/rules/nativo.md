---
paths:
  - "app.json"
  - "eas.json"
  - "package.json"
  - "plugins/**"
  - "index.ts"
  - "src/features/*/native.ts"
---

# Nativo y compilación

- `ios/` y `android/` se generan solos. Nunca editarlos, configurar todo en `app.json` y config plugins.
- Una librería con código nativo necesita un development build nuevo. Expo Go deja de servir. También necesita su simulador en `tests/__mocks__/`.
- Compilar con `npx eas-cli@latest`, y solo cuando el usuario lo pida: el plan gratuito da 15 builds de Android al mes.
- Los dos teléfonos son Android. Se mantiene compatibilidad con iOS, pero se prueba en Android. El perfil `production` genera un APK.
- `expo-notifications` y los widgets se cargan solo fuera de Expo Go.
- `expo prebuild` y `expo install --fix` cambian solos los scripts `android` e `ios` de `package.json` a `expo run:*`. Hay que dejarlos en `expo start --android` y `expo start --ios`.

## Orden de los plugins en app.json

Los mods se ejecutan en orden inverso.

- `plugins/with-widget-resize.js` va antes del plugin de widgets.
- `plugins/with-release-only-splash.js` va antes de `expo-splash-screen`. En builds debug, `MainActivity` aplica `AppTheme` en vez de registrar el splash, porque con `expo-dev-client` el logo queda pegado sobre la app (expo/expo#40464). Release no cambia.
