import * as FileSystem from "expo-file-system"
import { supabase } from "./supabaseClient"

export type Minutes = 5 | 15 | 30
export type Habit = { id: string; label: string; minutes: Minutes; enabled: boolean }

export type LogEntry =
    | {
        ts: string
        action: "cancelled"
        reason: "something-came-up" | "not-up-for-it"
        habitId: string
        habitLabel: string
        minutes: Minutes
        distressBefore: number
    }
    | {
        ts: string
        action: "completed"
        habitId: string
        habitLabel: string
        minutes: Minutes
        distressBefore: number
        distressAfter: number
    }

export const FILES = {
    habitsSeed: require("../data/habits.json"),
    habitsSandbox: FileSystem.documentDirectory! + "habits.json",
}

export async function ensureHabits(): Promise<Habit[]> {
    const info = await FileSystem.getInfoAsync(FILES.habitsSandbox)
    if (!info.exists) {
        await FileSystem.writeAsStringAsync(
            FILES.habitsSandbox,
            JSON.stringify(FILES.habitsSeed, null, 2)
        )
    }
    const txt = await FileSystem.readAsStringAsync(FILES.habitsSandbox)
    const parsed = JSON.parse(txt) as { habits: Habit[] }
    return parsed.habits
}

export async function saveHabits(habits: Habit[]) {
    await FileSystem.writeAsStringAsync(
        FILES.habitsSandbox,
        JSON.stringify({ habits }, null, 2)
    )
}

export async function readLog(): Promise<LogEntry[]> {
    const { data: sess } = await supabase.auth.getSession()
    const uid = sess.session?.user?.id
    if (!uid) return []

    const { data, error } = await supabase
        .from("logs")
        .select("*")
        .eq("user_id", uid)
        .order("ts", { ascending: false })

    if (error || !data) return []

    return data.map(row => {
        if (row.action === "completed") {
            return {
                ts: row.ts,
                action: "completed",
                habitId: row.habit_id,
                habitLabel: row.habit_label,
                minutes: row.minutes as Minutes,
                distressBefore: row.distress_before,
                distressAfter: row.distress_after,
            } as LogEntry
        } else {
            return {
                ts: row.ts,
                action: "cancelled",
                reason: (row.reason ?? "something-came-up") as "something-came-up" | "not-up-for-it",
                habitId: row.habit_id,
                habitLabel: row.habit_label,
                minutes: row.minutes as Minutes,
                distressBefore: row.distress_before,
            } as LogEntry
        }
    })
}

export async function appendLog(entry: LogEntry) {
    const { data: sess } = await supabase.auth.getSession()
    const uid = sess.session?.user?.id
    if (!uid) throw new Error("Not signed in")

    const base = {
        user_id: uid,
        ts: entry.ts,
        habit_id: entry.habitId,
        habit_label: entry.habitLabel,
        minutes: entry.minutes,
        distress_before: entry.distressBefore,
    }

    const row =
        entry.action === "completed"
            ? {
                ...base,
                action: "completed",
                distress_after: entry.distressAfter,
                reason: null,
            }
            : {
                ...base,
                action: "cancelled",
                distress_after: null,
                reason: entry.reason,
            }

    const { error } = await supabase.from("logs").insert(row)
    if (error) throw error
}

export async function clearLog() {
    const { data: sess } = await supabase.auth.getSession()
    const uid = sess.session?.user?.id
    if (!uid) return
    const { error } = await supabase.from("logs").delete().eq("user_id", uid)
    if (error) throw error
}
