import React from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"

export default function HabitsSetup() {
  const router = useRouter()
  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 16 }}>Habits Setup</Text>
      <Text style={{ color: "#374151", marginBottom: 20 }}>
        (placeholder) we’ll pick default habits here next step.
      </Text>

      <Pressable
        onPress={() => router.back()}
        style={{ backgroundColor: "#e5e7eb", borderRadius: 10, paddingVertical: 10, alignItems: "center" }}
      >
        <Text>Back</Text>
      </Pressable>

    </View>
  )
}

