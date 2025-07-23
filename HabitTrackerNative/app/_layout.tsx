import 'react-native-gesture-handler';

import React from "react";

import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "../providers/AuthProvider";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex:  1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />

        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </AuthProvider>

      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}


