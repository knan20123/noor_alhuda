import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { useThemeContext } from "@/lib/theme-provider";

export default function WorshipScreen() {
  const router = useRouter();
  const { colors } = useThemeContext();
  return <AppShell title="الذكر والدعاء" subtitle="وردٌ يحيي القلب">
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Pressable accessibilityRole="button" onPress={() => router.push("/tasbih" as any)} style={({ pressed }) => [styles.hero, { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 }]}><View><Text style={styles.heroLabel}>مسبحة اليوم</Text><Text style={styles.heroTitle}>سبحان الله</Text><Text style={styles.heroSub}>ابدأ عدّك واستمر حيث توقفت</Text></View><View style={styles.heroCircle}><Text style={[styles.heroCount, { color: colors.primary }]}>٠</Text></View></Pressable>
      <WorshipAction icon="wb-sunny" title="أذكار الصباح" description="استقبال اليوم بطُمأنينة" color={colors.accent} onPress={() => router.push("/adhkar?section=morning" as any)} />
      <WorshipAction icon="nights-stay" title="أذكار المساء" description="ورد المساء قبل نهاية اليوم" color={colors.primary} onPress={() => router.push("/adhkar?section=evening" as any)} />
      <WorshipAction icon="mosque" title="أذكار بعد الصلاة" description="تسبيح واستغفار عقب الفريضة" color={colors.accent} onPress={() => router.push("/adhkar?section=prayer" as any)} />
      <WorshipAction icon="volunteer-activism" title="الأدعية" description="أدعية جامعة لمواقف يومك" color={colors.primary} onPress={() => router.push("/duas" as any)} />
    </ScrollView>
  </AppShell>;
}

function WorshipAction({ icon, title, description, color, onPress }: { icon: React.ComponentProps<typeof MaterialIcons>["name"]; title: string; description: string; color: string; onPress: () => void }) {
  const { colors } = useThemeContext();
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}><View style={[styles.actionIcon, { backgroundColor: `${color}16` }]}><MaterialIcons name={icon} size={26} color={color} /></View><View style={styles.actionBody}><Text style={[styles.actionTitle, { color: colors.foreground }]}>{title}</Text><Text style={[styles.actionDescription, { color: colors.muted }]}>{description}</Text></View><MaterialIcons name="chevron-left" size={25} color={colors.muted} /></Pressable>;
}

const styles = StyleSheet.create({ content: { padding: 20, gap: 12, paddingBottom: 30 }, hero: { minHeight: 142, borderRadius: 25, padding: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }, heroLabel: { color: "rgba(255,255,255,0.75)", fontWeight: "700", fontSize: 13, textAlign: "right" }, heroTitle: { color: "#FFFFFF", fontSize: 26, fontWeight: "800", marginTop: 3, textAlign: "right" }, heroSub: { color: "rgba(255,255,255,0.86)", fontSize: 12, marginTop: 4, textAlign: "right" }, heroCircle: { width: 74, height: 74, borderRadius: 37, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }, heroCount: { fontSize: 28, fontWeight: "800" }, action: { minHeight: 88, borderRadius: 19, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 13, flexDirection: "row", alignItems: "center" }, actionIcon: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" }, actionBody: { flex: 1 }, actionTitle: { fontSize: 16, fontWeight: "800", textAlign: "right" }, actionDescription: { fontSize: 11, marginTop: 4, textAlign: "right" } });
