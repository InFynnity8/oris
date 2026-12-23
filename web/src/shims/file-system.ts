/**
 * expo-file-system stand-in. The shared code only touches the file system on native
 * (audio on web uses blob URLs, PDFs use the web report override), so these are inert.
 */
export const Paths = { cache: 'cache://', document: 'document://' };

export class Directory {
  uri: string;
  exists = false;
  constructor(...parts: unknown[]) {
    this.uri = parts.map(String).join('/');
  }
  create(_options?: unknown) {
    void _options;
    this.exists = true;
  }
}

export class File {
  uri: string;
  exists = false;
  constructor(...parts: unknown[]) {
    this.uri = parts.map((p) => (typeof p === 'object' && p && 'uri' in p ? String((p as { uri: string }).uri) : String(p))).join('/');
  }
  create(_options?: unknown): void {
    void _options;
    throw new Error('File system is not available on the web.');
  }
  write(_data?: unknown): void {
    void _data;
    throw new Error('File system is not available on the web.');
  }
}
