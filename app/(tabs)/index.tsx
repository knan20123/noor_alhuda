import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { defaultTimings } from "@/lib/islamic-data";
import { fetchPrayerTimesByCity, prayerNames, type PrayerTimings } from "@/lib/islamic-services";
import { themeOptions, useThemeContext } from "@/lib/theme-provider";

function formatDate(date: Date, calendar?: string) {
  try { return new Intl.DateTimeFormat(calendar ?? "ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(date); } catch { return date.toLocaleDateString("ar-EG"); }
}

export default function HomeScreen() {
  const router = useRouter();
  const { colors, theme, setTheme } = useThemeContext();
  const [timings, setTimings] = useState<PrayerTimings>(defaultTimings);
  const [city, setCity] = useState("الرياض");
  const today = useMemo(() => new Date(), []);

  useEffect(() => { fetchPrayerTimesByCity("Riyadh", "Saudi Arabia").then(setTimings).catch(() => undefined); }, []);
  const nextPrayer = prayerNames.find((item) => item.key !== "Sunrise") ?? prayerNames[0];
  const themeLabel = themeOptions.find((item) => item.key === theme)?.shortName ?? "زمردي";
  const toggleTheme = () => {
    const currentIndex = themeOptions.findIndex((item) => item.key === theme);
    setTheme(themeOptions[(currentIndex + 1) % themeOptions.length].key);
  };

  return (
    <AppShell title="نور الهدى" subtitle="رفيقك للعبادة اليومية" rightAction={{ icon: "palette", label: "تبديل الثيم", onPress: toggleTheme }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.dateRow, { borderColor: colors.border }]}><View><Text style={[styles.gregorian, { color: colors.foreground }]}>{formatDate(today)}</Text><Text style={[styles.hijri, { color: colors.primary }]}>{formatDate(today, "ar-SA-u-ca-islamic")}</Text></View><View style={[styles.themeChip, { backgroundColor: colors.surface }]}><MaterialIcons name="auto-awesome" size={16} color={colors.accent} /><Text style={[styles.themeText, { color: colors.muted }]}>{themeLabel}</Text></View></View>

        <Pressable accessibilityRole="button" onPress={() => router.push("/prayer-times" as any)} style={({ pressed }) => [styles.prayerHero, { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 }]}>
          <View style={styles.heroOrnament}><MaterialIcons name="mosque" size={64} color="rgba(255,255,255,0.16)" /></View>
          <View><Text style={styles.heroLabel}>الصلاة القادمة</Text><Text style={styles.heroTitle}>{nextPrayer.label}</Text><Text style={styles.heroCity}>{city} · {timings[nextPrayer.key]}</Text></View>
          <View style={styles.heroArrow}><MaterialIcons name="arrow-back" size={21} color="#FFFFFF" /></View>
        </Pressable>

        <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, { color: colors.foreground }]}>مواقيت اليوم</Text><Pressable onPress={() => router.push("/prayer-times" as any)}><Text style={[styles.sectionAction, { color: colors.primary }]}>عرض الكل</Text></Pressable></View>
        <View style={[styles.timingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {prayerNames.filter((item) => item.key !== "Sunrise").map((item, index) => <View key={item.key} style={[styles.timingItem, index > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border } : null]}><View style={styles.timingName}><View style={[styles.timingIcon, { backgroundColor: `${colors.primary}12` }]}><MaterialIcons name={item.icon as any} size={17} color={colors.primary} /></View><Text style={[styles.timingLabel, { color: colors.foreground }]}>{item.label}</Text></View><Text style={[styles.timingValue, { color: colors.foreground }]}>{timings[item.key]}</Text></View>)}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 8 }]}>مساحتك اليومية</Text>
        <View style={styles.grid}>
          <FeatureTile icon="menu-book" title="المصحف" subtitle="وردك اليوم" color={colors.primary} onPress={() => router.push("/(tabs)/quran" as any)} />
          <FeatureTile icon="explore" title="القبلة" subtitle="اتجاه الكعبة" color={colors.accent} onPress={() => router.push("/(tabs)/qibla" as any)} />
          <FeatureTile icon="auto-awesome" title="الأذكار" subtitle="طمأنينة القلب" color={colors.primary} onPress={() => router.push("/(tabs)/worship" as any)} />
          <FeatureTile icon="calendar-month" title="التقويم" subtitle="هجري وميلادي" color={colors.accent} onPress={() => router.push("/calendar" as any)} />
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push("/tasbih" as any)} style={({ pressed }) => [styles.wordCard, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.75 : 1 }]}><View style={[styles.wordIcon, { backgroundColor: `${colors.accent}18` }]}><MaterialIcons name="touch-app" color={colors.accent} size={26} /></View><View style={styles.wordBody}><Text style={[styles.wordTitle, { color: colors.foreground }]}>سبّح بحمد ربك</Text><Text style={[styles.wordText, { color: colors.muted }]}>أكمل وردك من التسبيح بخطوة واحدة</Text></View><MaterialIcons name="chevron-left" color={colors.muted} size={24} /></Pressable>
      </ScrollView>
    </AppShell>
  );
}

