import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import Constants from "expo-constants";
import { makeRedirectUri } from "expo-auth-session";
import { useAuth } from "../providers/AuthProvider";

export default function SignInScreen() {
  const { signInWithGoogle } = useAuth();

  const showRedirectInfo = () => {
    const inExpoGo = Constants.appOwnership === "expo";
    const redirectTo = inExpoGo
      ? makeRedirectUri({ useProxy: true })
      : makeRedirectUri({ scheme: "habittracker", path: "auth" });

    Alert.alert(
      "Redirect info",
      `ownership: ${Constants.appOwnership}\nredirectTo:\n${redirectTo}`
    );
  };

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "white", paddingHorizontal: 24 }}>
      <Text style={{ fontSize: 28, fontWeight: "700", marginBottom: 24 }}>Habit Tracker</Text>

      <Pressable
        onPress={signInWithGoogle}
        style={{ width: "100%", borderRadius: 12, backgroundColor: "black", paddingVertical: 14, marginBottom: 16 }}
      >
        <Text style={{ color: "white", textAlign: "center", fontSize: 16, fontWeight: "600" }}>
          Continue with Google
        </Text>
      </Pressable>

      <Pressable
        onPress={showRedirectInfo}
        style={{ width: "100%", borderRadius: 12, backgroundColor: "#2563eb", paddingVertical: 14 }}
      >
        <Text style={{ color: "white", textAlign: "center", fontSize: 16, fontWeight: "600" }}>
          Show Redirect
        </Text>
      </Pressable>
    </View>
  );
}

