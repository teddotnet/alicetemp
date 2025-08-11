import React, { useEffect } from "react"
import { View, Text, Pressable, Alert } from "react-native"
import { useRouter } from "expo-router"
import { useAuth } from "../providers/AuthProvider"

export default function SignInScreen() {
  const { signInWithGoogle, user } = useAuth()
  const router = useRouter()

  // as soon as we have a user, leave /sign-in
  useEffect(() => {
    if (user) {
      router.replace("/study-consent")
    }
  }, [user, router])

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

      {/* <Pressable
        onPress={() => Alert.alert("Redirect happens automatically after login")}
        style={{ width: "100%", borderRadius: 12, backgroundColor: "#2563eb", paddingVertical: 14 }}
      >
        <Text style={{ color: "white", textAlign: "center", fontSize: 16, fontWeight: "600" }}>
          Show Redirect
        </Text>
      </Pressable> */}
    </View>
  )
}

