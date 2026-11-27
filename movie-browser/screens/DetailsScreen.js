import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getMovieDetails } from '../api';
import { styles } from '../styles';

export default function DetailsScreen({ route }) {
  const { imdbID } = route.params;
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMovieDetails(imdbID).then((data) => {
      setMovie(data);
      setLoading(false);
    });
  }, [imdbID]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!movie) {
    return (
      <View style={styles.center}>
        <Text style={styles.helperText}>Помилка завантаження</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.detailsContainer}
      contentContainerStyle={{ paddingBottom: 90 }}
    >
      <View style={styles.topSection}>
        <Image
          source={{
            uri:
              movie.Poster !== 'N/A'
                ? movie.Poster
                : 'https://via.placeholder.com/150x220?text=No+Image',
          }}
          style={styles.posterLarge}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.mainTitle}>{movie.Title}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="star" size={18} color="#f5a623" />
            <Text style={styles.rating}>{movie.imdbRating}</Text>
          </View>
          <Text style={styles.grayText}>Рік: {movie.Year}</Text>
          <Text style={styles.grayText}>Час: {movie.Runtime}</Text>
          <Text style={styles.grayText}>Жанр: {movie.Genre}</Text>
        </View>
      </View>

      <Text style={styles.heading}>Сюжет</Text>
      <Text style={styles.paragraph}>{movie.Plot}</Text>

      <Text style={styles.heading}>Режисер</Text>
      <Text style={styles.paragraph}>{movie.Director}</Text>

      <Text style={styles.heading}>У ролях</Text>
      <Text style={styles.paragraph}>{movie.Actors}</Text>
    </ScrollView>
  );
}