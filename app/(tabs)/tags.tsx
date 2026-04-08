import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Appbar, Text, List, IconButton, useTheme, Portal, Dialog, Button, TextInput, FAB } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { Tag, DEFAULT_TAG_COLORS } from '../../lib/types';

export default function TagsScreen() {
  const { tags, noteIndex, createTag, deleteTag } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [showNew, setShowNew] = useState(false);
  const [showDelete, setShowDelete] = useState<Tag | null>(null);
  const [newName, setNewName] = useState('');

  const getTagNoteCount = (tagId: string) => {
    return noteIndex.filter((n) => n.tags.includes(tagId)).length;
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const color = DEFAULT_TAG_COLORS[tags.length % DEFAULT_TAG_COLORS.length];
    await createTag(newName.trim(), color);
    setNewName('');
    setShowNew(false);
  };

  const handleDelete = async () => {
    if (!showDelete) return;
    await deleteTag(showDelete.id);
    setShowDelete(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Tags" />
      </Appbar.Header>

      <FlatList
        data={tags}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <List.Item
            title={`#${item.name}`}
            titleStyle={{ color: item.color, fontWeight: '600' }}
            description={`${getTagNoteCount(item.id)} notes`}
            left={() => (
              <View style={[styles.dot, { backgroundColor: item.color }]} />
            )}
            right={() => (
              <IconButton icon="delete-outline" onPress={() => setShowDelete(item)} />
            )}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
              No tags yet. Tap + to create one.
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
          <Dialog.Title>New Tag</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Tag name" value={newName} onChangeText={setNewName} autoFocus />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowNew(false)}>Cancel</Button>
            <Button onPress={handleCreate}>Create</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={!!showDelete} onDismiss={() => setShowDelete(null)}>
          <Dialog.Title>Delete Tag</Dialog.Title>
          <Dialog.Content>
            <Text>Delete tag "#{showDelete?.name}"? It will be removed from all notes.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDelete(null)}>Cancel</Button>
            <Button onPress={handleDelete} textColor={theme.colors.error}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  dot: { width: 12, height: 12, borderRadius: 6, alignSelf: 'center', marginLeft: 16 },
  empty: { alignItems: 'center', marginTop: 80 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
});
