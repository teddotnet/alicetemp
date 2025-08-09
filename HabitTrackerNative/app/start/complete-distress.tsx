import React, { useState } from "react"
import { View, Text, Pressable } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { appendLog, Minutes } from "../../constants/storage"

export default function CompleteDistress() {
    const router = useRouter()
    const { minutes, habitId, habitLabel, distressBefore } = useLocalSearchParams()
    const mins = Number(minutes) as Minutes
    const before = Number(distressBefore) || 0
    const [val, setVal] = useState(2)
    const nums = [1, 2, 3, 4, 5]

    const finish = async () => {
        await appendLog({
            ts: new Date().toISOString(),
            action: "completed",
            habitId: String(habitId),
            habitLabel: String(habitLabel),
            minutes: mins,
            distressBefore: before,
            distressAfter: val,
        })
        router.replace("/home")
    }

    return (
        <View style={{ flex: 1, backgroundColor: "white", padding: 24, justifyContent: "center" }}>
            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20 }}>
                <Text style={{ fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 8 }}>
                    Great Job!
                </Text>
                <Text style={{ textAlign: "center", color: "#4b5563", marginBottom: 16 }}>
                    You completed your {minutes} minute {habitLabel} habit.{"\n"}
                    Please rate your current level of distress again:
                </Text>

                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
                    {nums.map(n => (
                        <Pressable
                            key={n}
                            onPress={() => setVal(n)}
                            style={{
                                flex: 1, marginHorizontal: 4, paddingVertical: 12, borderRadius: 12,
                                borderWidth: 1, borderColor: n === val ? "#111827" : "#e5e7eb", // colors TODO
                                backgroundColor: n === val ? "#111827" : "white", alignItems: "center"
                            }}
                        >
                            <Text style={{ color: n === val ? "white" : "#111827", fontWeight: "700" }}>{n}</Text>
                        </Pressable>
                    ))}
                </View>

                <Text style={{ textAlign: "center", color: "#6b7280", marginBottom: 16 }}>
                    We have recorded your data.
                </Text>

                <Pressable
                    onPress={finish}
                    style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 14, alignItems: "center" }}
                >
                    <Text style={{ color: "white", fontWeight: "700" }}>Back to homescreen</Text>
                </Pressable>
            </View>
        </View>
    )
}
