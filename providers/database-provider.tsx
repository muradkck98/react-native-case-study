import { Suspense } from 'react';
import { ActivityIndicator, Platform } from 'react-native';

interface DatabaseProviderProps {
  children: React.ReactNode;
}

export default function DatabaseProvider(props: DatabaseProviderProps) {
  // For web platform, just render children without SQLiteProvider
  if (Platform.OS === 'web') {
    return <>{props.children}</>;
  }

  // Dynamic imports for native platforms only
  const { DATABASE_NAME, db } = require('@/db');
  const { useMigrations } = require('drizzle-orm/expo-sqlite/migrator');
  const { SQLiteProvider } = require('expo-sqlite');
  const migrations = require('../drizzle/migrations').default;

  // Skip migrations on web platform
  const { success, error } = db ? useMigrations(db, migrations) : { success: true, error: null };

  return (
    <Suspense fallback={<ActivityIndicator size="large" />}>
      <SQLiteProvider
        databaseName={DATABASE_NAME}
        options={{ enableChangeListener: true }}
        useSuspense>
        {props.children}
      </SQLiteProvider>
    </Suspense>
  );
}
