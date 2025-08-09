import React, { useEffect, useMemo, useState } from "react"
import { View, Text, Pressable, ScrollView } from "react-native"
import { readLog, LogEntry } from "../constants/storage"
import { useRouter } from "expo-router"

type Row = { habitLabel: string; minutes: number; times: number; avgChange: number | null }

export default function MyData() {
    const router = useRouter()
    const [entries, setEntries] = useState<LogEntry[]>([])

    useEffect(() => {
        (async () => setEntries(await readLog()))()
    }, [])

    // rows grouped by habit / duration
    const rows: Row[] = useMemo(() => {
        const map: Record<string, { count: number; deltas: number[]; minutes: number; label: string }> = {}
        for (const e of entries) {
            if (e.action !== "completed") continue
            const key = `${e.habitLabel}::${e.minutes}`
            if (!map[key]) map[key] = { count: 0, deltas: [], minutes: e.minutes, label: e.habitLabel }
            map[key].count++
            map[key].deltas.push((e.distressBefore ?? 0) - (e.distressAfter ?? 0))
        }
        return Object.values(map).map(v => ({
            habitLabel: v.label,
            minutes: v.minutes,
            times: v.count,
            avgChange: v.deltas.length ? Number((v.deltas.reduce((a, b) => a + b, 0) / v.deltas.length).toFixed(1)) : null
        }))
    }, [entries])

    // most chosen
    const mostChosen = useMemo(() => {
        if (!rows.length) return null
        const byHabit: Record<string, number> = {}
        rows.forEach(r => { byHabit[`${r.habitLabel} / ${r.minutes}m`] = (byHabit[`${r.habitLabel} / ${r.minutes}m`] || 0) + r.times })
        const best = Object.entries(byHabit).sort((a, b) => b[1] - a[1])[0]
        return { label: best[0], times: best[1] }
    }, [rows])

    // the overall average reduction.
    const avgReduction = useMemo(() => {
        const deltas: number[] = []
        for (const e of entries) if (e.action === "completed") deltas.push((e.distressBefore ?? 0) - (e.distressAfter ?? 0))
        return deltas.length ? Number((deltas.reduce((a, b) => a + b, 0) / deltas.length).toFixed(1)) : null
    }, [entries])

    // ranked by cumulative effectiveness
    const ranked = useMemo(() => {
        const sums: Record<string, number> = {}
        for (const e of entries) {
            if (e.action !== "completed") continue
            const delta = (e.distressBefore ?? 0) - (e.distressAfter ?? 0)
            const key = `${e.habitLabel} / ${e.minutes}m`
            sums[key] = (sums[key] || 0) + delta
        }
        return Object.entries(sums)
            .map(([label, score]) => ({ label, score: Number(score.toFixed(1)) }))
            .sort((a, b) => b.score - a.score)
    }, [entries])

    return (
        <ScrollView style={{ flex: 1, backgroundColor: "white" }} contentContainerStyle={{ padding: 24, paddingTop: 56, paddingBottom: 32 }}>
            <Text style={{ fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 16 }}>My Data</Text>

            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 14, padding: 16 }}>
                {/* header */}
                <View style={{ flexDirection: "row", marginBottom: 8 }}>
                    <Text numberOfLines={1} style={{ flex: 2, fontWeight: "700", fontSize: 12 }}>Habit</Text>
                    <Text numberOfLines={1} style={{ flex: 1, fontWeight: "700", fontSize: 12, textAlign: "center" }}>Time</Text>
                    <Text numberOfLines={1} style={{ flex: 1, fontWeight: "700", fontSize: 12, textAlign: "center" }}>Times</Text>
                    <Text numberOfLines={1} style={{ flex: 1.2, fontWeight: "700", fontSize: 12, textAlign: "right" }}>Avg. Change</Text>
                </View>

                {/* row s */}
                {rows.map((r, i) => (
                    <View key={i} style={{ flexDirection: "row", paddingVertical: 6 }}>
                        <Text style={{ flex: 2 }}>{r.habitLabel}</Text>
                        <Text style={{ flex: 1, textAlign: "center" }}>{r.minutes}m</Text>
                        <Text style={{ flex: 1, textAlign: "center" }}>{r.times}</Text>
                        <Text style={{ flex: 1.2, textAlign: "right" }}>{r.avgChange === null ? "—" : `${r.avgChange} pts`}</Text>
                    </View>
                ))}

                {/* summary */}
                <Text style={{ marginTop: 12 }}>
                    {mostChosen ? `Most chosen habit: ${mostChosen.label} (${mostChosen.times} times)` : "No data yet"}
                </Text>

                <Text style={{ marginTop: 6 }}>
                    {avgReduction !== null ? `Avg. distress reduction = ${avgReduction} points` : ""}
                </Text>

                {/* the ranked list */}

                {!!ranked.length && (
                    <View style={{ marginTop: 14 }}>
                        <Text style={{ fontWeight: "700", marginBottom: 8 }}>Ranked by cumulative effectiveness</Text>
                        {ranked.map((r, idx) => (
                            <Text key={r.label} style={{ color: "#374151", marginBottom: 2 }}>
                                {idx + 1}. {r.label} ({r.score} pts total)
                            </Text>
                        ))}
                    </View>
                )}

                {/* buttons section  */}
                <Pressable
                    onPress={() => router.push("/exact-stats")}
                    style={{ marginTop: 16, borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 12, alignItems: "center" }}
                >
                    <Text style={{ fontWeight: "600" }}>View Exact Stats</Text>
                </Pressable>

                <Pressable
                    onPress={() => router.replace("/home")}
                    style={{ marginTop: 10, borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingVertical: 12, alignItems: "center" }}
                >
                    <Text style={{ fontWeight: "600" }}>Return to Home</Text>
                </Pressable>
            </View>
        </ScrollView>
    )
}
