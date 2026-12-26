export type StorageEngine = 'sqlite' | 'web-storage';

export type KeyValueStorage = {
  engine: StorageEngine;
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};
