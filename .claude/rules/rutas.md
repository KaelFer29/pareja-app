---
paths:
  - "src/app/**"
---

# Rutas

- Una ruta lee sus parámetros, llama hooks y compone componentes. Los cálculos, los textos por defecto y los estilos van a la feature o a `shared/`.
- Una pantalla nueva se declara en `src/app/(app)/_layout.tsx` y suma sus casos en `tests/screens/`. Dentro de `src/app/` no van pruebas ni componentes.
- `src/app/_layout.tsx` decide el grupo visible con `Stack.Protected`: sin sesión `(auth)`, con sesión sin pareja completa `(onboarding)`, con sesión y pareja `(app)`.
- `useAuth()` entrega `userId`. `useCouple()` entrega la pareja, `people` con nombres y colores, `partnerName` y `memberName(id)`, que ya resuelven el nombre por defecto. Las features los reciben como props.
- `CoupleProvider` recibe el `userId` como prop, así `couple` no depende de `auth`.
- `auth/reset-password` se declara al final del `Stack` y `(auth)` fija `sign-in` como ruta inicial. Sin sesión, `/` no coincide con ninguna ruta y Expo Router muestra la primera pantalla disponible, que antes era "Nueva contraseña".
