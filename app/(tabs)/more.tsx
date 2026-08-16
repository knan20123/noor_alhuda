import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { useThemeContext } from "@/lib/theme-provider";

export default function MoreScreen() {
  const router = useRouter();
  const { colors } = useThemeContext();
  return <AppShell title="المزيد" subtitle="أدواتك وإعداداتك">
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={[styles.profile, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={[styles.profileIcon, { backgroundColor: `${colors.primary}14` }]}><MaterialIcons name="mosque" size={31} color={colors.primary} /></View><View><Text style={[styles.profileTitle, { color: colors.foreground }]}>رحلتك مع نور الهدى</Text><Text style={[styles.profileSub, { color: colors.muted }]}>كل ما تحتاجه في مكان واحد</Text></View></View>
      <MoreRow icon="schedule" title="أوقات الصلاة" subtitle="اختر مدينتك واعرف المواقيت" onPress={() => router.push("/prayer-times" as any)} />
      <MoreRow icon="calendar-month" title="التقويم الهجري والميلادي" subtitle="تاريخ اليوم واستعراض الشهر" onPress={() => router.push("/calendar" as any)} />
      <MoreRow icon="explore" title="تحديد القبلة" subtitle="بالموقع والبوصلة" onPress={() => router.push("/(tabs)/qibla" as any)} />
      <MoreRow icon="palette" title="الثيمات والمظهر" subtitle="خصّص ألوان القراءة" onPress={() => router.push("/settings" as any)} />
      <MoreRow icon="info-outline" title="عن التطبيق" subtitle="الإصدار ومعلومات المطور" onPress={() => router.push("/about" as any)} />
    </ScrollView>
  </AppShell>;
}

function MoreRow({ icon, title, subtitle, onPress }: { icon: React.ComponentProps<typeof MaterialIcons>["name"]; title: string; subtitle: string; onPress: () => void }) {
  const { colors } = useThemeContext();
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}><View style={[styles.rowIcon, { backgroundColor: `${colors.primary}12` }]}><MaterialIcons name={icon} size={23} color={colors.primary} /></View><View style={styles.rowBody}><Text style={[styles.rowTitle, { color: colors.foreground }]}>{title}</Text><Text style={[styles.rowSub, { color: colors.muted }]}>{subtitle}</Text></View><MaterialIcons name="chevron-left" size={25} color={colors.muted} /></Pressable>;
}

const styles = StyleSheet.create({ content: { padding: 20, gap: 11, paddingBottom: 32 }, profile: { minHeight: 104, borderWidth: StyleSheet.hairlineWidth, borderRadius: 22, padding: 18, flexDirection: "row", gap: 13, alignItems: "center", marginBottom: 6 }, profileIcon: { width: 61, height: 61, borderRadius: 20, alignItems: "center", justifyContent: "center" }, profileTitle: { fontSize: 17, fontWeight: "800", textAlign: "right" }, profileSub: { fontSize: 12, marginTop: 5, textAlign: "right" }, row: { minHeight: 82, borderWidth: StyleSheet.hairlineWidth, borderRadius: 18, flexDirection: "row", alignItems: "center", gap: 12, padding: 13 }, rowIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" }, rowBody: { flex: 1 }, rowTitle: { fontSize: 15, fontWeight: "800", textAlign: "right" }, rowSub: { fontSize: 11, lineHeight: 16, marginTop: 3, textAlign: "right" } });
