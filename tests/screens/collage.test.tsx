import { randomUUID } from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';

import PhotosScreen from '@/app/(app)/(tabs)/photos';
import PhotoScreen from '@/app/(app)/photos/[id]';
import NewPhotoScreen from '@/app/(app)/photos/new';
import { getPendingPhotos, setPendingPhotos } from '@/features/photos/pending-photos';

import { deleteFile } from '../__mocks__/expo-file-system';
import { lastAlertText, pressAlertButton } from '../support/alerts';
import { collageRow } from '../support/database';
import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import { press, replaceText, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

const PHOTO_COUNT = 3;
const CAPTION = 'Cuéntale algo sobre estas fotos (opcional)';

function pickedImages(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    uri: `file://picked-${index + 1}.jpg`,
    width: 900,
    height: 1200,
  }));
}

function changingFiles() {
  return recordedCalls().filter((call) => /upload|remove|rpc|delete/.test(call));
}

beforeEach(() => {
  arrangeDatabase((database) => {
    database.photos = [collageRow(PHOTO_COUNT)];
  });
});

describe('sharing a collage', () => {
  beforeEach(() => {
    setPendingPhotos(pickedImages(PHOTO_COUNT));
    for (let index = 1; index <= PHOTO_COUNT; index++) {
      jest.mocked(randomUUID).mockReturnValueOnce(`NEW-${index}`);
    }
  });

  afterEach(() => {
    jest.mocked(randomUUID).mockReset().mockReturnValue('NEW-FILE');
  });

  test('the gallery lets me choose several, up to nine', async () => {
    jest
      .mocked(ImagePicker.launchImageLibraryAsync)
      .mockResolvedValueOnce({ canceled: false, assets: pickedImages(12) });
    await renderScreen(PhotosScreen);
    await press('Agregar foto');
    expect(lastAlertText()).toMatch('Elige hasta 9 de la galería para armar un collage.');
    await pressAlertButton('Elegir de la galería');
    await settle();
    expect(ImagePicker.launchImageLibraryAsync).toHaveBeenLastCalledWith(
      expect.objectContaining({ allowsMultipleSelection: true, selectionLimit: 9 }),
    );
    expect(getPendingPhotos()).toEqual(pickedImages(9));
    expect(router.push).toHaveBeenLastCalledWith('/photos/new');
  });

  test('uploads every file and saves them together under one text', async () => {
    const view = await renderScreen(NewPhotoScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto(CAPTION, ' Salida al cerro ');
    await press('Compartir');
    expect(changingFiles()).toEqual([
      'storage.photos.upload("couple-1/new-1.jpg")',
      'storage.photos.upload("couple-1/new-2.jpg")',
      'storage.photos.upload("couple-1/new-3.jpg")',
      'rpc.share_photos({"target_couple_id":"couple-1","photo_ids":["new-1","new-2","new-3"],"photo_caption":"Salida al cerro","cover_width":1600,"cover_height":1200})',
    ]);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('a file that fails removes the ones already uploaded', async () => {
    failNext('storage.photos.upload("couple-1/new-3.jpg")');
    const view = await renderScreen(NewPhotoScreen);
    await press('Compartir');
    expect(changingFiles().slice(PHOTO_COUNT)).toEqual([
      'storage.photos.remove(["couple-1/new-1.jpg","couple-1/new-2.jpg"])',
    ]);
    expect(view.getByText(/No se pudieron subir las fotos/)).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe('a shared collage', () => {
  test('takes the place of one photo in the album', async () => {
    const view = await renderScreen(PhotosScreen);
    expect(view.outline('Salida al cerro')).toMatchSnapshot();
  });

  test('without text says how many photos it has', async () => {
    arrangeDatabase(({ photos }) => {
      photos[0].caption = null;
    });
    const view = await renderScreen(PhotosScreen);
    expect(view.getByLabelText('Collage de 3 fotos')).toBeOnTheScreen();
  });

  test('opens with all its photos in order', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-hill' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('shows in full screen the photo that was tapped', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-hill' });
    const shownBefore = view.outline().split('photo-hill-2.jpg').length;
    await press('Ver foto 2 de 3 en pantalla completa');
    expect(view.outline().split('photo-hill-2.jpg').length).toBeGreaterThan(shownBefore);
    await press('Cerrar foto');
    expect(view.queryByLabelText('Cerrar foto')).toBeNull();
  });

  test('keeps its photos after changing the text', async () => {
    const view = await renderScreen(PhotoScreen, { id: 'photo-hill' });
    await press('Editar descripción');
    await replaceText('Salida al cerro', 'Cerro Manquehue');
    await press('Guardar descripción');
    expect(view.getByLabelText('Ver foto 3 de 3 en pantalla completa')).toBeOnTheScreen();
  });

  test('downloads every photo and cleans the copies', async () => {
    await renderScreen(PhotoScreen, { id: 'photo-hill' });
    await press('Descargar fotos');
    expect(MediaLibrary.Asset.create).toHaveBeenCalledTimes(PHOTO_COUNT);
    expect(deleteFile).toHaveBeenCalledTimes(PHOTO_COUNT);
    expect(lastAlertText()).toMatch('Fotos guardadas');
  });

  test('is deleted with all its files', async () => {
    await renderScreen(PhotoScreen, { id: 'photo-hill' });
    await press('Eliminar collage');
    expect(lastAlertText()).toMatch('El collage se eliminará para los dos.');
    await pressAlertButton('Eliminar');
    await settle();
    expect(changingFiles()).toEqual([
      'storage.photos.remove(["couple-1/photo-hill.jpg","couple-1/photo-hill-2.jpg","couple-1/photo-hill-3.jpg"])',
      'photos.delete().eq("id", "photo-hill")',
    ]);
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
