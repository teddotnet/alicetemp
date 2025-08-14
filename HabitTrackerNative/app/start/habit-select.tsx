import React, { useEffect, useState } from "react"
import { View, Text, Pressable, Alert } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { ensureHabits, Habit, Minutes } from "../../constants/storage"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function HabitSelect() {
    const router = useRouter()
    const insets = useSafeAreaInsets()
    const { minutes, distressBefore } = useLocalSearchParams()
    const mins = Number(minutes) as Minutes
    const [list, setList] = useState<Habit[]>([])

    useEffect(() => {
        (async () => {
            try {
                const all = await ensureHabits()
                setList(all.filter(h => h.minutes === mins && h.enabled))
            } catch {
                Alert.alert("Failed to load habits")
            }
        })()
    }, [mins])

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
                    <Text style={{ fontSize: 20, fontWeight: "700", textAlign: "center", marginBottom: 16 }}>
                        Pick a {mins} min habit
                    </Text>

                    {list.length === 0 && (
                        <Text style={{ textAlign: "center", color: "#6b7280", marginBottom: 12 }}>
                            No enabled habits for {mins} minutes.
                        </Text>
                    )}

                    {list.map(h => (
                        <Pressable
                            key={h.id}
                            onPress={() => router.push({
                                pathname: "/start/timer",
                                params: { minutes: String(mins), habitId: h.id, habitLabel: h.label, distressBefore: String(distressBefore || "") }
                            })}
                            style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginBottom: 10 }}
                        >
                            <Text style={{ fontWeight: "600" }}>{h.label}</Text>
                        </Pressable>
                    ))}
                </View>
            </View>
        </View>
    )
}
