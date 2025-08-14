import React, { useEffect, useRef, useState } from "react"
import { View, Text, Pressable, AppState, AppStateStatus } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { scheduleEndNotification, cancelNotification } from "../../constants/notify"

export default function TimerScreen() {
    const router = useRouter()
    const { minutes, habitId, habitLabel, distressBefore, endAt: endAtParam } = useLocalSearchParams()

    const mins = Math.max(1, Number(minutes) || 5)
    const now = Date.now()
    const initialEnd = endAtParam ? Number(endAtParam) : now + mins * 60 * 1000

    const [endAt, setEndAt] = useState<number>(initialEnd)
    const [secs, setSecs] = useState<number>(Math.max(0, Math.floor((initialEnd - now) / 1000)))
    const tickRef = useRef<NodeJS.Timeout | null>(null)
    const notifIdRef = useRef<string | null>(null)

    useEffect(() => {
        const setup = async () => {
            if (!endAtParam) {
                notifIdRef.current = await scheduleEndNotification(initialEnd, String(habitLabel || "Habit"), mins)
            }
        }
        setup()
        return () => { if (tickRef.current) clearInterval(tickRef.current) }
    }, [])

    useEffect(() => {
        if (tickRef.current) clearInterval(tickRef.current)
        tickRef.current = setInterval(() => {
            const remaining = Math.max(0, Math.floor((endAt - Date.now()) / 1000))
            setSecs(remaining)
        }, 1000)
        return () => { if (tickRef.current) clearInterval(tickRef.current) }
    }, [endAt])

    useEffect(() => {
        const sub = AppState.addEventListener("change", (state: AppStateStatus) => {
            if (state === "active") {
                const remaining = Math.max(0, Math.floor((endAt - Date.now()) / 1000))
                setSecs(remaining)
            }
        })
        return () => sub.remove()
    }, [endAt])

    useEffect(() => {
        if (secs <= 0) {
            router.replace({
                pathname: "/start/complete-distress",
                params: { minutes: String(mins), habitId, habitLabel, distressBefore }
            })
        }
    }, [secs])

    const cancelSession = async () => {
        await cancelNotification(notifIdRef.current)
        router.replace({
            pathname: "/start/cancel-reason",
            params: { minutes: String(mins), habitId, habitLabel, distressBefore }
        })
    }

    const mm = String(Math.floor(secs / 60)).padStart(2, "0")
    const ss = String(secs % 60).padStart(2, "0")

    return (
        <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20, alignItems: "center" }}>
                <Text style={{ marginBottom: 6, color: "#374151" }}>Task: {habitLabel}</Text>
                <Text style={{ fontSize: 56, fontWeight: "800", marginBottom: 8 }}>{mm}:{ss}</Text>
                <Text style={{ color: "#6b7280", marginBottom: 18 }}>Timer: {mins} minutes</Text>

                <Pressable
                    onPress={cancelSession}
                    style={{ backgroundColor: "#DC2626", borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18 }}
                >
                    <Text style={{ color: "white", fontWeight: "700" }}>Cancel Session</Text>
                </Pressable>
            </View>
        </View>
    )
}
