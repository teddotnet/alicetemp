import React, { useState } from "react"
import { View, Text, Switch, Pressable } from "react-native"
import { useRouter } from "expo-router"

export default function StudyConsent() {
  const [agreed, setAgreed] = useState(false)
  const router = useRouter()

  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 12 }}>
        Study Consent
      </Text>

      <Text style={{ fontSize: 14, color: "#374151", lineHeight: 20, marginBottom: 16 }}>
        quick summary of what this app does and how your data is stored. you can opt out
        anytime in settings. this is a short consent just for the class project.
      </Text>

      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
        <Switch value={agreed} onValueChange={setAgreed} />
        <Text style={{ marginLeft: 10 }}>I’ve read it and I agree.</Text>
      </View>

      <Pressable
        onPress={() => router.push("/study-info")}
        disabled={!agreed}
        style={{
          opacity: agreed ? 1 : 0.5,
          backgroundColor: "black",
          borderRadius: 12,
          paddingVertical: 14,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Continue</Text>
      </Pressable>

    </View>
  )
}

