import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

import { useOffline } from '@/hooks/useOffline';

export const OfflineIndicator: React.FC = () => {
  const { isOnline, pendingActions, isSyncing, syncNow } = useOffline();

  if (isOnline && pendingActions === 0) {
    return null;
  }

  const handleSync = async () => {
    if (isOnline && !isSyncing) {
      try {
        await syncNow();
      } catch (error) {
        console.error('Manual sync failed:', error);
      }
    }
  };

  if (!isOnline) {
    return (
      <View className="bg-orange-500 px-4 py-2">
        <View className="flex-row items-center justify-center">
          <Ionicons name="cloud-offline" size={16} color="#ffffff" style={{ marginRight: 8 }} />
          <Text className="text-sm font-medium text-white">
            You're offline. Changes will sync when connected.
          </Text>
        </View>
        {pendingActions > 0 && (
          <Text className="mt-1 text-center text-xs text-orange-100">
            {pendingActions} action{pendingActions > 1 ? 's' : ''} pending
          </Text>
        )}
      </View>
    );
  }

  if (pendingActions > 0) {
    return (
      <TouchableOpacity
        onPress={handleSync}
        className="bg-blue-500 px-4 py-2"
        activeOpacity={0.8}
        disabled={isSyncing}>
        <View className="flex-row items-center justify-center">
          <Ionicons
            name={isSyncing ? 'sync' : 'cloud-upload'}
            size={16}
            color="#ffffff"
            style={{ marginRight: 8 }}
          />
          <Text className="text-sm font-medium text-white">
            {isSyncing
              ? 'Syncing...'
              : `Tap to sync ${pendingActions} pending change${pendingActions > 1 ? 's' : ''}`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return null;
};
