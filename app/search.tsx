import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { searchQuran, type SearchResult } from "@/lib/islamic-services";
import { useThemeContext } from "@/lib/theme-provider";

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useThemeContext();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("ابحث بكلمة من الآية للوصول السريع إلى موضعها في المصحف.");
  const runSearch = async () => { const value = query.trim(); if (value.length < 2) { setNotice("اكتب حرفين على الأقل لبدء البحث."); return; } setLoading(true); setNotice(""); try { const found = await searchQuran(value); setResults(found); if (!found.length) setNotice("لا توجد نتائج مطابقة لهذه العبارة."); } catch { setNotice("تعذر تنفيذ البحث الآن. تحقق من اتصال الإنترنت ثم حاول مجدداً."); } finally { setLoading(false); } };
  return <AppShell title="البحث في الآيات" subtitle="ابحث في نص المصحف" back>
    <View style={styles.container}><View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}><Pressable onPress={runSearch} style={({ pressed }) => [styles.searchButton, { backgroundColor: colors.primary, opacity: pressed ? 0.78 : 1 }]}><MaterialIcons name="search" color="#FFFFFF" size={20} /></Pressable><TextInput value={query} onChangeText={setQuery} onSubmitEditing={runSearch} placeholder="مثال: الحمد لله" placeholderTextColor={colors.muted} textAlign="right" style={[styles.input, { color: colors.foreground }]} returnKeyType="search" /></View>
      {loading ? <ActivityIndicator color={colors.primary} style={styles.loader} /> : null}
      {!loading && notice ? <View style={[styles.notice, { backgroundColor: `${colors.primary}0D` }]}><MaterialIcons name="info-outline" size={19} color={colors.primary} /><Text style={[styles.noticeText, { color: colors.muted }]}>{notice}</Text></View> : null}
      <FlatList data={results} keyExtractor={(item, index) => `${item.surah}-${item.ayah}-${index}`} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => router.push(`/quran-reader?surah=${item.surah}&ayah=${item.ayah}` as any)} style={({ pressed }) => [styles.result, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}><View style={styles.resultMeta}><Text style={[styles.resultName, { color: colors.primary }]}>سورة {item.surahName} · آية {item.ayah}</Text><MaterialIcons name="open-in-new" size={17} color={colors.muted} /></View><Text style={[styles.resultText, { color: colors.foreground }]} numberOfLines={3}>{item.text}</Text></Pressable>} />
    </View>
  </AppShell>;
}

const styles = StyleSheet.create({ container: { flex: 1, paddingHorizontal: 20 }, searchBox: { height: 56, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", alignItems: "center", padding: 6, gap: 7 }, searchButton: { width: 43, height: 43, borderRadius: 14, alignItems: "center", justifyContent: "center" }, input: { flex: 1, height: "100%", fontSize: 15 }, loader: { marginTop: 32 }, notice: { flexDirection: "row", gap: 8, padding: 14, borderRadius: 14, marginTop: 16, alignItems: "center" }, noticeText: { flex: 1, textAlign: "right", fontSize: 13, lineHeight: 20 }, list: { gap: 10, paddingVertical: 16, paddingBottom: 32 }, result: { padding: 15, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth }, resultMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }, resultName: { fontSize: 12, fontWeight: "800" }, resultText: { fontFamily: "serif", fontSize: 17, lineHeight: 29, textAlign: "right" } });
