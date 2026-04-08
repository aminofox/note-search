import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { Text, Divider, List, IconButton, Button, TextInput, Portal, Dialog, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useApp } from '../contexts/AppContext';
import { DEFAULT_FOLDER_COLORS } from '../lib/types';

export function DrawerContent(props: DrawerContentComponentProps) {
  const { folders, tags, createFolder } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    const color = DEFAULT_FOLDER_COLORS[folders.length % DEFAULT_FOLDER_COLORS.length];
    await createFolder(newFolderName.trim(), color);
    setNewFolderName('');
    setShowNewFolder(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.primaryContainer }]}>
        <Text variant="headlineSmall" style={{ color: theme.colors.onPrimaryContainer, fontWeight: 'bold' }}>
          NoteSearch
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onPrimaryContainer }}>
          Find anything, instantly
        </Text>
      </View>

      <ScrollView style={styles.scroll}>
        <List.Item
          title="All Notes"
          left={(p) => <List.Icon {...p} icon="note-multiple" />}
          onPress={() => {
            router.push('/');
            props.navigation.closeDrawer();
          }}
        />
        <List.Item
          title="Search"
          left={(p) => <List.Icon {...p} icon="magnify" />}
          onPress={() => {
            router.push('/search');
            props.navigation.closeDrawer();
          }}
        />

        <Divider style={styles.divider} />

        <View style={styles.sectionHeader}>
          <Text variant="labelLarge" style={{ color: theme.colors.primary }}>Folders</Text>
          <IconButton icon="plus" size={20} onPress={() => setShowNewFolder(true)} />
        </View>

        {folders.map((folder) => (
          <List.Item
            key={folder.id}
            title={folder.name}
            left={() => (
              <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
            )}
            onPress={() => {
              router.push(`/folder/${folder.id}`);
              props.navigation.closeDrawer();
            }}
          />
        ))}

        {folders.length === 0 && (
          <Text variant="bodySmall" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
            No folders yet
          </Text>
        )}

        <Divider style={styles.divider} />

        <View style={styles.sectionHeader}>
          <Text variant="labelLarge" style={{ color: theme.colors.primary }}>Tags</Text>
          <IconButton icon="tag-plus" size={20} onPress={() => {
            router.push('/tags');
            props.navigation.closeDrawer();
          }} />
        </View>

        {tags.map((tag) => (
          <List.Item
            key={tag.id}
            title={`#${tag.name}`}
            titleStyle={{ color: tag.color }}
            left={() => <View style={[styles.tagDot, { backgroundColor: tag.color }]} />}
          />
        ))}

        {tags.length === 0 && (
          <Text variant="bodySmall" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
            No tags yet
          </Text>
        )}
      </ScrollView>

      <Portal>
        <Dialog visible={showNewFolder} onDismiss={() => setShowNewFolder(false)}>
          <Dialog.Title>New Folder</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Folder name"
              value={newFolderName}
              onChangeText={setNewFolderName}
              autoFocus
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowNewFolder(false)}>Cancel</Button>
            <Button onPress={handleCreateFolder}>Create</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20 },
  scroll: { flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 4,
  },
  folderDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 16,
    alignSelf: 'center',
  },
  tagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 18,
    alignSelf: 'center',
  },
  divider: { marginVertical: 8 },
  emptyText: { paddingHorizontal: 16, paddingVertical: 8, fontStyle: 'italic' },
});
