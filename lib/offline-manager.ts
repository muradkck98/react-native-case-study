import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

import { queryClient } from './query-client';

interface OfflineAction {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'task' | 'list';
  data: any;
  timestamp: number;
}

interface OfflineStorage {
  actions: OfflineAction[];
  lastSync: number;
}

const STORAGE_KEY = 'offline_actions';
const SYNC_TIMEOUT = 30000; // 30 seconds

class OfflineManager {
  private isOnline: boolean = true;
  private syncInProgress: boolean = false;
  private listeners: ((isOnline: boolean) => void)[] = [];

  constructor() {
    this.initializeNetworkListener();
  }

  private async initializeNetworkListener() {
    // Initial network state
    const state = await NetInfo.fetch();
    this.isOnline = state.isConnected ?? true;

    // Listen for network changes
    NetInfo.addEventListener((state) => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected ?? true;

      // Notify listeners
      this.listeners.forEach((listener) => listener(this.isOnline));

      // If we just came back online, sync pending actions
      if (!wasOnline && this.isOnline) {
        this.syncPendingActions();
      }
    });
  }

  public addListener(listener: (isOnline: boolean) => void) {
    this.listeners.push(listener);
  }

  public removeListener(listener: (isOnline: boolean) => void) {
    this.listeners = this.listeners.filter((l) => l !== listener);
  }

  public getNetworkStatus(): boolean {
    return this.isOnline;
  }

  public async queueAction(action: Omit<OfflineAction, 'id' | 'timestamp'>) {
    const offlineAction: OfflineAction = {
      ...action,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };

    try {
      const stored = await this.getStoredActions();
      stored.actions.push(offlineAction);
      await this.saveActions(stored);

      console.log('Queued offline action:', offlineAction);
    } catch (error) {
      console.error('Failed to queue offline action:', error);
    }
  }

  public async getPendingActions(): Promise<OfflineAction[]> {
    try {
      const stored = await this.getStoredActions();
      return stored.actions;
    } catch (error) {
      console.error('Failed to get pending actions:', error);
      return [];
    }
  }

  public async clearPendingActions() {
    try {
      const stored = await this.getStoredActions();
      stored.actions = [];
      stored.lastSync = Date.now();
      await this.saveActions(stored);
    } catch (error) {
      console.error('Failed to clear pending actions:', error);
    }
  }

  public async syncPendingActions(): Promise<boolean> {
    if (!this.isOnline || this.syncInProgress) {
      return false;
    }

    this.syncInProgress = true;

    try {
      const actions = await this.getPendingActions();

      if (actions.length === 0) {
        return true;
      }

      console.log(`Syncing ${actions.length} offline actions...`);

      // Sort actions by timestamp to maintain order
      const sortedActions = actions.sort((a, b) => a.timestamp - b.timestamp);

      // Process actions sequentially
      for (const action of sortedActions) {
        try {
          await this.executeAction(action);
        } catch (error) {
          console.error('Failed to sync action:', action, error);
          // Continue with other actions even if one fails
        }
      }

      // Clear all actions after successful sync
      await this.clearPendingActions();

      // Invalidate all queries to refresh data
      queryClient.invalidateQueries();

      console.log('Offline sync completed successfully');
      return true;
    } catch (error) {
      console.error('Offline sync failed:', error);
      return false;
    } finally {
      this.syncInProgress = false;
    }
  }

  private async executeAction(action: OfflineAction): Promise<void> {
    // Import queries dynamically to avoid circular dependencies
    const { createTask, updateTask, deleteTask } = await import('@/queries/tasks');
    const { createList, updateList, deleteList } = await import('@/queries/lists');

    switch (action.entity) {
      case 'task':
        switch (action.type) {
          case 'create':
            await createTask(action.data);
            break;
          case 'update':
            await updateTask(action.data.id, action.data);
            break;
          case 'delete':
            await deleteTask(action.data.id);
            break;
        }
        break;

      case 'list':
        switch (action.type) {
          case 'create':
            await createList(action.data.name);
            break;
          case 'update':
            await updateList(action.data.id, action.data.name);
            break;
          case 'delete':
            await deleteList(action.data.id);
            break;
        }
        break;

      default:
        throw new Error(`Unknown entity type: ${action.entity}`);
    }
  }

  private async getStoredActions(): Promise<OfflineStorage> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to get stored actions:', error);
    }

    return {
      actions: [],
      lastSync: 0,
    };
  }

  private async saveActions(storage: OfflineStorage) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
    } catch (error) {
      console.error('Failed to save actions:', error);
      throw error;
    }
  }

  public async getLastSyncTime(): Promise<number> {
    try {
      const stored = await this.getStoredActions();
      return stored.lastSync;
    } catch (error) {
      return 0;
    }
  }

  // Utility method to check if we should show offline indicator
  public shouldShowOfflineIndicator(): boolean {
    return !this.isOnline || this.syncInProgress;
  }

  // Force sync (useful for manual refresh)
  public async forcSync(): Promise<boolean> {
    if (!this.isOnline) {
      throw new Error('Cannot sync while offline');
    }

    return this.syncPendingActions();
  }
}

export const offlineManager = new OfflineManager();
