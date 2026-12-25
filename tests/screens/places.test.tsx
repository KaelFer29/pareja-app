import { fireEvent, screen } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';

import PlacesScreen from '@/app/(app)/(tabs)/places';
import PlaceScreen from '@/app/(app)/places/[id]';
import NewPlaceScreen from '@/app/(app)/places/new';

import { flyTo } from '../__mocks__/@maplibre/maplibre-react-native';
import { lastAlertText, pressAlertButton } from '../support/alerts';
import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import { openPicker, pickDate, press, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

const SEARCH = 'Busca una dirección o un lugar';
const NAME = 'Por ejemplo, El café de la primera cita';

const RESULTS = [
  {
    place_id: 1,
    lat: '-33.4001',
    lon: '-70.6',
    name: 'Café Central',
    display_name: 'Café Central, Providencia, Santiago',
  },
  {
    place_id: 2,
    lat: '-41.31',
    lon: '-72.98',
    display_name: 'Costanera 100, Puerto Varas, Los Lagos',
  },
];

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockResolvedValue({ ok: true, json: async () => RESULTS });
  jest.spyOn(globalThis, 'fetch').mockImplementation(fetchMock);
});

afterEach(() => {
  jest.mocked(globalThis.fetch).mockRestore();
});

async function search(text: string) {
  await typeInto(SEARCH, text);
  fireEvent(screen.getByPlaceholderText(SEARCH), 'submitEditing');
  await settle();
}

describe('map and list', () => {
  test('shows every place on the map and in the list', async () => {
    const view = await renderScreen(PlacesScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('without places it centers the map on the phone', async () => {
    arrangeDatabase((database) => {
      database.places = [];
    });
    const view = await renderScreen(PlacesScreen);
    expect(view.outline()).toMatchSnapshot();
    expect(flyTo).toHaveBeenCalledWith({ center: [-70.66, -33.45], zoom: 12 });
  });

  test('a loading failure can be retried', async () => {
    failNext('places');
    const view = await renderScreen(PlacesScreen);
    expect(view.getByText('No se pudieron cargar los lugares')).toBeOnTheScreen();
    await press('Reintentar');
    expect(view.getByText('El café')).toBeOnTheScreen();
  });

  test('opens a place from its marker and from the list', async () => {
    const view = await renderScreen(PlacesScreen);
    fireEvent.press(view.getByTestId('marker:place-park'));
    await press('El café');
    expect(jest.mocked(router.push).mock.calls).toMatchSnapshot();
  });

  test('a long press on the map starts a place there', async () => {
    const view = await renderScreen(PlacesScreen);
    fireEvent(view.getByTestId('map'), 'longPress', { nativeEvent: { lngLat: [-70.5, -33.3] } });
    await press('Marcar lugar');
    expect(jest.mocked(router.push).mock.calls).toMatchSnapshot();
  });
});

describe('search', () => {
  test('needs three letters', async () => {
    await renderScreen(PlacesScreen);
    await search('ca');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('looks near the phone and opens a place that was already saved', async () => {
    const view = await renderScreen(PlacesScreen);
    await search('cafe');
    expect(decodeURIComponent(String(fetchMock.mock.calls[0][0]))).toMatchSnapshot();
    expect(view.outline()).toMatchSnapshot();
    await press('Café Central, Café Central, Providencia, Santiago');
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/places/[id]',
      params: { id: 'place-cafe' },
    });
  });

  test('a place that is not saved starts the form with its name', async () => {
    await renderScreen(PlacesScreen);
    await search('costanera');
    await press('Costanera 100, Puerto Varas, Los Lagos');
    expect(jest.mocked(router.push).mock.calls).toMatchSnapshot();
  });

  test('tells when nothing was found', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] });
    const view = await renderScreen(PlacesScreen);
    await search('nada');
    expect(view.getByText(/No encontramos ese lugar/)).toBeOnTheScreen();
    await press('Borrar búsqueda');
    expect(view.queryByText(/No encontramos ese lugar/)).toBeNull();
  });

  test('tells when the search failed', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const view = await renderScreen(PlacesScreen);
    await search('cafe');
    expect(view.getByText(/No se pudo buscar/)).toBeOnTheScreen();
  });
});

