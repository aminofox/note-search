import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Appbar, TextInput, Button, Chip, useTheme, Menu, Portal, Dialog, Text } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useApp } from '../../contexts/AppContext';
import { parseFile } from '../../lib/fileParser';
import { DEFAULT_TAG_COLORS } from '../../lib/types';

export default function NewNoteScreen() {
  const { folders, tags, createNote, createTag } = useApp();
  const router = useRouter();
  const { folderId: defaultFolderId } = useLocalSearchParams<{ folderId?: string }>();
  const theme = useTheme();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [folderId, setFolderId] = useState<string | null>(defaultFolderId ?? null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [folderMenu, setFolderMenu] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showNewTag, setShowNewTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Empty note', 'Please enter a title or content.');
      return;
    }
    setSaving(true);
    try {
      await createNote({
        title: title.trim() || 'Untitled',
        content: content.trim(),
        folderId,
        tags: selectedTags,
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleImportFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/plain',
          'text/markdown',
          'text/csv',
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/rtf',
          'text/rtf',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setImporting(true);
      const parsedContent = await parseFile(file.uri, file.name);
      setContent((prev) => (prev ? prev + '\n\n' + parsedContent : parsedContent));
      if (!title.trim()) {
        const nameWithoutExt = file.name.replace(/\.[^.]+$/, '');
        setTitle(nameWithoutExt);
      }
    } catch (e: any) {
      Alert.alert('Import failed', e.message);
    } finally {
      setImporting(false);
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    const color = DEFAULT_TAG_COLORS[tags.length % DEFAULT_TAG_COLORS.length];
    const tag = await createTag(newTagName.trim(), color);
    setSelectedTags((prev) => [...prev, tag.id]);
    setNewTagName('');
    setShowNewTag(false);
  };

  const selectedFolder = folders.find((f) => f.id === folderId);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={selectedFolder ? `New note in "${selectedFolder.name}"` : 'New Note'} />
        <Appbar.Action icon="file-import" onPress={handleImportFile} disabled={importing} />
        <Appbar.Action icon="check" onPress={handleSave} disabled={saving} />
      </Appbar.Header>

      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        <TextInput
          label="Title"
          value={title}
          onChangeText={setTitle}
          mode="outlined"
          style={styles.input}
        />

        {!defaultFolderId && (
        <View style={styles.row}>
          <Menu
            visible={folderMenu}
            onDismiss={() => setFolderMenu(false)}
            anchor={
              <Button
                mode="outlined"
                icon="folder"
                onPress={() => setFolderMenu(true)}
                style={styles.folderBtn}
              >
                {selectedFolder?.name ?? 'No folder'}
              </Button>
            }
          >
            <Menu.Item title="No folder" onPress={() => { setFolderId(null); setFolderMenu(false); }} />
            {folders.map((f) => (
              <Menu.Item
                key={f.id}
                title={f.name}
                leadingIcon={folderId === f.id ? 'check' : undefined}
                onPress={() => { setFolderId(f.id); setFolderMenu(false); }}
              />
            ))}
          </Menu>
        </View>
        )}

        <View style={styles.tagSection}>
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 6 }}>
            Tags
          </Text>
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
            <Chip icon="plus" onPress={() => setShowNewTag(true)} compact style={styles.tagChip}>
              New tag
            </Chip>
          </View>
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

        {importing && (
          <Text variant="bodySmall" style={{ textAlign: 'center', marginTop: 8, color: theme.colors.primary }}>
            Importing file...
          </Text>
        )}
      </ScrollView>

      <Portal>
        <Dialog visible={showNewTag} onDismiss={() => setShowNewTag(false)}>
          <Dialog.Title>New Tag</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Tag name" value={newTagName} onChangeText={setNewTagName} autoFocus />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowNewTag(false)}>Cancel</Button>
            <Button onPress={handleCreateTag}>Create</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1, padding: 16 },
  input: { marginBottom: 12 },
  contentInput: { minHeight: 300 },
  row: { marginBottom: 12 },
  folderBtn: { alignSelf: 'flex-start' },
  tagSection: { marginBottom: 12 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagChip: {},
});