function FeatureTile({ icon, title, subtitle, color, onPress }: { icon: React.ComponentProps<typeof MaterialIcons>["name"]; title: string; subtitle: string; color: string; onPress: () => void }) {
  const { colors } = useThemeContext();
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.tile, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.72 : 1 }]}><View style={[styles.tileIcon, { backgroundColor: `${color}18` }]}><MaterialIcons name={icon} size={23} color={color} /></View><Text style={[styles.tileTitle, { color: colors.foreground }]}>{title}</Text><Text style={[styles.tileSubtitle, { color: colors.muted }]}>{subtitle}</Text></Pressable>;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 18 }, dateRow: { minHeight: 56, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 12 }, gregorian: { fontSize: 15, fontWeight: "700", textAlign: "right", lineHeight: 23 }, hijri: { fontSize: 13, fontWeight: "600", textAlign: "right", lineHeight: 21 }, themeChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16 }, themeText: { fontSize: 11, fontWeight: "700" },
  prayerHero: { minHeight: 150, padding: 22, borderRadius: 26, justifyContent: "center", overflow: "hidden" }, heroOrnament: { position: "absolute", left: 12, bottom: 12 }, heroLabel: { color: "rgba(255,255,255,0.78)", fontSize: 13, fontWeight: "700", textAlign: "right" }, heroTitle: { color: "#FFFFFF", fontSize: 29, fontWeight: "800", lineHeight: 41, textAlign: "right", marginTop: 2 }, heroCity: { color: "rgba(255,255,255,0.9)", fontSize: 14, textAlign: "right", marginTop: 3 }, heroArrow: { position: "absolute", left: 22, top: 62, width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.16)" },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 }, sectionTitle: { fontSize: 18, fontWeight: "800", lineHeight: 28, textAlign: "right" }, sectionAction: { fontSize: 13, fontWeight: "700" }, timingCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 20, overflow: "hidden" }, timingItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 47, paddingHorizontal: 14 }, timingName: { flexDirection: "row", alignItems: "center", gap: 9 }, timingIcon: { width: 29, height: 29, borderRadius: 14.5, alignItems: "center", justifyContent: "center" }, timingLabel: { fontSize: 14, fontWeight: "700" }, timingValue: { fontSize: 15, fontWeight: "800" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, tile: { width: "47.8%", borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 14, minHeight: 132 }, tileIcon: { width: 42, height: 42, borderRadius: 15, alignItems: "center", justifyContent: "center", alignSelf: "flex-end" }, tileTitle: { marginTop: 13, fontSize: 16, fontWeight: "800", textAlign: "right" }, tileSubtitle: { marginTop: 3, fontSize: 11, lineHeight: 17, textAlign: "right" },
  wordCard: { minHeight: 82, borderRadius: 19, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", alignItems: "center", padding: 13, gap: 11, marginTop: 2 }, wordIcon: { width: 50, height: 50, alignItems: "center", justifyContent: "center", borderRadius: 16 }, wordBody: { flex: 1 }, wordTitle: { fontSize: 15, fontWeight: "800", textAlign: "right" }, wordText: { fontSize: 11, lineHeight: 17, marginTop: 3, textAlign: "right" },
});
