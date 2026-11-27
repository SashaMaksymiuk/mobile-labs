import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { toggleCompare } from '../redux/actions';
import UnitImage from '../components/UnitImage';
import { styles } from '../styles';

const formatList = (val) =>
  Array.isArray(val) && val.length > 0 ? val.join(', ') : '—';

export default function DetailsScreen({ route }) {
  const { unit } = route.params;
  const dispatch = useDispatch();
  const compareList = useSelector((state) => state.compareList);
  const isAdded = compareList.some((item) => item.uid === unit.uid);

  const getSpecs = () => {
    if (unit.category === 'people') {
      return [
        { label: 'Вид', value: unit.species },
        { label: 'Рідна планета', value: unit.homeworldName },
        { label: 'Рік народження', value: unit.birthYear },
        { label: 'Місце народження', value: unit.bornLocation },
        {
          label: 'Смерть',
          value: unit.died
            ? `${Math.abs(unit.died)} ${unit.died < 0 ? 'BBY' : 'ABY'} (${unit.diedLocation || 'невідомо'})`
            : 'Живий / Невідомо',
        },
        { label: 'Стать', value: unit.gender },
        { label: 'Зріст', value: unit.heightCm ? `${unit.heightCm} см` : '—' },
        { label: 'Маса', value: unit.massKg ? `${unit.massKg} кг` : '—' },
        {
          label: 'Колір очей / волосся',
          value: `${unit.eyeColor || '—'} / ${unit.hairColor || '—'}`,
        },
        { label: 'Кібернетика', value: formatList(unit.cybernetics) },
        { label: 'Вчителі', value: formatList(unit.masters) },
        { label: 'Учні', value: formatList(unit.apprentices) },
        { label: 'Фракції та ордени', value: formatList(unit.affiliations) },
      ];
    }
    if (unit.category === 'starships') {
      return [
        { label: 'Модель', value: unit.model },
        { label: 'Клас корабля', value: unit.starship_class },
        { label: 'Виробник', value: unit.manufacturer },
        { label: 'Вартість', value: `${unit.cost_in_credits} кредитів` },
        { label: 'Довжина', value: `${unit.length} м` },
        { label: 'Макс. швидкість в атм.', value: unit.max_atmosphering_speed },
        { label: 'MGLT (субсвітлова)', value: unit.MGLT },
        { label: 'Екіпаж', value: unit.crew },
        { label: 'Пасажири', value: unit.passengers },
        { label: 'Вантажопідйомність', value: `${unit.cargo_capacity} кг` },
        { label: 'Автономність', value: unit.consumables },
        { label: 'Гіпердвигун', value: `Клас ${unit.hyperdrive_rating}` },
      ];
    }
    return [
      { label: 'Клімат', value: unit.climate },
      { label: 'Місцевість', value: unit.terrain },
      { label: 'Поверхневі води', value: `${unit.surface_water}%` },
      { label: 'Гравітація', value: unit.gravity },
      { label: 'Діаметр', value: `${unit.diameter} км` },
      { label: 'Період обертання', value: `${unit.rotation_period} год` },
      { label: 'Орбітальний період', value: `${unit.orbital_period} дн` },
      { label: 'Населення', value: unit.population },
    ];
  };

  return (
    <ScrollView
      style={styles.detailsScroll}
      contentContainerStyle={{ paddingBottom: 90 }}
    >
      <View style={styles.detailsBanner}>
        <UnitImage
          uri={unit.image}
          category={unit.category}
          style={styles.avatarLarge}
          fallbackBoxStyle={{
            width: 90,
            height: 90,
            borderRadius: 45,
            backgroundColor: '#222',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 8,
          }}
          iconSize={46}
          iconColor="#FFE81F"
        />
        <Text style={styles.detailsTitle}>{unit.name}</Text>
        <Text style={styles.detailsSubtitle}>
          {unit.category === 'people'
            ? unit.species || 'Персонаж'
            : unit.category === 'starships'
            ? unit.starship_class || 'Зореліт'
            : unit.climate || 'Планета'}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.actionBtn, isAdded && styles.actionBtnRemove]}
        onPress={() => dispatch(toggleCompare(unit))}
      >
        <Ionicons
          name={isAdded ? 'checkmark-circle' : 'stats-chart'}
          size={20}
          color="#fff"
        />
        <Text style={styles.actionBtnText}>
          {isAdded ? 'Додано до порівняння' : 'Додати до порівняння'}
        </Text>
      </TouchableOpacity>

      {getSpecs().map((spec, index) => (
        <View key={index} style={styles.specRow}>
          <Text style={styles.specLabel}>{spec.label}</Text>
          <Text style={styles.specValue}>{spec.value || '—'}</Text>
        </View>
      ))}
    </ScrollView>
  );
}