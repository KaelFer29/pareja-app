export const SaveFormat = { JPEG: 'jpeg' };

export const resize = jest.fn();

export const ImageManipulator = {
  manipulate: (uri: string) => ({
    resize,
    renderAsync: async () => ({
      saveAsync: async () => ({ uri: `${uri}.compressed`, width: 1600, height: 1200 }),
    }),
  }),
};
