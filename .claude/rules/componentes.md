---
paths:
  - "src/**/*.tsx"
---

# Componentes y pantallas

## Composición

- La pantalla o el componente contenedor pide los datos con hooks. Los hijos reciben props y dibujan.
- Un componente que junta varias zonas se parte por zona. Si el trozo es chico y solo lo usa ese archivo, queda en el mismo archivo. Si tiene estado propio, va a otro.
- Una consulta con pantalla propia se dibuja con `ItemState`, que resuelve cargando, error con reintento y "ya no existe". Una lista usa `QueryState`.
- Un formulario de crear, editar y eliminar usa `EditForm` con `useItemForm`. Si no elimina, `useSaveDraft`.
- Un campo que abre un selector del sistema se arma sobre `PickerField`.
- Una foto o avatar se muestra con `expo-image` y la ruta de Storage como `cacheKey`, para no bajarla de nuevo cuando cambia su URL firmada.
- Las listas largas dentro de una tarjeta usan `usePagedItems`. Las de pantalla completa usan `FlatList`.

## Estilos

- Un tamaño que se repite o que entra en un cálculo es una constante con nombre al inicio del archivo.
- Un estilo en línea solo se usa para valores que dependen de datos.
- Un color, una letra o un radio nuevo se agrega al theme con el nombre de su uso: `colors.ts`, `typography.ts` o `layout.ts` de `src/shared/theme`. Un texto usa `variant`, no tamaños en el estilo.

## Accesibilidad

- Todo `Pressable` lleva `accessibilityRole` y un nombre: su texto o `accessibilityLabel`. Las pruebas buscan por ese nombre.
- Los botones solo con ícono dicen la acción y el objeto: "Eliminar foto".

## Textos que se repiten

- Confirmar un borrado usa `confirmDelete`, que arma el título, el mensaje, los botones y la falla.
- Una falla de red se dice con `alertFailure('No se pudo guardar la nota')` o con `failureMessage` en un `Notice`. La frase "Revisa tu conexión" no se escribe a mano.

## Decisiones que no salen del código

- El calendario tiene su propia vista de mes. No se usa `react-native-calendars` porque sus dependencias son antiguas.
- El mapa usa MapLibre con OpenFreeMap y la búsqueda usa Nominatim, sin cuenta de Google. No funciona en Expo Go ni en web (`src/features/places/native.web.ts`).
- La cinta de una foto o una nota dice quién la pegó: lleva el color de esa persona, con rayas si es mía y puntos si es de mi pareja, para no depender solo del color.
- El papel, la cinta y la letra a mano son para los recuerdos: Fotos y Notas. Pendientes, Calendario y Ajustes no los usan, porque se consultan rápido.
