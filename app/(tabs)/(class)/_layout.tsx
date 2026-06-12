import { Stack } from "expo-router";

export default function ClassLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="newClass" options={{ title: "Nueva clase" }} />
      <Stack.Screen name="clase" options={{ title: "Clase" }} />
    </Stack>
  );
}
