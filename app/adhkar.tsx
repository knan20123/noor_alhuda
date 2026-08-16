import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { adhkarSections } from "@/lib/islamic-data";
import { useThemeContext } from "@/lib/theme-provider";

export default function AdhkarScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const { colors } = useThemeContext();
  const selected = useMemo(() => adhkarSections.find((item) => item.id === section) ?? adhkarSections[0], [section]);
  const [counts, setCounts] = useState<number[]>(() => selected.items.map(() => 0));
  return <AppShell title={selected.title} subtitle={selected.subtitle} back>
    <FlatList data={selected.items} keyExtractor={(_, index) => `${selected.id}-${index}`} contentContainerStyle={styles.list} renderItem={({ item, index }) => { const done = counts[index] >= item.count; return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: done ? `${colors.success}55` : colors.border }]}><Text style={[styles.text, { color: colors.foreground }]}>{item.text}</Text><View style={styles.footer}><Text style={[styles.target, { color: done ? colors.success : colors.muted }]}>{done ? "مكتمل" : `التكرار ${item.count} مرات`}</Text><Pressable accessibilityRole="button" onPress={() => setCounts((current) => current.map((value, currentIndex) => currentIndex === index ? Math.min(value + 1, item.count) : value))} style={({ pressed }) => [styles.counter, { backgroundColor: done ? `${colors.success}15` : `${colors.primary}12`, opacity: pressed ? 0.65 : 1 }]}><Text style={[styles.countText, { color: done ? colors.success : colors.primary }]}>{counts[index]} / {item.count}</Text></Pressable></View></View>; }} />
  </AppShell>;
}

const styles = StyleSheet.create({ list: { padding: 20, gap: 12, paddingBottom: 34 }, card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18 }, text: { fontFamily: "serif", fontSize: 19, lineHeight: 34, textAlign: "right" }, footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 }, target: { fontSize: 11, fontWeight: "700" }, counter: { minWidth: 74, height: 36, borderRadius: 13, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 }, countText: { fontSize: 12, fontWeight: "800" } });
