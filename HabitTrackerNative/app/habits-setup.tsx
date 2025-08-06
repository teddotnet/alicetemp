import React, { useEffect, useMemo, useRef, useState } from "react"
import {
  View,
  Text,
  Pressable,
  TextInput,
  Alert,
  ScrollView,
  StyleSheet,
  View as RNView,
} from "react-native"
import { useRouter } from "expo-router"
import * as FileSystem from "expo-file-system"
import {
  PanGestureHandler,
  State,
  PanGestureHandlerStateChangeEvent,
  PanGestureHandlerGestureEvent,
} from "react-native-gesture-handler"

const habitsSeed = require("../data/habits.json")

type Minutes = 5 | 15 | 30
type Habit = { id: string; label: string; minutes: Minutes; enabled: boolean }

const FILE = FileSystem.documentDirectory! + "habits.json"

export default function HabitsSetup() {
  const router = useRouter()
  const [habits, setHabits] = useState<Habit[]>([])
  const [addingFor, setAddingFor] = useState<Minutes | null>(null)
  const [newTitle, setNewTitle] = useState("")

  // drag state stuff
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragLabel, setDragLabel] = useState<string>("")
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 })

  // drop zones cosntants
  const zonesRef = useRef<{ [K in Minutes]?: { top: number; bottom: number } }>({})
  const zoneRefs = {
    5: useRef<RNView>(null),
    15: useRef<RNView>(null),
    30: useRef<RNView>(null),
  } as const

  // load or create habits data file
  useEffect(() => {
    ; (async () => {
      try {
        const info = await FileSystem.getInfoAsync(FILE)
        if (!info.exists) {
          await FileSystem.writeAsStringAsync(FILE, JSON.stringify(habitsSeed, null, 2))
        }
        const txt = await FileSystem.readAsStringAsync(FILE)
        const parsed = JSON.parse(txt) as { habits: Habit[] }
        setHabits(parsed.habits)
      } catch (e) {
        console.error("load habits failed", e)
        Alert.alert("Failed to load habits")
      }
    })()
  }, [])

  const save = async (next: Habit[]) => {
    setHabits(next)
    try {
      await FileSystem.writeAsStringAsync(FILE, JSON.stringify({ habits: next }, null, 2))
    } catch (e) {
      console.error("save habits failed", e)
    }
  }

  const group = (m: Minutes) => habits.filter(h => h.minutes === m)

  const toggle = (id: string) => {
    const next = habits.map(h => (h.id === id ? { ...h, enabled: !h.enabled } : h))
    save(next)
  }

  const del = (id: string) => {
    const next = habits.filter(h => h.id !== id)
    save(next)
  }

  const confirmAdd = () => {
    if (!addingFor) return
    const label = newTitle.trim()
    if (!label) {
      Alert.alert("Give it a name")
      return
    }
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    if (habits.some(h => h.id === id)) {
      Alert.alert("That habit already exists")
      return
    }
    const next = [...habits, { id, label, minutes: addingFor, enabled: true }]
    save(next)
    cancelAdd()
  }

  const cancelAdd = () => {
    setAddingFor(null)
    setNewTitle("")
  }

  const selectedCount = useMemo(() => habits.filter(h => h.enabled).length, [habits])

  const onChipPanEvent = (id: string) => (e: PanGestureHandlerGestureEvent) => {
    if (draggingId !== id) return
    const { absoluteX, absoluteY } = e.nativeEvent
    setDragPos({ x: absoluteX, y: absoluteY })
  }

  const onChipPanState = (item: Habit) => (e: PanGestureHandlerStateChangeEvent) => {
    const { state, absoluteX, absoluteY } = e.nativeEvent

    if (state === State.ACTIVE) {
      // drag starts only after passing activation thresholds, to avoid toggle triggering it
      setDraggingId(item.id)
      setDragLabel(item.label)
      setDragPos({ x: absoluteX, y: absoluteY })
    } else if (state === State.CHANGED) {
      if (draggingId === item.id) setDragPos({ x: absoluteX, y: absoluteY })
    } else if (state === State.END || state === State.CANCELLED || state === State.FAILED) {
      // if we were dragging, try to drop into a measured zone
      if (draggingId === item.id) {
        const y = dragPos.y
        let target: Minutes | null = null
          ; ([5, 15, 30] as Minutes[]).forEach(m => {
            const zone = zonesRef.current[m]
            if (zone && y >= zone.top && y <= zone.bottom) target = m
          })
        if (target && target !== item.minutes) {
          const next = habits.map(h => (h.id === item.id ? { ...h, minutes: target! } : h))
          save(next)
        }
      }

      // reset drag visuals (if pan never activated
      setDraggingId(null)
      setDragLabel("")
    }
  }

  // record each section's  Y range for drop
  const onZoneLayout = (m: Minutes) => () => {
    const ref =
      m === 5 ? zoneRefs[5] :
        m === 15 ? zoneRefs[15] :
          zoneRefs[30]

    ref.current?.measureInWindow?.((x, y, width, height) => {
      const pad = 8
      zonesRef.current[m] = { top: y - pad, bottom: y + height + pad }
    })
  }

  return (
    <View style={{ flex: 1, backgroundColor: "white" }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingTop: 56, paddingBottom: 80 }}
      >
        <Text style={{ fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 24 }}>
          Choose Your Habits
        </Text>

        <Section
          title="5 min activity"
          minutes={5}
          data={group(5)}
          toggle={toggle}
          del={del}
          startAdd={() => setAddingFor(5)}
          addingFor={addingFor}
          newTitle={newTitle}
          setNewTitle={setNewTitle}
          confirmAdd={confirmAdd}
          cancelAdd={cancelAdd}
          containerRef={zoneRefs[5]}
          onZoneLayout={onZoneLayout(5)}
          onChipPanEvent={onChipPanEvent}
          onChipPanState={onChipPanState}
        />


        <Section
          title="15 min activity"
          minutes={15}
          data={group(15)}
          toggle={toggle}
          del={del}
          startAdd={() => setAddingFor(15)}
          addingFor={addingFor}
          newTitle={newTitle}
          setNewTitle={setNewTitle}
          confirmAdd={confirmAdd}
          cancelAdd={cancelAdd}
          containerRef={zoneRefs[15]}
          onZoneLayout={onZoneLayout(15)}
          onChipPanEvent={onChipPanEvent}
          onChipPanState={onChipPanState}
        />

        <Section
          title="30 minute activity"
          minutes={30}
          data={group(30)}
          toggle={toggle}
          del={del}
          startAdd={() => setAddingFor(30)}
          addingFor={addingFor}
          newTitle={newTitle}
          setNewTitle={setNewTitle}
          confirmAdd={confirmAdd}
          cancelAdd={cancelAdd}
          containerRef={zoneRefs[30]}
          onZoneLayout={onZoneLayout(30)}
          onChipPanEvent={onChipPanEvent}
          onChipPanState={onChipPanState}
        />

        <Text style={{ color: "#6b7280", marginTop: 6, marginBottom: 14, textAlign: "center" }}>
          selected: {selectedCount}
        </Text>

        <Pressable
          onPress={() => router.push("/setup-complete")}
          style={{ backgroundColor: "black", borderRadius: 12, paddingVertical: 14, alignItems: "center" }}
        >
          <Text style={{ color: "white", fontWeight: "600" }}>Complete Setup</Text>
        </Pressable>
      </ScrollView>

      {/* drag ghost */}
      {draggingId && (
        <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>

          <View
            style={{
              position: "absolute",
              left: dragPos.x - 60,
              top: dragPos.y - 24,
              backgroundColor: "#111827",
              paddingVertical: 10,
              paddingHorizontal: 16,
              borderRadius: 12,
              shadowColor: "#000",
              shadowOpacity: 0.25,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 4 },
            }}
          >
            <Text style={{ color: "white", fontWeight: "700" }}>{dragLabel}</Text>
          </View>
        </View>
      )}
    </View>
  )
}

