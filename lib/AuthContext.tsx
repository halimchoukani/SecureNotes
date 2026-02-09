import { ID, Models } from 'appwrite';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { account } from '../lib/appwrite';
import '../polyfills';
import { encryptionService } from '../services/encryption';
import { useNoteStore } from '../store/useNoteStore';

interface AuthContextType {
    user: Models.User<Models.Preferences> | null;
    isLoading: boolean;
    login: (email: string, password: string, masterPassword: string) => Promise<void>;
    register: (email: string, password: string, masterPassword: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { setUserId, setMasterKey } = useNoteStore();

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const currentUser = await account.get();
            setUser(currentUser);
            setUserId(currentUser.$id);

            // Try to recover master key from secure storage
            const savedKey = await encryptionService.getMasterKey();
            if (savedKey) {
                setMasterKey(savedKey);
            }
        } catch (error) {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string, masterPassword: string) => {
        await account.createEmailPasswordSession(email, password);
        const currentUser = await account.get();
        setUser(currentUser);
        setUserId(currentUser.$id);

        // For E2EE, we derive the key from master password and salt
        // In a real app, you'd fetch the salt from user preferences or a separate doc
        const salt = currentUser.prefs.salt || 'default_salt_change_me';
        const key = await encryptionService.deriveKey(masterPassword, salt);
        await encryptionService.setMasterKey(key);
        setMasterKey(key);
    };

    const register = async (email: string, password: string, masterPassword: string) => {
        const userId = ID.unique();
        await account.create(userId, email, password);
        await login(email, password, masterPassword);

        // Set salt in user prefs
        const salt = encryptionService.generateSalt();
        await account.updatePrefs({ salt });
        console.log("Salt : ", salt);
        // Re-derive key with new salt
        const key = await encryptionService.deriveKey(masterPassword, salt);
        await encryptionService.setMasterKey(key);
        console.log("Key : ", key);

        setMasterKey(key);
    };

    const logout = async () => {
        await account.deleteSession('current');
        await encryptionService.clearMasterKey();
        setUser(null);
        setUserId(null);
        setMasterKey(null);
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
