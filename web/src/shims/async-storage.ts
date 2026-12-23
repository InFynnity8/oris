/** AsyncStorage on localStorage: all progress stays on this device and browser. */
const ls = () => (typeof window === 'undefined' ? null : window.localStorage);

const AsyncStorage = {
  async getItem(key: string) {
    return ls()?.getItem(key) ?? null;
  },
  async setItem(key: string, value: string) {
    ls()?.setItem(key, value);
  },
  async removeItem(key: string) {
    ls()?.removeItem(key);
  },
  async clear() {
    ls()?.clear();
  },
  async getAllKeys() {
    const s = ls();
    return s ? Object.keys(s) : [];
  },
};

export default AsyncStorage;