type SectionProps = {
  title: string
  minutes: Minutes
  data: Habit[]
  toggle: (id: string) => void
  del: (id: string) => void
  startAdd: () => void
  addingFor: Minutes | null
  newTitle: string
  setNewTitle: (s: string) => void
  confirmAdd: () => void
  cancelAdd: () => void
  containerRef: React.RefObject<RNView>
  onZoneLayout: () => void
  onChipPanEvent: (id: string) => (e: PanGestureHandlerGestureEvent) => void
  onChipPanState: (h: Habit) => (e: PanGestureHandlerStateChangeEvent) => void
}

function Section({
  title,
  minutes,
  data,
  toggle,
  del,
  startAdd,
  addingFor,
  newTitle,
  setNewTitle,
  confirmAdd,
  cancelAdd,
  containerRef,
  onZoneLayout,
  onChipPanEvent,
  onChipPanState,
}: SectionProps) {
  return (
    <View ref={containerRef} onLayout={onZoneLayout} style={{ marginBottom: 24 }}>
      <Text style={{ fontWeight: "600", marginBottom: 12 }}>{title}</Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {data.map(item => (
          <View
            key={item.id}
            style={{ flexDirection: "row", alignItems: "center", marginRight: 10, marginBottom: 10 }}
          >
            <PanGestureHandler
              onGestureEvent={onChipPanEvent(item.id)}
              onHandlerStateChange={onChipPanState(item)}

              // start pan only after moving >12px in any axis
              activeOffsetX={[-12, 12]}
              activeOffsetY={[-12, 12]}
            >
              <View>
                <Pressable
                  onPress={() => toggle(item.id)} // tap toggles and drag begins only afterr thresholds
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: item.enabled ? "#111827" : "#e5e7eb",
                    backgroundColor: item.enabled ? "#111827" : "white",
                  }}
                >
                  <Text style={{ color: item.enabled ? "white" : "#111827", fontWeight: "600" }}>
                    {item.label}
                  </Text>
                </Pressable>
              </View>
            </PanGestureHandler>

            <Pressable
              onPress={() => del(item.id)}
              accessibilityLabel={`Delete ${item.label}`}
              style={{
                marginLeft: 6,
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: "#F3F4F6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontWeight: "800" }}>×</Text>
            </Pressable>
          </View>
        ))}

        <Pressable
          onPress={startAdd}
          style={{
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#e5e7eb",
            backgroundColor: "white",
            marginRight: 10,
            marginBottom: 10,
          }}
        >
          <Text style={{ fontWeight: "600" }}>Add+</Text>
        </Pressable>
      </View>

      {addingFor === minutes && (
        <View style={{ flexDirection: "row", marginTop: 6 }}>
          <TextInput
            value={newTitle}
            onChangeText={setNewTitle}
            placeholder="Custom habit"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#e5e7eb",
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              marginRight: 8,
            }}
          />
          <Pressable
            onPress={confirmAdd}
            style={{
              backgroundColor: "black",
              borderRadius: 10,
              paddingHorizontal: 14,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "700" }}>Add</Text>
          </Pressable>
          <Pressable
            onPress={cancelAdd}
            style={{
              marginLeft: 8,
              backgroundColor: "#e5e7eb",
              borderRadius: 10,
              paddingHorizontal: 14,
              justifyContent: "center",
            }}
          >
            <Text>Cancel</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}
