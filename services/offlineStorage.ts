import * as SQLite from 'expo-sqlite';
import { Note } from '../types';

const DB_NAME = 'secure_notes.db';

export const offlineStorage = {
  db: null as any,

  async init() {
    if (this.db) return;
    this.db = await SQLite.openDatabaseAsync(DB_NAME);
    
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT,
        content TEXT,
        createdAt TEXT,
        updatedAt TEXT,
        isDeleted INTEGER DEFAULT 0,
        version INTEGER DEFAULT 1,
        userId TEXT
      );
    `);
  },

  async getAllNotes(userId: string): Promise<Note[]> {
    await this.init();
    const result = await this.db.getAllAsync(
      'SELECT * FROM notes WHERE userId = ? AND isDeleted = 0 ORDER BY updatedAt DESC',
      [userId]
    );
    return result.map((row: any) => ({
      ...row,
      isDeleted: !!row.isDeleted,
    }));
  },

  async saveNote(note: Note): Promise<void> {
    await this.init();
    await this.db.runAsync(
      `INSERT OR REPLACE INTO notes (id, title, content, createdAt, updatedAt, isDeleted, version, userId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        note.id,
        note.title,
        note.content,
        note.createdAt,
        note.updatedAt,
        note.isDeleted ? 1 : 0,
        note.version,
        note.userId
      ]
    );
  },

  async deleteNote(id: string): Promise<void> {
    await this.init();
    // Soft delete for sync purposes
    await this.db.runAsync(
      'UPDATE notes SET isDeleted = 1, updatedAt = ? WHERE id = ?',
      [new Date().toISOString(), id]
    );
  },

  async getDeletedNotes(userId: string): Promise<Note[]> {
    await this.init();
    const result = await this.db.getAllAsync(
      'SELECT * FROM notes WHERE userId = ? AND isDeleted = 1',
      [userId]
    );
    return result.map((row: any) => ({
      ...row,
      isDeleted: !!row.isDeleted,
    }));
  },

  async purgeDeletedNotes(id: string): Promise<void> {
    await this.init();
    await this.db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
  }
};
