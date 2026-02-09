import { Query } from 'appwrite';
import { APPWRITE_CONFIG, databases } from '../lib/appwrite';
import { Note } from '../types';
import { encryptionService } from './encryption';
import { offlineStorage } from './offlineStorage';

export const syncService = {
  async sync(userId: string, masterKey: string) {
    try {
      // 1. Get local notes
      const localNotes = await offlineStorage.getAllNotes(userId);
      const localDeleted = await offlineStorage.getDeletedNotes(userId);

      // 2. Fetch remote notes
      const response = await databases.listDocuments(
        APPWRITE_CONFIG.DATABASE_ID,
        APPWRITE_CONFIG.NOTES_COLLECTION_ID,
        [Query.equal('userId', userId)]
      );

      const remoteNotes = response.documents as unknown as (Note & { $id: string })[];

      // 3. Process remote notes (Update local)
      for (const remoteNote of remoteNotes) {
        const localMatched = localNotes.find(n => n.id === remoteNote.$id);
        
        // Decrypt remote content
        let decryptedContent = '';
        try {
            decryptedContent = encryptionService.decrypt(remoteNote.content, masterKey);
        } catch (e) {
            console.error("Failed to decrypt note", remoteNote.$id, e);
            continue; // Skip notes we can't decrypt
        }

        const remoteNoteDecrypted: Note = {
          id: remoteNote.$id,
          title: remoteNote.title,
          content: decryptedContent,
          createdAt: remoteNote.createdAt,
          updatedAt: remoteNote.updatedAt,
          isDeleted: remoteNote.isDeleted,
          version: remoteNote.version,
          userId: remoteNote.userId,
        };

        if (!localMatched || new Date(remoteNote.updatedAt) > new Date(localMatched.updatedAt)) {
          await offlineStorage.saveNote(remoteNoteDecrypted);
        }
      }

      // 4. Process local notes (Push to remote)
      for (const localNote of localNotes) {
        const remoteMatched = remoteNotes.find(n => n.$id === localNote.id);

        if (!remoteMatched || new Date(localNote.updatedAt) > new Date(remoteMatched.updatedAt)) {
          // Encrypt before pushing
          const encryptedContent = encryptionService.encrypt(localNote.content, masterKey);
          
          const payload = {
            title: localNote.title,
            content: encryptedContent,
            createdAt: localNote.createdAt,
            updatedAt: localNote.updatedAt,
            isDeleted: localNote.isDeleted,
            version: localNote.version,
            userId: localNote.userId,
          };

          if (!remoteMatched) {
            await databases.createDocument(
              APPWRITE_CONFIG.DATABASE_ID,
              APPWRITE_CONFIG.NOTES_COLLECTION_ID,
              localNote.id,
              payload
            );
          } else {
            await databases.updateDocument(
              APPWRITE_CONFIG.DATABASE_ID,
              APPWRITE_CONFIG.NOTES_COLLECTION_ID,
              localNote.id,
              payload
            );
          }
        }
      }

      // 5. Handle deletions
      for (const deletedNote of localDeleted) {
        try {
          await databases.deleteDocument(
            APPWRITE_CONFIG.DATABASE_ID,
            APPWRITE_CONFIG.NOTES_COLLECTION_ID,
            deletedNote.id
          );
          await offlineStorage.purgeDeletedNotes(deletedNote.id);
        } catch (e) {
          console.error("Deletion sync failed", e);
        }
      }

      return true;
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    }
  }
};
