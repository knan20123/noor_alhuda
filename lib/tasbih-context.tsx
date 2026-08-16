import AsyncStorage from "@react-native-async-storage/async-storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { usePathname, useRouter } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { tasbihPresets, type TasbihPreset } from "@/lib/islamic-data";
import { useThemeContext } from "@/lib/theme-provider";

export type TasbihState = {
  count: number;
  totalToday: number;
  date: string;
  goal: number;
  dhikr: string;
  completedRounds: number;
  floatingEnabled: boolean;
};

type TasbihContextValue = {
  hydrated: boolean;
  state: TasbihState;
  increment: () => void;
  decrement: () => void;
  resetRound: () => void;
  newRound: () => void;
  selectPreset: (preset: TasbihPreset) => void;
  setGoal: (goal: number) => void;
  setFloatingEnabled: (enabled: boolean) => void;
};

const STORAGE_KEY = "noor-tasbih-state";
const todayKey = () => new Date().toLocaleDateString("en-CA");
const defaultState: TasbihState = {
  count: 0,
  totalToday: 0,
  date: todayKey(),
  goal: tasbihPresets[0].goal,
  dhikr: tasbihPresets[0].text,
  completedRounds: 0,
  floatingEnabled: true,
};
const TasbihContext = createContext<TasbihContextValue | null>(null);

function freshDailyState(state: TasbihState): TasbihState {
  if (state.date === todayKey()) return state;
  return { ...state, date: todayKey(), count: 0, totalToday: 0, completedRounds: 0 };
}

function vibrate(kind: "light" | "medium" | "success") {
  if (Platform.OS === "web") return;
  if (kind === "success") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  else Haptics.impactAsync(kind === "medium" ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
}

export function TasbihProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<TasbihState>(defaultState);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<TasbihState>;
      setState((current) => freshDailyState({ ...current, ...parsed, floatingEnabled: parsed.floatingEnabled ?? true, date: parsed.date ?? todayKey() }));
    }).catch(() => undefined).finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [hydrated, state]);

  const increment = useCallback(() => setState((current) => {
    const fresh = freshDailyState(current);
    if (fresh.count >= fresh.goal) return fresh;
    const nextCount = fresh.count + 1;
    vibrate(nextCount === fresh.goal ? "success" : "light");
    return { ...fresh, count: nextCount, totalToday: fresh.totalToday + 1, completedRounds: nextCount === fresh.goal ? fresh.completedRounds + 1 : fresh.completedRounds };
  }), []);
  const decrement = useCallback(() => setState((current) => {
    const fresh = freshDailyState(current);
    if (!fresh.count) return fresh;
    vibrate("light");
    return { ...fresh, count: fresh.count - 1, totalToday: Math.max(0, fresh.totalToday - 1) };
  }), []);
  const resetRound = useCallback(() => { vibrate("medium"); setState((current) => ({ ...freshDailyState(current), count: 0 })); }, []);
  const newRound = useCallback(() => setState((current) => ({ ...freshDailyState(current), count: 0 })), []);
  const selectPreset = useCallback((preset: TasbihPreset) => setState((current) => ({ ...freshDailyState(current), dhikr: preset.text, goal: preset.goal, count: 0 })), []);
  const setGoal = useCallback((goal: number) => setState((current) => ({ ...freshDailyState(current), goal, count: 0 })), []);
  const setFloatingEnabled = useCallback((floatingEnabled: boolean) => setState((current) => ({ ...freshDailyState(current), floatingEnabled })), []);

  const value = useMemo(() => ({ hydrated, state, increment, decrement, resetRound, newRound, selectPreset, setGoal, setFloatingEnabled }), [hydrated, state, increment, decrement, resetRound, newRound, selectPreset, setGoal, setFloatingEnabled]);
  return <TasbihContext.Provider value={value}>{children}</TasbihContext.Provider>;
}

export function useTasbih() {
  const context = useContext(TasbihContext);
  if (!context) throw new Error("useTasbih must be used within TasbihProvider");
  return context;
}

export function FloatingTasbih() {
  const { colors } = useThemeContext();
  const { state, increment, setFloatingEnabled } = useTasbih();
  const [expanded, setExpanded] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  if (!state.floatingEnabled || pathname === "/quran-reader") return null;
  return <View pointerEvents="box-none" style={styles.layer}>
    <View style={styles.stack}>
      {expanded ? <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}><Text numberOfLines={1} style={[styles.cardDhikr, { color: colors.foreground }]}>{state.dhikr}</Text><Pressable accessibilityRole="button" accessibilityLabel="إخفاء المسبحة العائمة" onPress={() => setFloatingEnabled(false)} style={({ pressed }) => [styles.close, { backgroundColor: colors.background, opacity: pressed ? 0.62 : 1 }]}><MaterialIcons name="close" color={colors.muted} size={18} /></Pressable></View>
        <Text style={[styles.cardHint, { color: colors.muted }]}>اضغط الدائرة للتسبيح من أي شاشة</Text>
        <Pressable accessibilityRole="button" onPress={() => { setExpanded(false); router.push("/tasbih" as any); }} style={({ pressed }) => [styles.openButton, { backgroundColor: `${colors.primary}12`, opacity: pressed ? 0.62 : 1 }]}><Text style={[styles.openText, { color: colors.primary }]}>فتح المسبحة</Text><MaterialIcons name="open-in-new" color={colors.primary} size={16} /></Pressable>
      </View> : null}
      <Pressable accessibilityRole="button" accessibilityLabel="تسبيح من المسبحة العائمة" onPress={increment} onLongPress={() => setExpanded((current) => !current)} delayLongPress={350} style={({ pressed }) => [styles.bubble, { backgroundColor: colors.primary, borderColor: `${colors.accent}90`, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
        <Text style={styles.bubbleCount}>{state.count}</Text><Text numberOfLines={1} style={styles.bubbleLabel}>{state.dhikr}</Text>
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  layer: { position: "absolute", inset: 0, zIndex: 1000, elevation: 1000, alignItems: "flex-end", justifyContent: "flex-end", paddingRight: 16, paddingBottom: 88 },
  stack: { alignItems: "flex-end", gap: 9 },
  bubble: { width: 74, height: 74, borderRadius: 37, borderWidth: 3, alignItems: "center", justifyContent: "center", paddingHorizontal: 7, shadowColor: "#000", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.22, shadowRadius: 10 },
  bubbleCount: { color: "#FFFFFF", fontSize: 24, fontWeight: "800", lineHeight: 28 },
  bubbleLabel: { color: "rgba(255,255,255,0.86)", fontSize: 9, fontWeight: "700", marginTop: 1, maxWidth: 58, textAlign: "center" },
  card: { width: 204, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardDhikr: { flex: 1, textAlign: "right", fontSize: 13, fontWeight: "800" },
  close: { width: 29, height: 29, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  cardHint: { textAlign: "right", fontSize: 10, lineHeight: 16, marginTop: 7 },
  openButton: { alignSelf: "flex-end", minHeight: 31, borderRadius: 10, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 4, marginTop: 9 },
  openText: { fontSize: 10, fontWeight: "800" },
});
