import { Stack } from 'expo-router';
import React from 'react';

import { ListsScreen } from '@/components/lists';

export default function Lists() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Lists',
          headerStyle: { backgroundColor: '#ffffff' },
          headerTintColor: '#1f2937',
        }}
      />
      <ListsScreen />
    </>
  );
}
