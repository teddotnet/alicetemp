import React, { useEffect, useMemo, useState } from "react"
import { View, Text, Pressable, Alert, ScrollView } from "react-native"
import { readLog, LogEntry, clearLog } from "../constants/storage"
import { useRouter } from "expo-router"
import * as FileSystem from "expo-file-system"
import * as Sharing from "expo-sharing"

const fmtDate = (iso: string) => {
    const d = new Date(iso)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${y}-${m}-${day}`
}

export default function ExactStats() {
    const router = useRouter()
    const [entries, setEntries] = useState<LogEntry[]>([])

    useEffect(() => {
        (async () => setEntries(await readLog()))()
    }, [])

    const rows = useMemo(() => {
        return entries.map(e => {
            const date = fmtDate(e.ts)
            if (e.action === "completed") {
                const change = (e.distressBefore ?? 0) - (e.distressAfter ?? 0)
                return {
                    date,
                    habit: `${e.habitLabel} (${e.minutes}m)`,
                    pre: e.distressBefore ?? "",
                    post: e.distressAfter ?? "",
                    change,
                    statusIcon: "✔️",
                }
            } else {
                return {
                    date,
                    habit: `${e.habitLabel} (${e.minutes}m)`,
                    pre: e.distressBefore ?? "",
                    post: "",
                    change: "",
                    statusIcon: "⛔",
                }
            }
        })
    }, [entries])

    const exportCSV = async () => {
        try {
            const header = ["ts", "action", "habitLabel", "minutes", "distressBefore", "distressAfter", "reason"]
            const lines = [header.join(",")]
            for (const e of entries) {
                const row = [
                    e.ts,
                    e.action,
                    (e as any).habitLabel ?? "",
                    (e as any).minutes ?? "",
                    (e as any).distressBefore ?? "",
                    e.action === "completed" ? (e as any).distressAfter ?? "" : "",
                    e.action === "cancelled" ? (e as any).reason ?? "" : "",
                ]
                lines.push(row.map(s => {
                    const v = String(s)
                    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
                }).join(","))
            }
            const csv = lines.join("\n")
            const path = FileSystem.cacheDirectory! + `habit_log_${Date.now()}.csv`
            await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 })

            const canShare = await Sharing.isAvailableAsync()
            if (!canShare) {
                Alert.alert("Sharing not available", "Saved to:\n" + path)
                return
            }
            await Sharing.shareAsync(path, { mimeType: "text/csv", dialogTitle: "Export habit log" })
        } catch (e) {
            Alert.alert("Export failed", String((e as any)?.message ?? e))
        }
    }

    const confirmDeleteAll = () => {
        if (!entries.length) return
        Alert.alert(
            "Delete All Entries?",
            "This will permanently remove all data from the log.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await clearLog()
                        setEntries([])
                    }
                }
            ]
        )
    }

    return (
        <ScrollView style={{ flex: 1, backgroundColor: "white" }} contentContainerStyle={{ padding: 24, paddingTop: 56, paddingBottom: 24 }}>
            <Text style={{ fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 16 }}>Exact Stats</Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
                <Pressable
                    onPress={() => router.replace("/home")}
                    style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 }}
                >
                    <Text style={{ fontWeight: "600" }}>Return to Homescreen</Text>
                </Pressable>

                <Pressable
                    onPress={exportCSV}
                    style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 }}
                >
                    <Text style={{ color: "white", fontWeight: "700" }}>Export CSV</Text>
                </Pressable>
            </View>

            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 16 }}>
                <View style={{ flexDirection: "row", marginBottom: 8 }}>
                    <Text numberOfLines={1} style={{ flex: 1.4, fontWeight: "700", fontSize: 11 }}>Date</Text>
                    <Text numberOfLines={1} style={{ flex: 2.0, fontWeight: "700", fontSize: 11 }}>Habit</Text>
                    <Text numberOfLines={1} style={{ flex: 0.8, fontWeight: "700", fontSize: 11, textAlign: "center" }}>Pre</Text>
                    <Text numberOfLines={1} style={{ flex: 0.8, fontWeight: "700", fontSize: 11, textAlign: "center" }}>Post</Text>
                    <Text numberOfLines={1} style={{ flex: 0.9, fontWeight: "700", fontSize: 11, textAlign: "center" }}>Change</Text>
                    <Text numberOfLines={1} style={{ flex: 0.6, fontWeight: "700", fontSize: 11, textAlign: "right" }}>✓/⛔</Text>
                </View>

                {rows.map((r, idx) => (
                    <View key={idx} style={{ flexDirection: "row", paddingVertical: 6 }}>
                        <Text numberOfLines={1} ellipsizeMode="clip" style={{ flex: 1.4, fontSize: 11, fontVariant: ["tabular-nums"] }}>{r.date}</Text>
                        <Text numberOfLines={1} style={{ flex: 2.0, fontSize: 11 }}>{r.habit}</Text>
                        <Text style={{ flex: 0.8, fontSize: 11, textAlign: "center" }}>{r.pre}</Text>
                        <Text style={{ flex: 0.8, fontSize: 11, textAlign: "center" }}>{r.post}</Text>
                        <Text style={{ flex: 0.9, fontSize: 11, textAlign: "center" }}>{r.change}</Text>
                        <Text style={{ flex: 0.6, fontSize: 11, textAlign: "right" }}>{r.statusIcon}</Text>
                    </View>
                ))}

                <Pressable
                    onPress={confirmDeleteAll}
                    disabled={!entries.length}
                    style={{
                        marginTop: 16,
                        backgroundColor: entries.length ? "#DC2626" : "#F3F4F6",
                        borderRadius: 12,
                        paddingVertical: 12,
                        alignItems: "center"
                    }}
                >
                    <Text style={{ color: entries.length ? "white" : "#9CA3AF", fontWeight: "700" }}>Delete All</Text>
                </Pressable>
            </View>
        </ScrollView>
    )
}
