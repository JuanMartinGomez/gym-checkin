// import { AuthProvider } from "@/context/AuthContext"; // 👈 importá el contexto
// import {
//   DarkTheme,
//   DefaultTheme,
//   ThemeProvider,
// } from "@react-navigation/native";
// import { Stack } from "expo-router";
// import { StatusBar } from "expo-status-bar";
// import "react-native-reanimated";

// import { useColorScheme } from "@/hooks/use-color-scheme";

// export default function RootLayout() {
//   const colorScheme = useColorScheme();

//   return (
//     <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
//       <AuthProvider>
//         <Stack>
//           <Stack.Screen name="(auth)/Login" options={{ title: "Login" }} />

//           <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
//           <Stack.Screen name="newClass" />
//           <Stack.Screen
//             name="modal"
//             options={{ presentation: "formSheet", title: "Modal" }}
//           />
//           <Stack.Screen name="UserDetailScreen" />
//           <Stack.Screen
//             name="(auth)/Register"
//             options={{ title: "Registro" }}
//           />
//         </Stack>
//         <StatusBar style="auto" />
//       </AuthProvider>
//     </ThemeProvider>
//   );
// }

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";

export default function Root() {
  return (
    <AuthProvider>
      <RootNavigation />
    </AuthProvider>
  );
}

function RootNavigation() {
  const { user, loading } = useAuth();

  // Mientras Firebase carga el usuario → no renderizamos nada
  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null; // ⏳ SplashScreen

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Si NO hay usuario → mandar a bienvenida y auth */}
      {/* {!user ? ( */}
      <>
        <Stack.Screen name="(auth)/welcome" />
        <Stack.Screen name="(auth)/login" />
        <Stack.Screen name="(auth)/register" />
      </>
      {/* // ) : (
      //   // Si hay usuario → mostrar tabs
      //   <Stack.Screen name="(tabs)" />
      // )} */}
    </Stack>
  );
}
