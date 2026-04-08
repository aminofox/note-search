import React, { useMemo, useState } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { Appbar, Text, Card, Chip, useTheme, Portal, Dialog, Button, TextInput, FAB } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { NoteIndex } from '../../lib/types';
import { formatDate } from '../../lib/locale';

export default function FolderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { noteIndex, folders, tags, updateFolder, deleteFolder } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [editName, setEditName] = useState('');

  const folder = folders.find((f) => f.id === id);
  const notesInFolder = useMemo(
    () => noteIndex.filter((n) => n.folderId === id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [noteIndex, id]
  );

  const handleEditFolder = async () => {
    if (!id || !editName.trim()) return;
    await updateFolder(id, { name: editName.trim() });
    setShowEdit(false);
  };

  const handleDeleteFolder = async () => {
    if (!id) return;
    await deleteFolder(id);
    setShowDelete(false);
    router.back();
  };

  const getTagName = (tagId: string) => tags.find((t) => t.id === tagId);

  const renderNoteItem = ({ item }: { item: NoteIndex }) => (
    <Card style={styles.card} onPress={() => router.push(`/note/${item.id}`)}>
      <Card.Content>
        <Text variant="titleMedium" numberOfLines={1}>{item.title || 'Untitled'}</Text>
        <View style={styles.meta}>
          {item.tags.slice(0, 3).map((tagId) => {
            const tag = getTagName(tagId);
            if (!tag) return null;
            return (
              <Chip key={tagId} compact textStyle={{ fontSize: 11, color: tag.color }} style={styles.chip}>
                #{tag.name}
              </Chip>
            );
          })}
        </View>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {formatDate(item.updatedAt)}
        </Text>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={folder?.name ?? 'Folder'} />
        <Appbar.Action
          icon="pencil"
          onPress={() => {
            setEditName(folder?.name ?? '');
            setShowEdit(true);
          }}
        />
        <Appbar.Action icon="delete" onPress={() => setShowDelete(true)} />
      </Appbar.Header>

      <FlatList
        data={notesInFolder}
        keyExtractor={(item) => item.id}
        renderItem={renderNoteItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
              No notes in this folder
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 6 }}>
              Tap + to create one
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color={theme.colors.onPrimary}
        onPress={() => router.push({ pathname: '/note/new', params: { folderId: id } })}
      />

      <Portal>
        <Dialog visible={showEdit} onDismiss={() => setShowEdit(false)}>
          <Dialog.Title>Rename Folder</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Folder name" value={editName} onChangeText={setEditName} autoFocus />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowEdit(false)}>Cancel</Button>
            <Button onPress={handleEditFolder}>Save</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={showDelete} onDismiss={() => setShowDelete(false)}>
          <Dialog.Title>Delete Folder</Dialog.Title>
          <Dialog.Content>
            <Text>Delete "{folder?.name}"? Notes will be moved to Uncategorized.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDelete(false)}>Cancel</Button>
            <Button onPress={handleDeleteFolder} textColor={theme.colors.error}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { marginBottom: 8 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6, marginBottom: 4 },
  chip: { height: 'auto' as any },
  empty: { alignItems: 'center', marginTop: 80 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
});
