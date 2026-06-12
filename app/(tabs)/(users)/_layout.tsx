import { Stack } from "expo-router";

export default function UsersLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="users" options={{ title: "Alumnos" }} />
      <Stack.Screen name="[id]" options={{ title: "Detalle" }} />
      <Stack.Screen name="newUser" options={{ title: "Nuevo usuario" }} />
      <Stack.Screen name="modal" options={{ presentation: "modal" }} />
    </Stack>
  );
}
