import React from "react";
import { View, Text, Pressable } from "react-native";
import { useAuth } from "../providers/AuthProvider";

export default function HomeScreen() {
  const { user, signOut } = useAuth();

  return (
    <View style={{ flex: 1, backgroundColor: "white", paddingTop: 56, paddingHorizontal: 16 }}>

      <Text style={{ fontSize: 20, fontWeight: "600", marginBottom: 16 }}>
        Welcome{user?.email ? `, ${user.email}` : ""}
      </Text>

      <Pressable onPress={signOut} style={{ alignSelf: "flex-start", backgroundColor: "#f3f4f6", borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 }}>
        <Text style={{ fontWeight: "500" }}>Sign out</Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/study-info")}
        style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 12, marginBottom: 12, alignItems: "center" }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Go to Study Info</Text>
      </Pressable>

      <Pressable
        onPress={signOut}
        style={{ backgroundColor: "#e5e7eb", borderRadius: 10, paddingVertical: 10, alignItems: "center" }}
      >
        <Text>Sign out</Text>
      </Pressable>

    </View>
  );
}
