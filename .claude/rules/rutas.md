---
paths:
  - "src/app/**"
---

# Rutas

- Una ruta lee sus parámetros, llama hooks y compone componentes. Los cálculos y los textos por defecto van a la feature o a `shared/`. Solo tiene los estilos de su contenedor.
- Una ruta puede combinar features. Como una feature no importa de otra, la ruta le pasa la pieza ajena por un hueco (`header`, `footer`), como en `notes/[id].tsx`.
- Una pantalla nueva se declara en `src/app/(app)/_layout.tsx` con su título. Una pestaña va en `(tabs)/_layout.tsx`, con título e ícono. Suma sus casos en `tests/screens/`. Dentro de `src/app/` no van pruebas ni componentes.
- Una ruta nueva no compila hasta regenerar sus tipos: `npx expo customize tsconfig.json`, o abrir Metro.
- `src/app/_layout.tsx` decide el grupo visible con `Stack.Protected`: sin sesión `(auth)`, con sesión sin pareja completa `(onboarding)`, con sesión y pareja `(app)`.
- `useAuth()` entrega `userId`. `useCouple()` entrega la pareja, `people` con nombres y colores, `partnerName` y `memberName(id)`, que ya resuelven el nombre por defecto. Las features los reciben como props.
- `CoupleProvider` recibe el `userId` como prop, así `couple` no depende de `auth`.
- `auth/reset-password` se declara al final del `Stack` y `(auth)` fija `sign-in` como ruta inicial. Sin sesión, `/` no coincide con ninguna ruta y Expo Router muestra la primera pantalla disponible, que antes era "Nueva contraseña".
