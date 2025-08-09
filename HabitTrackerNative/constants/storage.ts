import * as FileSystem from "expo-file-system"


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
    logSandbox: FileSystem.documentDirectory! + "log.json",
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
    const info = await FileSystem.getInfoAsync(FILES.logSandbox)
    if (!info.exists) {
        await FileSystem.writeAsStringAsync(
            FILES.logSandbox, JSON.stringify({ entries: [] }, null, 2))
        return []
    }
    const txt = await FileSystem.readAsStringAsync(FILES.logSandbox)
    const parsed = JSON.parse(txt) as { entries: LogEntry[] }
    return parsed.entries || []
}

export async function appendLog(entry: LogEntry) {
    const entries = await readLog()
    entries.push(entry)

    await FileSystem.writeAsStringAsync(
        FILES.logSandbox,
        JSON.stringify({ entries }, null, 2)
    )
}


export async function clearLog() {
    await FileSystem.writeAsStringAsync(
        FILES.logSandbox,
        JSON.stringify({ entries: [] }, null, 2)
    )
}