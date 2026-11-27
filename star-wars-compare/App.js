import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { store } from './redux/store';
import EncyclopediaScreen from './screens/EncyclopediaScreen';
import DetailsScreen from './screens/DetailsScreen';
import CompareScreen from './screens/CompareScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function EncyclopediaStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="EncyclopediaList"
        component={EncyclopediaScreen}
        options={{ title: 'Енциклопедія Star Wars' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={({ route }) => ({
          title: route.params?.unit?.name || 'Характеристики',
        })}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarIcon: ({ color, size }) => {
              const iconName =
                route.name === 'EncyclopediaTab' ? 'planet' : 'stats-chart';
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="EncyclopediaTab"
            component={EncyclopediaStack}
            options={{ title: 'Енциклопедія' }}
          />
          <Tab.Screen
            name="CompareTab"
            component={CompareScreen}
            options={{
              title: 'Порівняння',
              headerShown: true,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </Provider>
  );
}