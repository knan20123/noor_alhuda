import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { surahs, type SurahInfo } from "@/lib/islamic-data";
import { useThemeContext } from "@/lib/theme-provider";

export default function QuranScreen() {
  const router = useRouter();
  const { colors } = useThemeContext();
  const [query, setQuery] = useState("");
  const data = useMemo(() => surahs.filter((surah) => surah.name.includes(query.trim()) || String(surah.number) === query.trim()), [query]);
  return <AppShell title="المصحف الشريف" subtitle="١١٤ سورة بين يديك" rightAction={{ icon: "search", label: "بحث في الآيات", onPress: () => router.push("/search" as any) }}>
    <View style={styles.container}>
      <Pressable accessibilityRole="button" onPress={() => router.push("/quran-reader?surah=1" as any)} style={({ pressed }) => [styles.lastRead, { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 }]}><View><Text style={styles.lastLabel}>آخر قراءة</Text><Text style={styles.lastTitle}>سورة الفاتحة</Text><Text style={styles.lastSub}>اضغط للمتابعة من البداية</Text></View><View style={styles.readCircle}><MaterialIcons name="play-arrow" size={25} color={colors.primary} /></View></Pressable>
      <View style={[styles.searchWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}><MaterialIcons name="search" size={21} color={colors.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="ابحث باسم السورة أو رقمها" placeholderTextColor={colors.muted} textAlign="right" style={[styles.input, { color: colors.foreground }]} returnKeyType="done" /></View>
      <FlatList data={data} keyExtractor={(item) => String(item.number)} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false} renderItem={({ item }) => <SurahRow surah={item} onPress={() => router.push(`/quran-reader?surah=${item.number}` as any)} />} />
    </View>
  </AppShell>;
}

function SurahRow({ surah, onPress }: { surah: SurahInfo; onPress: () => void }) {
  const { colors } = useThemeContext();
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}><View style={styles.surahMeta}><View style={[styles.number, { backgroundColor: `${colors.primary}14` }]}><Text style={[styles.numberText, { color: colors.primary }]}>{surah.number}</Text></View><View><Text style={[styles.surahName, { color: colors.foreground }]}>{surah.name}</Text><Text style={[styles.surahSub, { color: colors.muted }]}>{surah.revelation} · {surah.ayahs} آية</Text></View></View><MaterialIcons name="chevron-left" color={colors.muted} size={25} /></Pressable>;
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 }, lastRead: { minHeight: 108, borderRadius: 22, paddingHorizontal: 20, paddingVertical: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, lastLabel: { color: "rgba(255,255,255,0.76)", fontSize: 12, fontWeight: "700", textAlign: "right" }, lastTitle: { color: "#FFFFFF", fontSize: 23, fontWeight: "800", textAlign: "right", marginTop: 3 }, lastSub: { color: "rgba(255,255,255,0.88)", fontSize: 12, textAlign: "right", marginTop: 3 }, readCircle: { width: 45, height: 45, borderRadius: 22.5, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
  searchWrap: { height: 52, flexDirection: "row", alignItems: "center", borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, paddingHorizontal: 14, gap: 8, marginTop: 16 }, input: { flex: 1, fontSize: 14, height: "100%" }, list: { gap: 9, paddingVertical: 16, paddingBottom: 32 }, row: { minHeight: 74, borderWidth: StyleSheet.hairlineWidth, borderRadius: 17, paddingHorizontal: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, surahMeta: { flexDirection: "row", alignItems: "center", gap: 12 }, number: { width: 37, height: 37, borderRadius: 12, alignItems: "center", justifyContent: "center" }, numberText: { fontSize: 13, fontWeight: "800" }, surahName: { fontSize: 16, fontWeight: "800", textAlign: "right" }, surahSub: { fontSize: 11, marginTop: 3, textAlign: "right" },
});
