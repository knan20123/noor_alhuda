import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { useThemeContext } from "@/lib/theme-provider";

export default function AboutScreen() {
  const { colors } = useThemeContext();
  return <AppShell title="عن التطبيق" subtitle="نور الهدى" back>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={[styles.hero, { backgroundColor: colors.surface, borderColor: colors.border }]}><Image source={require("@/assets/images/icon.png")} style={styles.icon} /><Text style={[styles.appName, { color: colors.foreground }]}>نور الهدى</Text><Text style={[styles.version, { color: colors.muted }]}>الإصدار 1.0.0</Text><Text style={[styles.tagline, { color: colors.primary }]}>رفيقك للعبادة اليومية</Text></View>
      <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><InfoRow icon="person" label="تطوير وإشراف" value="د/عاصم النجار" /><InfoRow icon="language" label="لغة التطبيق" value="العربية" /><InfoRow icon="phone-android" label="المنصة" value="أندرويد" /></View>
      <View style={[styles.note, { backgroundColor: `${colors.primary}0D` }]}><MaterialIcons name="info-outline" size={21} color={colors.primary} /><Text style={[styles.noteText, { color: colors.muted }]}>يهدف نور الهدى إلى جمع الأدوات الإسلامية اليومية في تجربة عربية هادئة وسهلة الاستخدام، مع حفظ إعداداتك ومحتواك الشخصي على جهازك.</Text></View>
      <Text style={[styles.footer, { color: colors.muted }]}>صُمم بعناية لخدمة تذكيرك ووردك اليومي.</Text>
    </ScrollView>
  </AppShell>;
}

function InfoRow({ icon, label, value }: { icon: React.ComponentProps<typeof MaterialIcons>["name"]; label: string; value: string }) {
  const { colors } = useThemeContext();
  return <View style={[styles.infoRow, { borderColor: colors.border }]}><View style={[styles.infoIcon, { backgroundColor: `${colors.primary}12` }]}><MaterialIcons name={icon} size={19} color={colors.primary} /></View><View style={styles.infoBody}><Text style={[styles.infoLabel, { color: colors.muted }]}>{label}</Text><Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text></View></View>;
}

const styles = StyleSheet.create({ content: { padding: 20, paddingBottom: 34 }, hero: { alignItems: "center", borderWidth: StyleSheet.hairlineWidth, borderRadius: 25, padding: 25 }, icon: { width: 92, height: 92, borderRadius: 25 }, appName: { fontSize: 24, fontWeight: "800", marginTop: 14 }, version: { fontSize: 12, marginTop: 4 }, tagline: { fontSize: 13, fontWeight: "700", marginTop: 8 }, infoCard: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, marginTop: 16, overflow: "hidden" }, infoRow: { minHeight: 70, padding: 13, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: StyleSheet.hairlineWidth }, infoIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" }, infoBody: { flex: 1 }, infoLabel: { fontSize: 11, textAlign: "right" }, infoValue: { fontSize: 15, fontWeight: "800", marginTop: 3, textAlign: "right" }, note: { flexDirection: "row", gap: 10, padding: 15, borderRadius: 18, marginTop: 16, alignItems: "flex-start" }, noteText: { flex: 1, textAlign: "right", fontSize: 12, lineHeight: 20 }, footer: { textAlign: "center", fontSize: 11, marginTop: 22 } });
