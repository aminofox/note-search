import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Appbar, Searchbar, Text, Card, useTheme, SegmentedButtons } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { SearchResult, MatchedParagraph } from '../../lib/types';
import { HighlightedText } from '../../components/HighlightedText';

export default function SearchScreen() {
  const { searchQuery, setSearchQuery, searchResults, folders } = useApp();
  const router = useRouter();
  const theme = useTheme();
  const [viewMode, setViewMode] = useState<string>('paragraph');

  const getFolderName = (folderId: string | null) => {
    if (!folderId) return null;
    return folders.find((f) => f.id === folderId)?.name;
  };

  const renderResult = ({ item }: { item: SearchResult }) => {
    const folderName = getFolderName(item.folderId);
    return (
      <Card style={styles.card} onPress={() => router.push(`/note/${item.noteId}`)}>
        <Card.Content>
          <View style={styles.resultHeader}>
            <Text variant="titleMedium" numberOfLines={1} style={{ flex: 1 }}>
              {item.noteTitle || 'Untitled'}
            </Text>
            <Text variant="labelSmall" style={{ color: theme.colors.primary }}>
              {item.matchCount} match{item.matchCount > 1 ? 'es' : ''}
            </Text>
          </View>
          {folderName && (
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
              📁 {folderName}
            </Text>
          )}
          {viewMode === 'paragraph' && item.matchedParagraphs.slice(0, 3).map((para: MatchedParagraph, idx: number) => (
            <View key={idx} style={[styles.paragraph, { borderLeftColor: theme.colors.primary }]}>
              <HighlightedText
                text={para.text}
                ranges={para.highlightRanges}
                highlightColor={theme.colors.primaryContainer}
              />
            </View>
          ))}
          {viewMode === 'paragraph' && item.matchedParagraphs.length > 3 && (
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
              +{item.matchedParagraphs.length - 3} more paragraphs...
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.Content title="Search" />
      </Appbar.Header>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Enter keywords..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchbar}
        />
      </View>

      <View style={styles.modeContainer}>
        <SegmentedButtons
          value={viewMode}
          onValueChange={setViewMode}
          buttons={[
            { value: 'paragraph', label: 'Paragraphs', icon: 'text-short' },
            { value: 'note', label: 'Full Notes', icon: 'text-long' },
          ]}
          density="small"
        />
      </View>

      {searchQuery.trim() ? (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.noteId}
          renderItem={renderResult}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
                No results for "{searchQuery}"
              </Text>
            </View>
          }
        />
      ) : (
        <View style={styles.empty}>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Type keywords to search across all notes
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: { paddingHorizontal: 16, paddingBottom: 8 },
  searchbar: { elevation: 1 },
  modeContainer: { paddingHorizontal: 16, paddingBottom: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { marginBottom: 10 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paragraph: { borderLeftWidth: 3, paddingLeft: 10, marginTop: 8, paddingVertical: 4 },
  empty: { alignItems: 'center', marginTop: 80 },
});
