import { Stack } from 'expo-router';
import { Colors } from '../../constants/colors';

export default function BookingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="search" />
      <Stack.Screen name="offer" />
      <Stack.Screen name="drivers" />
      <Stack.Screen name="tracking" options={{ gestureEnabled: false }} />
      <Stack.Screen name="complete" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
