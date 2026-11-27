import React, { useState, useEffect } from 'react';
import { View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ICON_MAP = {
  people: 'person',
  planets: 'planet',
  starships: 'rocket',
};

export default function UnitImage({
  uri,
  category,
  style,
  fallbackBoxStyle,
  iconSize = 24,
  iconColor = '#111',
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  if (!uri || failed) {
    return (
      <View style={fallbackBoxStyle || style}>
        <Ionicons
          name={ICON_MAP[category] || 'planet'}
          size={iconSize}
          color={iconColor}
        />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      onError={() => setFailed(true)}
    />
  );
}