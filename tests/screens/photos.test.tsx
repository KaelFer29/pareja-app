import { act, screen } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';

import PhotosScreen from '@/app/(app)/(tabs)/photos';
import PhotoScreen from '@/app/(app)/photos/[id]';
import NewPhotoScreen from '@/app/(app)/photos/new';
import { setPendingPhotos } from '@/features/photos/pending-photos';

import { deleteFile } from '../__mocks__/expo-file-system';
import { resize } from '../__mocks__/expo-image-manipulator';
import { lastAlertText, pressAlertButton } from '../support/alerts';
import { PARTNER_ID, photoRow } from '../support/database';
import {
  arrangeDatabase,
  failNext,
  PATH_WITHOUT_URL,
  recordedCalls,
} from '../support/fake-supabase';
import { press, pullToRefresh, replaceText, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

const CAPTION = 'Cuéntale algo sobre esta foto (opcional)';
const LIST_BATCH_MS = 100;

describe('album', () => {
  test('groups the photos by month in pairs', async () => {
    arrangeDatabase(({ photos }) => {
      for (const index of [1, 2]) {
        photos.push(photoRow({ id: `photo-${index}`, caption: `Foto ${index}` }));
      }
    });
    const view = await renderScreen(PhotosScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('filters by who uploaded them', async () => {
    const view = await renderScreen(PhotosScreen);
    await press('Mías');
    expect(view.queryByLabelText('En la playa')).toBeNull();
    expect(view.getByLabelText('Foto')).toBeOnTheScreen();
    await press('De mi pareja');
    expect(view.getByLabelText('En la playa')).toBeOnTheScreen();
    expect(view.queryByLabelText('Foto')).toBeNull();
    expect(view.outline()).toMatchSnapshot();
  });

  test('invites to upload the first one', async () => {
    arrangeDatabase((database) => {
      database.photos = [];
    });
    const view = await renderScreen(PhotosScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure can be retried', async () => {
    failNext('photos');
    const view = await renderScreen(PhotosScreen);
    expect(view.getByText('No se pudieron cargar las fotos')).toBeOnTheScreen();
    await press('Reintentar');
    expect(view.getByLabelText('En la playa')).toBeOnTheScreen();
  });

  test('asks for the next page when the list reaches its end', async () => {
    arrangeDatabase((database) => {
      database.photos = Array.from({ length: 31 }, (_, index) =>
        photoRow({
          id: `photo-${index}`,
          created_at: new Date(Date.UTC(2026, 11, 20, 12, 60 - index)).toISOString(),
        }),
      );
    });
    await renderScreen(PhotosScreen);
    const [, list] = screen.UNSAFE_getAllByProps({ onEndReachedThreshold: 0.5 });
    await act(async () => {
      list.props.onEndReached();
      await new Promise((resolve) => setTimeout(resolve, LIST_BATCH_MS));
    });
    await settle();
    expect(recordedCalls('photos')).toMatchSnapshot();
  });

  test('pulling down asks for the photos again', async () => {
    await renderScreen(PhotosScreen);
    await pullToRefresh();
    expect(recordedCalls('photos')).toMatchSnapshot();
  });

  test('opens a photo', async () => {
    await renderScreen(PhotosScreen);
    await press('En la playa');
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/photos/[id]',
      params: { id: 'photo-beach' },
    });
  });
});

describe('adding a photo', () => {
  test.each(['Elegir de la galería', 'Tomar foto'])('%s opens the upload form', async (source) => {
    await renderScreen(PhotosScreen);
    await press('Agregar foto');
    await pressAlertButton(source);
    await settle();
    expect(router.push).toHaveBeenLastCalledWith('/photos/new');
  });

  test('canceling stays on the album', async () => {
    await renderScreen(PhotosScreen);
    await press('Agregar foto');
    await pressAlertButton('Cancelar');
    await settle();
    expect(router.push).not.toHaveBeenCalled();
  });

  test('explains a missing permission', async () => {
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValueOnce({ granted: false } as never);
    await renderScreen(PhotosScreen);
    await press('Agregar foto');
    await pressAlertButton('Tomar foto');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('uploads the file before saving the row', async () => {
    setPendingPhotos([{ uri: 'file://picked.jpg', width: 4000, height: 3000 }]);
    const view = await renderScreen(NewPhotoScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto(CAPTION, ' En el sur ');
    await press('Compartir');
    expect(resize).toHaveBeenCalledWith({ width: 1600 });
    expect(recordedCalls()).toMatchSnapshot();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('removes the uploaded file when the row could not be saved', async () => {
    failNext('rpc.share_photos');
    setPendingPhotos([{ uri: 'file://picked.jpg', width: 900, height: 2400 }]);
    const view = await renderScreen(NewPhotoScreen);
    await press('Compartir');
    expect(resize).toHaveBeenCalledWith({ height: 1600 });
    expect(recordedCalls()).toMatchSnapshot();
    expect(view.outline()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe('photo viewer', () => {
  test.each([
    ['has no name', PARTNER_ID],
    ['is unknown', null],
  ])('a photo whose author %s is from somebody', async (_reason, uploaded_by) => {
    arrangeDatabase(({ photos, profiles }) => {
      profiles.forEach((profile) => Object.assign(profile, { display_name: '' }));
      photos.push(photoRow({ id: 'photo-orphan', uploaded_by }));
    });
    const view = await renderScreen(PhotoScreen, { id: 'photo-orphan' });
    expect(view.getByText(/La pegó Alguien/)).toBeOnTheScreen();
  });

  test.each([
    ['a photo of my partner', 'photo-beach'],
    ['an edited photo of mine without description', 'photo-plain'],
    ['a photo that was deleted', 'missing'],
  ])('shows %s', async (_name, id) => {
    const view = await renderScreen(PhotoScreen, { id });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('photos');
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('opens in full screen and closes', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Ver foto en pantalla completa');
    expect(view.outline()).toMatchSnapshot();
    await press('Cerrar foto');
    expect(view.queryByLabelText('Cerrar foto')).toBeNull();
  });

  test('edits the description', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Editar descripción');
    expect(view.outline()).toMatchSnapshot();
    await replaceText('En la playa', ' Atardecer ');
    await press('Guardar descripción');
    expect(recordedCalls('photos.update')).toMatchSnapshot();
    expect(view.queryByLabelText('Guardar descripción')).toBeNull();
  });

  test('keeps the save button above the field, where the keyboard does not cover it', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Editar descripción');
    const [beforeField] = view.outline().split('TextInput');
    expect(beforeField).toContain('Guardar descripción');
  });

  test('cancels the edition and recovers the description', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Editar descripción');
    await replaceText('En la playa', 'Otra');
    await press('Cancelar edición');
    await press('Editar descripción');
    expect(view.getByDisplayValue('En la playa')).toBeOnTheScreen();
    expect(recordedCalls('photos.update')).toEqual([]);
  });

  test('keeps the editor open when the description could not be saved', async () => {
    failNext('photos.update');
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Editar descripción');
    await press('Guardar descripción');
    expect(lastAlertText()).toMatchSnapshot();
    expect(view.outline()).toMatchSnapshot();
  });

  test('downloads a photo to the gallery and cleans the copy', async () => {
    await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Descargar foto');
    expect(lastAlertText()).toMatchSnapshot();
    expect(deleteFile).toHaveBeenCalledTimes(1);
  });

  test('explains a missing gallery permission', async () => {
    jest
      .mocked(MediaLibrary.requestPermissionsAsync)
      .mockResolvedValueOnce({ granted: false } as never);
    await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Descargar foto');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('tells when a photo could not be downloaded', async () => {
    jest.mocked(MediaLibrary.Asset.create).mockRejectedValueOnce(new Error('disk full'));
    await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Descargar foto');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('asks to wait when the photo has no address yet', async () => {
    arrangeDatabase(({ photos }) => {
      photos[0].storage_path = PATH_WITHOUT_URL;
    });
    const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Descargar foto');
    expect(lastAlertText()).toMatchSnapshot();
    expect(view.outline('Ver foto en pantalla completa')).toMatchSnapshot();
  });

  test('deletes the file first and then the row', async () => {
    await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Eliminar foto');
    expect(lastAlertText()).toMatchSnapshot();
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls().filter((call) => /remove|delete/.test(call))).toEqual([
      'storage.photos.remove(["couple-1/photo-beach.jpg"])',
      'photos.delete().eq("id", "photo-beach")',
    ]);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('keeps the row when the file could not be deleted', async () => {
    failNext('storage.photos.remove');
    await renderScreen(PhotoScreen, { id: 'photo-beach' });
    await press('Eliminar foto');
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls('photos.delete')).toEqual([]);
    expect(lastAlertText()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});
