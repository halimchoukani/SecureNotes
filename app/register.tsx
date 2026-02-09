import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../lib/AuthContext';

export default function RegisterScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [masterPassword, setMasterPassword] = useState('');
    const [confirmMaster, setConfirmMaster] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const router = useRouter();

    const handleRegister = async () => {
        if (!email || !password || !masterPassword) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (masterPassword !== confirmMaster) {
            Alert.alert('Error', 'Master passwords do not match');
            return;
        }

        if (masterPassword.length < 8) {
            Alert.alert('Error', 'Master password must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            await register(email, password, masterPassword);
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message || 'Error creating account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll}>
                <ThemedText type="title" style={styles.title}>Create Vault</ThemedText>
                <ThemedText style={styles.subtitle}>Setup your secure account and encryption key</ThemedText>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#666"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Account Password"
                    placeholderTextColor="#666"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <View style={styles.divider} />

                <ThemedText style={styles.sectionTitle}>End-to-End Encryption</ThemedText>
                <ThemedText style={styles.infoText}>
                    This password is never sent to the server. It is used to encrypt your notes locally.
                    If you lose it, your notes cannot be recovered.
                </ThemedText>

                <TextInput
                    style={[styles.input, styles.masterInput]}
                    placeholder="New Master Password"
                    placeholderTextColor="#666"
                    value={masterPassword}
                    onChangeText={setMasterPassword}
                    secureTextEntry
                />

                <TextInput
                    style={[styles.input, styles.masterInput]}
                    placeholder="Confirm Master Password"
                    placeholderTextColor="#666"
                    value={confirmMaster}
                    onChangeText={setConfirmMaster}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleRegister}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Create Account</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.linkText}>Already have an account? Sign In</Text>
                </TouchableOpacity>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scroll: {
        padding: 20,
        justifyContent: 'center',
        flexGrow: 1,
    },
    title: {
        textAlign: 'center',
        marginBottom: 10,
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 30,
        opacity: 0.7,
    },
    sectionTitle: {
        fontWeight: 'bold',
        marginBottom: 5,
        fontSize: 18,
    },
    infoText: {
        fontSize: 12,
        opacity: 0.6,
        marginBottom: 15,
        lineHeight: 18,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 15,
        color: '#fff',
        backgroundColor: '#1a1a1a',
    },
    masterInput: {
        borderColor: '#4a90e2',
        borderWidth: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#333',
        marginVertical: 20,
    },
    button: {
        backgroundColor: '#4a90e2',
        height: 50,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    linkText: {
        color: '#4a90e2',
        textAlign: 'center',
    },
});
