export interface Note {
  id: string;
  title: string;
  content: string; // This will be encrypted in the database/cloud
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  version: number;
  userId: string;
}

export interface SyncStatus {
  lastSyncedAt: string | null;
  isSyncing: boolean;
}
