import React from "react"
import { View, Text, Pressable } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"

export default function AddHabit() {
  const router = useRouter()
  const params = useLocalSearchParams()
  // if you want to see what got passed:
  // console.log("selected map", params.selected)

  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 12 }}>Add Habit (optional)</Text>
      <Text style={{ color: "#374151", marginBottom: 20 }}>
        (placeholder) next we’ll let you type a custom habit + duration.
      </Text>

      <Pressable
        onPress={() => router.push("/setup-complete")}
        style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginBottom: 10 }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Skip for now</Text>
      </Pressable>

      <Pressable
        onPress={() => router.back()}
        style={{ backgroundColor: "#e5e7eb", borderRadius: 10, paddingVertical: 10, alignItems: "center" }}
      >
        <Text>Back</Text>
      </Pressable>
    </View>
  )
}

