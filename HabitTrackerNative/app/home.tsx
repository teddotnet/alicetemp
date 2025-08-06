import React from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"
import { useAuth } from "../providers/AuthProvider"

export default function HomeScreen() {
  const router = useRouter()
  const { user, signOut } = useAuth()

  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, paddingTop: 56 }}>

      <Text style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}>
        hi {user?.email}
      </Text>

      <Pressable
        onPress={() => router.push("/study-info")}
        style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 12, alignItems: "center", marginBottom: 12 }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Go to Study Info</Text>
      </Pressable>

      <Pressable
        onPress={async () => { await signOut(); router.replace("/sign-in") }}
        style={{ backgroundColor: "#e5e7eb", borderRadius: 10, paddingVertical: 10, alignItems: "center" }}
      >
        <Text style={{ fontWeight: "500" }}>Sign out</Text>

      </Pressable>
    </View>
  )
}
