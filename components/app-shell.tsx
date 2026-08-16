import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeContext } from "@/lib/theme-provider";

export function AppShell({ title, subtitle, back = false, rightAction, children, immersive = false }: { title: string; subtitle?: string; back?: boolean; rightAction?: { icon: React.ComponentProps<typeof MaterialIcons>["name"]; onPress: () => void; label: string }; children: React.ReactNode; immersive?: boolean }) {
  const router = useRouter();
  const { colors } = useThemeContext();
  const insets = useSafeAreaInsets();
  if (immersive) {
    return <View style={[styles.page, { backgroundColor: colors.background }]}>{children}</View>;
  }

  return (
    <View style={[styles.page, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View style={styles.headerAction}>
          {rightAction ? <Pressable accessibilityRole="button" accessibilityLabel={rightAction.label} onPress={rightAction.onPress} style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name={rightAction.icon} size={22} color={colors.primary} /></Pressable> : null}
        </View>
        <View style={styles.titleWrap}><Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>{subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}</View>
        <View style={styles.headerAction}>
          {back ? <Pressable accessibilityRole="button" accessibilityLabel="رجوع" onPress={() => router.back()} style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name="arrow-forward" size={22} color={colors.primary} /></Pressable> : null}
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 }, header: { minHeight: 64, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  titleWrap: { flex: 1, alignItems: "center" }, title: { fontSize: 21, lineHeight: 30, fontWeight: "800", textAlign: "center" }, subtitle: { fontSize: 12, lineHeight: 18, textAlign: "center", marginTop: 1 },
  headerAction: { width: 42, alignItems: "center" }, iconButton: { width: 38, height: 38, borderRadius: 19, justifyContent: "center", alignItems: "center" },
});
