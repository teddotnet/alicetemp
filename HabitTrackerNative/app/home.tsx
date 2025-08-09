import React from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"
import { useAuth } from "../providers/AuthProvider"

export default function HomeScreen() {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const name = user?.email?.split("@")[0] || "John Doe"

  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, paddingTop: 80 }}>
      {/* header,  */}
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 26, fontWeight: "700" }}>Welcome {name}</Text>
        <Pressable onPress={async () => { await signOut(); router.replace("/sign-in") }}>
          <Text style={{ fontWeight: "600" }}>Sign Out</Text>
        </Pressable>
      </View>



      {/* center verticaly */}
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Pressable
          onPress={() => router.push("/habits-setup")}
          style={{
            borderWidth: 1,
            borderColor: "#e5e7eb",
            borderRadius: 14,
            paddingVertical: 18,
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <Text style={{ fontWeight: "600" }}>Manage Habits</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/start/distress")}
          style={{
            backgroundColor: "black",
            borderRadius: 14,
            paddingVertical: 18,
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>Start Habit</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/my-data")}
          style={{
            borderWidth: 1,
            borderColor: "#e5e7eb",
            borderRadius: 14,
            paddingVertical: 18,
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "600" }}>My Data</Text>
        </Pressable>
      </View>
    </View>
  )
}
