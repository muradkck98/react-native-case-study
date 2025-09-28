import { useState, useEffect } from 'react';

import { offlineManager } from '@/lib/offline-manager';

export const useOffline = () => {
  const [isOnline, setIsOnline] = useState(offlineManager.getNetworkStatus());
  const [pendingActions, setPendingActions] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const updateNetworkStatus = (online: boolean) => {
      setIsOnline(online);
    };

    offlineManager.addListener(updateNetworkStatus);

    // Get initial pending actions count
    const updatePendingActions = async () => {
      const actions = await offlineManager.getPendingActions();
      setPendingActions(actions.length);
    };

    updatePendingActions();

    return () => {
      offlineManager.removeListener(updateNetworkStatus);
    };
  }, []);

  const syncNow = async () => {
    if (!isOnline) {
      throw new Error('Cannot sync while offline');
    }

    setIsSyncing(true);
    try {
      const success = await offlineManager.forcSync();
      if (success) {
        setPendingActions(0);
      }
      return success;
    } finally {
      setIsSyncing(false);
    }
  };

  const queueAction = async (action: {
    type: 'create' | 'update' | 'delete';
    entity: 'task' | 'list';
    data: any;
  }) => {
    await offlineManager.queueAction(action);
    const actions = await offlineManager.getPendingActions();
    setPendingActions(actions.length);
  };

  return {
    isOnline,
    pendingActions,
    isSyncing,
    syncNow,
    queueAction,
    shouldShowOfflineIndicator: !isOnline || isSyncing,
  };
};
