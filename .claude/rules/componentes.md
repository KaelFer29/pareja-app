---
paths:
  - "src/**/*.tsx"
---

# Componentes y pantallas

## Composición

- La pantalla o el componente contenedor pide los datos con hooks. Los hijos reciben props y dibujan.
- Un componente que junta varias zonas se parte por zona. Si el trozo es chico y solo lo usa ese archivo, queda en el mismo archivo. Si tiene estado propio, va a otro.
- Una consulta con pantalla propia muestra siempre tres casos: cargando, error con reintento y "ya no existe".
- Las listas largas dentro de una tarjeta usan `usePagedItems`. Las de pantalla completa usan `FlatList`.

## Estilos

- Los tamaños propios de un componente son constantes con nombre al inicio del archivo, no números sueltos en el estilo.
- Un estilo en línea solo se usa para valores que dependen de datos.
- Un color nuevo se agrega al theme con el nombre de su uso.

## Accesibilidad

- Todo `Pressable` lleva `accessibilityRole` y un nombre: su texto o `accessibilityLabel`. Las pruebas buscan por ese nombre.
- Los botones solo con ícono dicen la acción y el objeto: "Eliminar foto".

## Textos que se repiten

- Confirmar un borrado: título "Eliminar plan", mensaje "El plan se eliminará para los dos. No se puede deshacer." y botones "Cancelar" y "Eliminar".
- Falla de red: "No se pudo <acción>. Revisa tu conexión e inténtalo de nuevo."

## Decisiones que no salen del código

- El calendario tiene su propia vista de mes. No se usa `react-native-calendars` porque sus dependencias son antiguas.
- El mapa usa MapLibre con OpenFreeMap y la búsqueda usa Nominatim, sin cuenta de Google. No funciona en Expo Go ni en web (`src/features/places/native.web.ts`).
