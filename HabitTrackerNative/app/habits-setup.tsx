import React, { useMemo, useState } from "react"
import { View, Text, Switch, Pressable, FlatList } from "react-native"
import { useRouter } from "expo-router"

type Habit = { id: string; label: string }

const DEFAULTS: Habit[] = [
  { id: "water", label: "Drink Water" },
  { id: "walk", label: "Walk 10–15 min" },
  { id: "read", label: "Read 10 min" },
  { id: "breath", label: "Breathing 3 min" }
]

export default function HabitsSetup() {
  const router = useRouter()
  const [picked, setPicked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DEFAULTS.map(h => [h.id, true]))
  )

  const selectedCount = useMemo(
    () => Object.values(picked).filter(Boolean).length,
    [picked]
  )

  const toggle = (id: string) =>
    setPicked(p => ({ ...p, [id]: !p[id] }))

  return (
    <View style={{ flex: 1, backgroundColor: "white", padding: 24, paddingTop: 56 }}>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 8 }}>Habits Setup</Text>
      <Text style={{ color: "#374151", marginBottom: 16 }}>
        pick a few defaults to start. you can add your own next.
      </Text>

      <FlatList
        data={DEFAULTS}
        keyExtractor={(h) => h.id}
        renderItem={({ item }) => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              borderWidth: 1,
              borderColor: "#e5e7eb",
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              marginBottom: 12
            }}
          >
            <Text style={{ fontSize: 16 }}>{item.label}</Text>
            <Switch value={!!picked[item.id]} onValueChange={() => toggle(item.id)} />
          </View>
        )}
        style={{ marginBottom: 16 }}
      />

      <Text style={{ color: "#6b7280", marginBottom: 12 }}>
        selected: {selectedCount}
      </Text>

      <Pressable
        // TODO save to supabase
        onPress={() => router.push({ pathname: "/add-habit", params: {
          // TODO for now
          selected: JSON.stringify(picked)
        } })}
        style={{
          backgroundColor: "black",
          borderRadius: 12,
          paddingVertical: 14,
          alignItems: "center",
          marginBottom: 10
        }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Continue</Text>
      </Pressable>

      <Pressable
        onPress={() => router.back()}
        style={{
          backgroundColor: "#e5e7eb",
          borderRadius: 10,
          paddingVertical: 10,
          alignItems: "center"
        }}
      >
        <Text>Back</Text>
      </Pressable>
    </View>
  )
}
