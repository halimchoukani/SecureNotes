import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '../../lib/AuthContext';
import { useNoteStore } from '../../store/useNoteStore';

export default function NotesScreen() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { notes, isLoading, isSyncing, isOnline, loadNotes, sync, masterKey, setIsOnline } = useNoteStore();

  // Monitor network connectivity
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    } else if (user && !masterKey) {
      // Logged in but no key? Should probably go to a key entry screen or login
      router.replace('/login');
    }
  }, [user, authLoading, masterKey]);

  useEffect(() => {
    if (user && masterKey) {
      loadNotes();
    }
  }, [user, masterKey]);

  const renderNote = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.noteCard}
      onPress={() => router.push({ pathname: '/modal', params: { id: item.id } })}
    >
      <ThemedText type="defaultSemiBold" numberOfLines={1}>{item.title || 'Untitled'}</ThemedText>
      <ThemedText numberOfLines={2} style={styles.noteContent}>{item.content}</ThemedText>
      <ThemedText style={styles.noteDate}>
        {new Date(item.updatedAt).toLocaleDateString()}
      </ThemedText>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Notes</ThemedText>
        <View style={styles.headerRight}>
          {!isOnline && (
            <View style={styles.offlineBadge}>
              <ThemedText style={styles.offlineText}>Offline</ThemedText>
            </View>
          )}
          <TouchableOpacity onPress={() => sync()} disabled={isSyncing || !isOnline}>
            <Ionicons
              name={isSyncing ? "sync" : isOnline ? "cloud-done-outline" : "cloud-offline-outline"}
              size={24}
              color={!isOnline ? "#ff4444" : isSyncing ? "#4a90e2" : "#666"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={notes}
        renderItem={renderNote}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={sync} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <ThemedText>No notes yet. Create your first one!</ThemedText>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/modal')}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  offlineBadge: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  offlineText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  noteCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  noteContent: {
    opacity: 0.7,
    marginTop: 5,
    fontSize: 14,
  },
  noteDate: {
    fontSize: 10,
    opacity: 0.4,
    marginTop: 10,
    textAlign: 'right',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    backgroundColor: '#4a90e2',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  empty: {
    marginTop: 100,
    alignItems: 'center',
    opacity: 0.5,
  }
});
