import React from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"

export default function SetupComplete() {
  const router = useRouter()
  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 8 }}>Setup Complete</Text>
      <Text style={{ color: "#374151", marginBottom: 20 }}>
        Your habits are now set up. When you feel distressed, come back to the app and start a habit session to track your progress and well-being.
      </Text>
      <Pressable
        onPress={() => router.push("/home")}
        style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 14, alignItems: "center" }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Go to Home</Text>
      </Pressable>
    </View>
  )
}

