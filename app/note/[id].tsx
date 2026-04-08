import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Appbar, TextInput, Button, Chip, useTheme, Menu, Portal, Dialog, Text, ActivityIndicator } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { Note } from '../../lib/types';
import * as Storage from '../../lib/storage';
import { formatDate } from '../../lib/locale';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { folders, tags, updateNote, deleteNote, refreshData } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [folderMenu, setFolderMenu] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    loadNote();
  }, [id]);

  const loadNote = async () => {
    if (!id) return;
    setLoading(true);
    const n = await Storage.getNote(id);
    if (n) {
      setNote(n);
      setTitle(n.title);
      setContent(n.content);
      setFolderId(n.folderId);
      setSelectedTags(n.tags);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await updateNote(id, {
        title: title.trim() || 'Untitled',
        content: content.trim(),
        folderId,
        tags: selectedTags,
      });
      setEditing(false);
      await loadNote();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    await deleteNote(id);
    router.back();
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const selectedFolder = folders.find((f) => f.id === folderId);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!note) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Appbar.Header>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Not Found" />
        </Appbar.Header>
        <Text variant="bodyLarge">Note not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={editing ? 'Editing' : note.title || 'Untitled'} />
        {editing ? (
          <>
            <Appbar.Action icon="close" onPress={() => { setEditing(false); setTitle(note.title); setContent(note.content); setFolderId(note.folderId); setSelectedTags(note.tags); }} />
            <Appbar.Action icon="check" onPress={handleSave} disabled={saving} />
          </>
        ) : (
          <>
            <Appbar.Action icon="pencil" onPress={() => setEditing(true)} />
            <Appbar.Action icon="delete" onPress={() => setShowDeleteDialog(true)} />
          </>
        )}
      </Appbar.Header>

      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        {editing ? (
          <>
            <TextInput
              label="Title"
              value={title}
              onChangeText={setTitle}
              mode="outlined"
              style={styles.input}
            />

            <View style={styles.row}>
              <Menu
                visible={folderMenu}
                onDismiss={() => setFolderMenu(false)}
                anchor={
                  <Button mode="outlined" icon="folder" onPress={() => setFolderMenu(true)} style={styles.folderBtn}>
                    {selectedFolder?.name ?? 'No folder'}
                  </Button>
                }
              >
                <Menu.Item title="No folder" onPress={() => { setFolderId(null); setFolderMenu(false); }} />
                {folders.map((f) => (
                  <Menu.Item key={f.id} title={f.name} onPress={() => { setFolderId(f.id); setFolderMenu(false); }} />
                ))}
              </Menu>
            </View>

            <View style={styles.tagRow}>
              {tags.map((tag) => (
                <Chip
                  key={tag.id}
                  selected={selectedTags.includes(tag.id)}
                  onPress={() => toggleTag(tag.id)}
                  compact
                  style={styles.tagChip}
                >
                  #{tag.name}
                </Chip>
              ))}
            </View>

            <TextInput
              label="Content"
              value={content}
              onChangeText={setContent}
              mode="outlined"
              multiline
              numberOfLines={20}
              style={[styles.input, styles.contentInput]}
            />
          </>
        ) : (
          <>
            <Text variant="headlineMedium" style={{ marginBottom: 8 }}>{note.title || 'Untitled'}</Text>

            <View style={styles.metaRow}>
              {selectedFolder && (
                <Chip icon="folder" compact style={styles.tagChip}>{selectedFolder.name}</Chip>
              )}
              {note.tags.map((tagId) => {
                const tag = tags.find((t) => t.id === tagId);
                if (!tag) return null;
                return (
                  <Chip key={tagId} compact style={styles.tagChip} textStyle={{ color: tag.color }}>
                    #{tag.name}
                  </Chip>
                );
              })}
            </View>

            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
              {formatDate(note.createdAt)} · Updated {formatDate(note.updatedAt)}
            </Text>

            {note.sourceFile && (
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
                Imported from: {note.sourceFile}
              </Text>
            )}

            <Text variant="bodyLarge" style={{ lineHeight: 24 }}>{note.content}</Text>
          </>
        )}
      </ScrollView>

      <Portal>
        <Dialog visible={showDeleteDialog} onDismiss={() => setShowDeleteDialog(false)}>
          <Dialog.Title>Delete Note</Dialog.Title>
          <Dialog.Content>
            <Text>Are you sure you want to delete "{note.title}"? This cannot be undone.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button onPress={handleDelete} textColor={theme.colors.error}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1, padding: 16 },
  input: { marginBottom: 12 },
  contentInput: { minHeight: 300 },
  row: { marginBottom: 12 },
  folderBtn: { alignSelf: 'flex-start' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  tagChip: {},
});
