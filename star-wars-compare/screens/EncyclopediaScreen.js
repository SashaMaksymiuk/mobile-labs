import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { fetchCategoryData } from '../api';
import UnitImage from '../components/UnitImage';
import { styles } from '../styles';

const CATEGORIES = [
  { key: 'people', label: 'Персонажі' },
  { key: 'starships', label: 'Зорельоти' },
  { key: 'planets', label: 'Планети' },
];

export default function EncyclopediaScreen({ navigation }) {
  const [category, setCategory] = useState('people');
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const compareList = useSelector((state) => state.compareList);

  useEffect(() => {
    setLoading(true);
    setSearch('');
    fetchCategoryData(category)
      .then((list) => setItems(list))
      .finally(() => setLoading(false));
  }, [category]);

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const getSubtitle = (item) => {
    if (category === 'people') {
      return `${item.species || 'Human'} • ${item.homeworldName}`;
    }
    if (category === 'starships') {
      return `Клас: ${item.starship_class} • Екіпаж: ${item.crew}`;
    }
    return `Клімат: ${item.climate} • Діаметр: ${item.diameter} км`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabsRow}>
        {CATEGORIES.map((cat) => {
          const active = cat.key === category;
          return (
            <TouchableOpacity
              key={cat.key}
              style={[styles.catBtn, active && styles.catBtnActive]}
              onPress={() => setCategory(cat.key)}
            >
              <Text
                style={[styles.catBtnText, active && styles.catBtnTextActive]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Пошук за назвою (Luke, Falcon, Tatooine)..."
        value={search}
        onChangeText={setSearch}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#111" />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.uid}
          contentContainerStyle={{ paddingBottom: 70 }}
          renderItem={({ item }) => {
            const isSelected = compareList.some((c) => c.uid === item.uid);
            return (
              <TouchableOpacity
                style={styles.rowItem}
                onPress={() => navigation.navigate('Details', { unit: item })}
              >
                <UnitImage
                  uri={item.image}
                  category={item.category}
                  style={styles.avatarSmall}
                  fallbackBoxStyle={styles.iconBox}
                  iconSize={22}
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Text style={styles.itemSub}>{getSubtitle(item)}</Text>
                </View>
                {isSelected && (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color="#2ecc71"
                    style={{ marginRight: 6 }}
                  />
                )}
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Записів не знайдено</Text>
          }
        />
      )}
    </View>
  );
}