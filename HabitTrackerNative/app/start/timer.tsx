import React, { useEffect, useRef, useState } from "react"
import { View, Text, Pressable } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"

export default function TimerScreen() {
    const router = useRouter()
    const { minutes, habitId, habitLabel, distressBefore } = useLocalSearchParams()
    const total = (Number(minutes) || 5) * 60
    const [secs, setSecs] = useState(total)
    const ref = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        ref.current = setInterval(() => setSecs(s => s - 1), 1000)
        return () => { if (ref.current) clearInterval(ref.current) }
    }, [])

    useEffect(() => {
        if (secs <= 0) {
            if (ref.current) clearInterval(ref.current)
            router.replace({
                pathname: "/start/complete-distress", params:
                    { minutes, habitId, habitLabel, distressBefore }
            })
        }
    }, [secs])

    const mm = String(Math.floor(secs / 60)).padStart(2, "0")
    const ss = String(secs % 60).padStart(2, "0")

    return (
        <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
            <View style={{
                borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20,
                alignItems: "center"
            }}>
                <Text style={{ marginBottom: 6, color: "#374151" }}>Task: {habitLabel}</Text>

                <Text style={{ fontSize: 56, fontWeight: "800", marginBottom: 8 }}>{mm}:{ss}</Text>
                <Text style={{ color: "#6b7280", marginBottom: 18 }}>Timer: {minutes} minutes</Text>

                <Pressable
                    onPress={() => router.replace({ pathname: "/start/cancel-reason", params: { minutes, habitId, habitLabel, distressBefore } })}
                    style={{ backgroundColor: "#DC2626", borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18 }}
                >
                    <Text style={{ color: "white", fontWeight: "700" }}>Cancel Session</Text>
                </Pressable>
            </View>
        </View>
    )
}
