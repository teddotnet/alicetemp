import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

let inited = false

export async function initNotifications() {
    if (inited) return
    inited = true

    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    })

    const { status } = await Notifications.getPermissionsAsync()
    if (status !== "granted") {
        await Notifications.requestPermissionsAsync()
    }

    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("timer", {
            name: "Timer",
            importance: Notifications.AndroidImportance.HIGH,
            sound: undefined,
            vibrationPattern: [0, 250, 250, 250],
        })
    }
}

export async function scheduleEndNotification(endAt: number, habitLabel: string, minutes: number) {
    const id = await Notifications.scheduleNotificationAsync({
        content: {
            title: "Time’s up",
            body: `${habitLabel} (${minutes}m) finished`,
            priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: new Date(endAt),
    })
    return id
}

export async function cancelNotification(id?: string | null) {
    if (!id) return
    try { await Notifications.cancelScheduledNotificationAsync(id) } catch { }
}
