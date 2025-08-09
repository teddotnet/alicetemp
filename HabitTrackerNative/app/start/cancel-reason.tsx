import React from "react"
import { View, Text, Pressable } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { appendLog, Minutes } from "../../constants/storage"

export default function CancelReason() {
    const router = useRouter()
    const { minutes, habitId, habitLabel, distressBefore } = useLocalSearchParams()
    const mins = Number(minutes) as Minutes
    const before = Number(distressBefore) || 0

    const pick = async (why: "something-came-up" | "not-up-for-it") => {
        await appendLog({
            ts: new Date().toISOString(),
            action: "cancelled",
            reason: why,
            habitId: String(habitId),
            habitLabel: String(habitLabel),
            minutes: mins,
            distressBefore: before,
        })


        router.replace("/start/cancel-done")
    }

    return (
        <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20 }}>
                <Text style={{ fontSize: 20, fontWeight: "700", textAlign: "center", marginBottom: 12 }}>
                    Cancel Session
                </Text>
                <Text style={{ textAlign: "center", color: "#4b5563", marginBottom: 16 }}>
                    Why do you wish to cancel your habit session?
                </Text>


                <Pressable
                    onPress={() => pick("something-came-up")}
                    style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginBottom: 10 }}
                >
                    <Text style={{ fontWeight: "600" }}>Something came up</Text>
                </Pressable>

                <Pressable
                    onPress={() => pick("not-up-for-it")}
                    style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 14, alignItems: "center" }}
                >
                    <Text style={{ fontWeight: "600" }}>I'm not up for it</Text>
                </Pressable>

            </View>
        </View>
    )
}
