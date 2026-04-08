import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Appbar, Text, List, useTheme, Portal, Dialog, Button, TextInput, FAB } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { Folder, DEFAULT_FOLDER_COLORS } from '../../lib/types';

export default function FoldersScreen() {
  const { folders, noteIndex, createFolder } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');

  const getFolderNoteCount = (folderId: string) =>
    noteIndex.filter((n) => n.folderId === folderId).length;

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const color = DEFAULT_FOLDER_COLORS[folders.length % DEFAULT_FOLDER_COLORS.length];
    await createFolder(newName.trim(), color);
    setNewName('');
    setShowNew(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.Content title="Folders" />
      </Appbar.Header>

      <FlatList
        data={folders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: { item: Folder }) => (
          <List.Item
            title={item.name}
            titleStyle={{ fontWeight: '600' }}
            description={`${getFolderNoteCount(item.id)} notes`}
            left={() => (
              <View style={[styles.dot, { backgroundColor: item.color }]} />
            )}
            onPress={() => router.push(`/folder/${item.id}`)}
            right={(p) => <List.Icon {...p} icon="chevron-right" />}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
              No folders yet. Tap + to create one.
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color={theme.colors.onPrimary}
        onPress={() => setShowNew(true)}
      />

      <Portal>
        <Dialog visible={showNew} onDismiss={() => setShowNew(false)}>
          <Dialog.Title>New Folder</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Folder name" value={newName} onChangeText={setNewName} autoFocus />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowNew(false)}>Cancel</Button>
            <Button onPress={handleCreate}>Create</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  dot: { width: 14, height: 14, borderRadius: 7, alignSelf: 'center', marginLeft: 16 },
  empty: { alignItems: 'center', marginTop: 80 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
});
