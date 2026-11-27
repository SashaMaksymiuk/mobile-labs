import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { searchMovies } from '../api';
import { styles } from '../styles';

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState('Введіть назву фільму для пошуку');

  const handleSearch = async () => {
    Keyboard.dismiss();
    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg('');
    setPage(1);

    const data = await searchMovies(query.trim(), 1);
    setMovies(data.movies);
    setTotal(data.totalResults);

    if (data.movies.length === 0) {
      setErrorMsg('Фільмів не знайдено');
    }
    setLoading(false);
  };

  const loadMore = async () => {
    if (loadingMore || movies.length >= total) return;

    setLoadingMore(true);
    const nextPage = page + 1;
    const data = await searchMovies(query.trim(), nextPage);

    if (data.movies.length > 0) {
      setMovies([...movies, ...data.movies]);
      setPage(nextPage);
    }
    setLoadingMore(false);
  };

  const renderMovie = ({ item }) => (
    <TouchableOpacity
      style={styles.rowItem}
      onPress={() =>
        navigation.navigate('Details', {
          imdbID: item.imdbID,
          title: item.Title,
        })
      }
    >
      <Image
        source={{
          uri:
            item.Poster !== 'N/A'
              ? item.Poster
              : 'https://via.placeholder.com/100x150?text=No+Image',
        }}
        style={styles.posterSmall}
      />
      <View style={styles.itemTextContainer}>
        <Text style={styles.itemTitle}>{item.Title}</Text>
        <Text style={styles.itemSub}>
          {item.Year} ({item.Type})
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Пошук (напр. Batman)..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Знайти</Text>
        </TouchableOpacity>
      </View>

      {total > 0 && !loading && (
        <Text style={styles.resultsCount}>
          Показано {movies.length} з {total}
        </Text>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : movies.length > 0 ? (
        <FlatList
          data={movies}
          keyExtractor={(item, index) => item.imdbID + index}
          renderItem={renderMovie}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          contentContainerStyle={{ paddingBottom: 80 }}
          ListFooterComponent={
            loadingMore ? <ActivityIndicator size="small" /> : null
          }
        />
      ) : (
        <View style={styles.center}>
          <Text style={styles.helperText}>{errorMsg}</Text>
        </View>
      )}
    </View>
  );
}