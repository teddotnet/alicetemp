// app/study-info.tsx
import React from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"
import { useAuth } from "../providers/AuthProvider"

export default function StudyInfo() {
  const { user } = useAuth()
  const router = useRouter()

  const name = user?.email?.split("@")[0] || "Participant"

  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
      <View
        style={{
          borderWidth: 1,
          borderColor: "#e5e7eb",
          borderRadius: 12,
          padding: 20,
          backgroundColor: "#fafafa",
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 10 }}>
          Welcome {name}!
        </Text>
        <Text style={{ color: "#374151", marginBottom: 20, lineHeight: 20 }}>
          Your account has been created. In this study, you will be asked to pick 5 minute,
          15 minute and 30 minute habits that you aim to complete to track the variable
          'distress'. You have the option to pick habits from our selection or add your
          own custom habits.
        </Text>
        <Pressable
          onPress={() => router.push("/habits-setup")}
          style={{
            backgroundColor: "black",
            borderRadius: 10,
            paddingVertical: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "600" }}>Set Up My Habits</Text>
        </Pressable>
      </View>
    </View>
  )
}
