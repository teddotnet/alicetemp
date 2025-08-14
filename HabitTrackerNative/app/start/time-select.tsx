import React from "react"
import { View, Text, Pressable } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function TimeSelect() {
    const router = useRouter()
    const { distressBefore } = useLocalSearchParams()
    const insets = useSafeAreaInsets()

    const go = (m: 5 | 15 | 30) =>
        router.push({ pathname: "/start/habit-select", params: { minutes: String(m), distressBefore: String(distressBefore || "") } })

    return (
        <View style={{ flex: 1, backgroundColor: "white" }}>
            <Pressable
                onPress={() => router.back()}
                style={{
                    position: "absolute",
                    top: insets.top + 8,
                    left: 16,
                    zIndex: 10,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "#e5e7eb"
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
                <Text style={{ fontWeight: "600" }}>Back</Text>
            </Pressable>

            <View style={{ flex: 1, padding: 24, paddingTop: insets.top + 56, justifyContent: "center" }}>
                <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20 }}>
                    <Text style={{ fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 8 }}>
                        Available Time
                    </Text>
                    <Text style={{ textAlign: "center", color: "#4b5563", marginBottom: 16 }}>
                        How much time do you have to complete a habit?
                    </Text>

                    {([5, 15, 30] as const).map(m => (
                        <Pressable
                            key={m}
                            onPress={() => go(m)}
                            style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginBottom: 10 }}
                        >
                            <Text style={{ fontWeight: "600" }}>{m} minutes</Text>
                        </Pressable>
                    ))}
                </View>
            </View>
        </View>
    )
}
