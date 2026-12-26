/**
 * Web stub: keeps `expo-sqlite` completely out of web bundles.
 * Feature drivers use browser localStorage / AsyncStorage on web.
 */
export async function getDatabase(): Promise<never> {
  throw new Error('SQLite is not used on web. Use the platform storage driver.');
}
