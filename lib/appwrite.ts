import { Account, Client, Databases, Storage } from 'appwrite';
import '../polyfills';

const client = new Client();

// Replace with your Appwrite endpoint and project ID
export const APPWRITE_CONFIG = {
  ENDPOINT: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  PROJECT_ID: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
  DATABASE_ID: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
  NOTES_COLLECTION_ID: 'notes',
  USER_COLLECTION_ID: 'users',
};

client
  .setEndpoint(APPWRITE_CONFIG.ENDPOINT)
  .setProject(APPWRITE_CONFIG.PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { client };

