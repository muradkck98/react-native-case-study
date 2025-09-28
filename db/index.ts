import { Platform } from 'react-native';

export const DATABASE_NAME = 'tasks';

let db: any = null;

if (Platform.OS !== 'web') {
  // Dynamic import for native platforms only
  const { drizzle } = require('drizzle-orm/expo-sqlite');
  const { openDatabaseSync } = require('expo-sqlite');
  const expoDb = openDatabaseSync(DATABASE_NAME);
  db = drizzle(expoDb);
}

export { db };
