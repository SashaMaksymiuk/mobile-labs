import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { toggleCompare, clearCompare } from '../redux/actions';
import UnitImage from '../components/UnitImage';
import { styles } from '../styles';

const parseNumeric = (val) => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return val;
  const cleaned = String(val).replace(/,/g, '').split('-')[0];
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
};

const formatList = (arr) =>
  Array.isArray(arr) && arr.length > 0 ? arr.join(', ') : '—';

export default function CompareScreen() {
  const compareList = useSelector((state) => state.compareList);
  const dispatch = useDispatch();

  if (compareList.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="stats-chart-outline"
          size={48}
          color="#ccc"
          style={{ marginBottom: 12 }}
        />
        <Text style={styles.emptyText}>
          Список порівняння порожній.{'\n'}Відкрийте 2 або 3 об'єкти однієї
          категорії в енциклопедії та натисніть «Додати до порівняння»!
        </Text>
      </View>
    );
  }

  const category = compareList[0].category;

  const getMetrics = () => {
    if (category === 'people') {
      return [
        { key: 'heightCm', label: 'Зріст (см)', mode: 'max' },
        { key: 'massKg', label: 'Маса (кг)', mode: 'max' },
        {
          key: 'affiliationsCount',
          label: 'Кількість фракцій',
          mode: 'max',
          getValue: (u) =>
            Array.isArray(u.affiliations) ? u.affiliations.length : 0,
        },
        {
          key: 'mastersCount',
          label: 'Кількість вчителів',
          mode: 'max',
          getValue: (u) => (Array.isArray(u.masters) ? u.masters.length : 0),
        },
        { key: 'species', label: 'Вид', mode: 'none' },
        { key: 'homeworldName', label: 'Рідна планета', mode: 'none' },
        { key: 'birthYear', label: 'Рік народження', mode: 'none' },
        { key: 'bornLocation', label: 'Місце народження', mode: 'none' },
        {
          key: 'cybernetics',
          label: 'Кібернетика',
          mode: 'none',
          getValue: (u) => formatList(u.cybernetics),
        },
        {
          key: 'affiliations',
          label: 'Фракції та ордени',
          mode: 'none',
          getValue: (u) => formatList(u.affiliations),
        },
      ];
    }

    if (category === 'starships') {
      return [
        { key: 'cost_in_credits', label: 'Вартість (кредити)', mode: 'max' },
        { key: 'length', label: 'Довжина (м)', mode: 'max' },
        {
          key: 'max_atmosphering_speed',
          label: 'Макс. швидкість в атм.',
          mode: 'max',
        },
        { key: 'MGLT', label: 'Швидкість MGLT', mode: 'max' },
        { key: 'crew', label: 'Екіпаж', mode: 'max' },
        { key: 'passengers', label: 'Пасажири', mode: 'max' },
        { key: 'cargo_capacity', label: 'Вантажопідйомність (кг)', mode: 'max' },
        {
          key: 'hyperdrive_rating',
          label: 'Клас гіпердвигуна (менше = швидше)',
          mode: 'min',
        },
        { key: 'consumables', label: 'Автономність', mode: 'none' },
        { key: 'starship_class', label: 'Клас корабля', mode: 'none' },
        { key: 'manufacturer', label: 'Виробник', mode: 'none' },
      ];
    }

    return [
      { key: 'diameter', label: 'Діаметр (км)', mode: 'max' },
      { key: 'population', label: 'Населення', mode: 'max' },
      { key: 'surface_water', label: 'Поверхневі води (%)', mode: 'max' },
      { key: 'rotation_period', label: 'Тривалість доби (год)', mode: 'none' },
      { key: 'orbital_period', label: 'Орбітальний рік (днів)', mode: 'none' },
      { key: 'gravity', label: 'Гравітація', mode: 'none' },
      { key: 'climate', label: 'Клімат', mode: 'none' },
      { key: 'terrain', label: 'Місцевість', mode: 'none' },
    ];
  };

  const findBestIndices = (metric) => {
    if (metric.mode === 'none' || compareList.length < 2) return [];

    const nums = compareList.map((unit) => {
      const raw = metric.getValue ? metric.getValue(unit) : unit[metric.key];
      return parseNumeric(raw);
    });

    const validNums = nums.filter((n) => n !== null);
    if (validNums.length < 2) return [];

    const target =
      metric.mode === 'max' ? Math.max(...validNums) : Math.min(...validNums);

    if (validNums.every((n) => n === target)) return [];

    return nums
      .map((val, idx) => (val === target ? idx : -1))
      .filter((idx) => idx !== -1);
  };

  return (
    <ScrollView
      style={styles.detailsScroll}
      contentContainerStyle={{ paddingBottom: 90 }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 14, color: '#666' }}>
          Обрано: {compareList.length} із 3 
        </Text>
        <TouchableOpacity onPress={() => dispatch(clearCompare())}>
          <Text style={{ color: '#e74c3c', fontWeight: 'bold', fontSize: 14 }}>
            Очистити
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.compareHeaderRow}>
        {compareList.map((unit) => (
          <View key={unit.uid} style={styles.compareColHeader}>
            <UnitImage
              uri={unit.image}
              category={unit.category}
              style={styles.avatarCompare}
              fallbackBoxStyle={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#222',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 6,
              }}
              iconSize={26}
              iconColor="#FFE81F"
            />
            <Text style={styles.compareColTitle} numberOfLines={2}>
              {unit.name}
            </Text>
            <TouchableOpacity onPress={() => dispatch(toggleCompare(unit))}>
              <Ionicons name="close-circle" size={20} color="#ff6b6b" />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {compareList.length === 1 && (
        <Text
          style={{
            textAlign: 'center',
            color: '#007AFF',
            marginBottom: 12,
            fontSize: 14,
          }}
        >
          Додайте ще 1 або 2 об'єкти цієї ж категорії для порівняння!
        </Text>
      )}

      {getMetrics().map((metric) => {
        const bestIndices = findBestIndices(metric);
        return (
          <View key={metric.key} style={styles.tableSection}>
            <View style={styles.metricTitleBar}>
              <Text style={styles.metricTitleText}>{metric.label}</Text>
            </View>
            <View style={styles.valuesRow}>
              {compareList.map((unit, idx) => {
                const rawVal = metric.getValue
                  ? metric.getValue(unit)
                  : unit[metric.key];
                const displayVal =
                  rawVal !== null && rawVal !== undefined ? String(rawVal) : '—';
                const isBest = bestIndices.includes(idx);
                return (
                  <View
                    key={unit.uid}
                    style={[
                      styles.valueCell,
                      isBest && styles.valueCellBest,
                      idx === compareList.length - 1 && { borderRightWidth: 0 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.valueText,
                        isBest && styles.valueTextBest,
                      ]}
                    >
                      {displayVal}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}