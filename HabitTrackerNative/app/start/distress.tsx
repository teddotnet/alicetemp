import React, { useState } from "react"
import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function DistressBefore() {
    const router = useRouter()
    const insets = useSafeAreaInsets()
    const [val, setVal] = useState(3)
    const nums = [1, 2, 3, 4, 5]

    return (
        <View style={{ flex: 1, backgroundColor: "white" }}>
            <Pressable
                onPress={() => router.back()}
                style={{
                    position: "absolute",
                    top: insets.top + 16,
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

            <View style={{ flex: 1, padding: 24, paddingTop: insets.top + 64, justifyContent: "center" }}>
                <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 20 }}>
                    <Text style={{ fontSize: 20, fontWeight: "700", textAlign: "center", marginBottom: 8 }}>
                        How are you feeling?
                    </Text>
                    <Text style={{ textAlign: "center", color: "#4b5563", marginBottom: 16 }}>
                        On a scale of 1 to 5, how distressed are you feeling at the moment?
                    </Text>

                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
                        {nums.map(n => (
                            <Pressable
                                key={n}
                                onPress={() => setVal(n)}
                                style={{
                                    flex: 1, marginHorizontal: 4, paddingVertical: 12, borderRadius: 12,
                                    borderWidth: 1, borderColor: n === val ? "#111827" : "#e5e7eb",
                                    backgroundColor: n === val ? "#111827" : "white", alignItems: "center"
                                }}
                            >
                                <Text style={{ color: n === val ? "white" : "#111827", fontWeight: "700" }}>{n}</Text>
                            </Pressable>
                        ))}
                    </View>

                    <Pressable
                        onPress={() => router.push({ pathname: "/start/time-select", params: { distressBefore: String(val) } })}
                        style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 14, alignItems: "center" }}
                    >
                        <Text style={{ color: "white", fontWeight: "700" }}>Next</Text>
                    </Pressable>
                </View>
            </View>
        </View>
    )
}
