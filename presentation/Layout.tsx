import { Stack } from "expo-router";
import { AuthProvider } from "../domain/Auth";
import "../app/globals.css";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="todos" />
      </Stack>
    </AuthProvider>
  );
}