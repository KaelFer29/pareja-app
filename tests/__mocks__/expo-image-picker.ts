type PickerResult = { canceled: boolean; assets: { uri: string; width: number; height: number }[] };

const PICKED: PickerResult = {
  canceled: false,
  assets: [{ uri: 'file://picked.jpg', width: 4000, height: 3000 }],
};

export const requestCameraPermissionsAsync = jest.fn(async () => ({ granted: true }));
export const requestMediaLibraryPermissionsAsync = jest.fn(async () => ({ granted: true }));
export const launchCameraAsync = jest.fn(async () => PICKED);
export const launchImageLibraryAsync = jest.fn(async () => PICKED);