describe('place form', () => {
  test.each([
    ['a saved place', 'place-cafe'],
    ['a place that was deleted', 'missing'],
  ])('shows %s', async (_name, id) => {
    const view = await renderScreen(PlaceScreen, { id });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('places');
    const view = await renderScreen(PlaceScreen, { id: 'place-cafe' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('without a location it cannot be saved', async () => {
    const view = await renderScreen(NewPlaceScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto(NAME, 'Mirador');
    await press('Guardar');
    expect(recordedCalls()).toEqual([]);
  });

  test('coordinates from the map suggest a name', async () => {
    const view = await renderScreen(NewPlaceScreen, { lat: '-33.3', lng: '-70.5' });
    expect(view.getByDisplayValue('Plaza de Armas')).toBeOnTheScreen();
  });

  test.each([{ lat: 'x', lng: '-70.5' }, { lat: '-33.3', lng: '' }, { lat: '-33.3' }])(
    'ignores coordinates that are not complete numbers %j',
    async (params) => {
      const view = await renderScreen(NewPlaceScreen, params as Record<string, string>);
      expect(view.queryByTestId('map')).toBeNull();
      expect(view.getByText('Usar mi ubicación')).toBeOnTheScreen();
    },
  );

  test('creates a place with date and memory', async () => {
    await renderScreen(NewPlaceScreen, { lat: '-33.3', lng: '-70.5', name: 'Mirador' });
    await typeInto('Qué hicieron, qué comieron, por qué es especial', ' Vimos el atardecer ');
    await press('Cuándo fueron');
    await pickDate(new Date(2026, 11, 20));
    await press('Guardar');
    expect(recordedCalls('places.insert')).toMatchSnapshot();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('a visit cannot be in the future', async () => {
    await renderScreen(NewPlaceScreen);
    await press('Cuándo fueron');
    expect(openPicker()).toMatchSnapshot();
  });

  test('uses the current location and keeps the name I wrote', async () => {
    const view = await renderScreen(NewPlaceScreen);
    await typeInto(NAME, 'Mi plaza');
    await press('Usar mi ubicación');
    expect(view.outline()).toMatchSnapshot();
    await press('Guardar');
    expect(recordedCalls('places.insert')).toMatchSnapshot();
  });

  test('explains a missing location permission', async () => {
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValueOnce({ granted: false } as never);
    await renderScreen(NewPlaceScreen);
    await press('Usar mi ubicación');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('explains when the location is not available', async () => {
    jest.mocked(Location.getCurrentPositionAsync).mockRejectedValueOnce(new Error('no gps'));
    await renderScreen(NewPlaceScreen);
    await press('Usar mi ubicación');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('a search result replaces the name only on a new place', async () => {
    const view = await renderScreen(PlaceScreen, { id: 'place-cafe' });
    await search('costanera');
    await press('Costanera 100, Puerto Varas, Los Lagos');
    expect(view.getByDisplayValue('El café')).toBeOnTheScreen();
    await press('Guardar');
    expect(recordedCalls('places.update')).toMatchSnapshot();
  });

  test('keeps the form open when saving fails', async () => {
    failNext('places.update');
    const view = await renderScreen(PlaceScreen, { id: 'place-cafe' });
    await press('Guardar');
    expect(view.outline()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });

  test('deletes a place only after confirming', async () => {
    await renderScreen(PlaceScreen, { id: 'place-cafe' });
    await press('Eliminar lugar');
    expect(lastAlertText()).toMatchSnapshot();
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls('places.delete')).toHaveLength(1);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('tells when a place could not be deleted', async () => {
    failNext('places.delete');
    await renderScreen(PlaceScreen, { id: 'place-cafe' });
    await press('Eliminar lugar');
    await pressAlertButton('Eliminar');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});
