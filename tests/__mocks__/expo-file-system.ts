export const deleteFile = jest.fn();

export const Paths = { cache: 'cache' };

export class File {
  static downloadFileAsync = jest.fn(async (_url: string, destination: File) => destination);

  readonly uri: string;

  readonly delete = deleteFile;

  constructor(...parts: string[]) {
    this.uri = parts.join('/');
  }

  async arrayBuffer() {
    return new ArrayBuffer(0);
  }
}
