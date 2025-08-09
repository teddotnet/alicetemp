import React from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"

export default function CancelDone() {
    const router = useRouter()
    return (
        <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20, alignItems: "center" }}>

                <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 10 }}>Session Cancelled</Text>
                <Text style={{ color: "#4b5563", marginBottom: 18, textAlign: "center" }}>
                    No hard feelings! Your response has been recorded.
                </Text>



                <Pressable
                    onPress={() => router.replace("/home")}
                    style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18 }}
                >
                    <Text style={{ color: "white", fontWeight: "700" }}>Return to homescreen</Text>
                </Pressable>
            </View>
        </View>
    )
}
