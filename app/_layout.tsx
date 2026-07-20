import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="register" />
      <Stack.Screen name="modal" />
      <Stack.Screen name="share-recipe" />
      <Stack.Screen name="edit-recipe" />

      <Stack.Screen
        name="recipe-detail"
        options={{
          headerShown: true,
          headerBackTitle: 'Geri',
          headerTintColor: '#E67E22',
          headerTitleStyle: { color: '#2c3e50' },
        }}
      />
    </Stack>
  );
}