import React, { useState, useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Appbar, Searchbar, FAB, Text, Card, Chip, useTheme, ActivityIndicator, Menu } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { NoteIndex } from '../../lib/types';
import { formatDate } from '../../lib/locale';

export default function HomeScreen() {
  const { noteIndex, folders, tags, loading, searchQuery, setSearchQuery, searchResults } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const isSearching = searchQuery.trim().length > 0;

  const filteredNotes = useMemo(() => {
    let list = [...noteIndex];
    if (filterTag) {
      list = list.filter((n) => n.tags.includes(filterTag));
    }
    list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return list;
  }, [noteIndex, filterTag]);

  const getFolderName = (folderId: string | null) => {
    if (!folderId) return null;
    return folders.find((f) => f.id === folderId)?.name;
  };

  const getTagName = (tagId: string) => tags.find((t) => t.id === tagId);

  const renderNoteItem = ({ item }: { item: NoteIndex }) => {
    const folderName = getFolderName(item.folderId);
    return (
      <Card style={styles.card} onPress={() => router.push(`/note/${item.id}`)}>
        <Card.Content>
          <Text variant="titleMedium" numberOfLines={1}>{item.title || 'Untitled'}</Text>
          <View style={styles.meta}>
            {folderName && (
              <Chip icon="folder" compact textStyle={styles.chipText} style={styles.chip}>
                {folderName}
              </Chip>
            )}
            {item.tags.slice(0, 3).map((tagId) => {
              const tag = getTagName(tagId);
              if (!tag) return null;
              return (
                <Chip key={tagId} compact textStyle={[styles.chipText, { color: tag.color }]} style={styles.chip}>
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
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.Content title="NoteSearch" />
      </Appbar.Header>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search all notes..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchbar}
          onSubmitEditing={() => {
            if (searchQuery.trim()) router.push('/(tabs)/search');
          }}
        />
      </View>

      {tags.length > 0 && (
        <View style={styles.tagFilter}>
          <Chip selected={filterTag === null} onPress={() => setFilterTag(null)} compact>All</Chip>
          {tags.map((tag) => (
            <Chip
              key={tag.id}
              selected={filterTag === tag.id}
              onPress={() => setFilterTag(filterTag === tag.id ? null : tag.id)}
              compact
            >
              #{tag.name}
            </Chip>
          ))}
        </View>
      )}

      {isSearching && searchResults.length > 0 && (
        <Card style={styles.searchHint} onPress={() => router.push('/(tabs)/search')}>
          <Card.Content>
            <Text variant="bodyMedium" style={{ color: theme.colors.primary }}>
              Found {searchResults.length} note(s) for "{searchQuery}" — Tap to see results
            </Text>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={renderNoteItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="headlineMedium" style={{ color: theme.colors.onSurfaceVariant }}>No notes yet</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 8 }}>
              Tap + to create your first note
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color={theme.colors.onPrimary}
        onPress={() => router.push('/note/new')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchContainer: { paddingHorizontal: 16, paddingBottom: 8 },
  searchbar: { elevation: 1 },
  tagFilter: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingBottom: 8, gap: 6 },
  searchHint: { marginHorizontal: 16, marginBottom: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 80 },
  card: { marginBottom: 8 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6, marginBottom: 4 },
  chip: { height: 'auto' as any },
  chipText: { fontSize: 11, lineHeight: 16 },
  empty: { alignItems: 'center', marginTop: 100 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
});
