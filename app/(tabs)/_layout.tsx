import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Platform } from "react-native";
import { useThemeContext } from "@/lib/theme-provider";

export default function TabLayout() {
  const { colors } = useThemeContext();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerShown: false,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "الرئيسية",
          tabBarIcon: ({ color }) => <MaterialIcons size={24} name="home-filled" color={color} />,
        }}
      />
      <Tabs.Screen name="quran" options={{ title: "المصحف", tabBarIcon: ({ color }) => <MaterialIcons size={24} name="menu-book" color={color} /> }} />
      <Tabs.Screen name="qibla" options={{ title: "القبلة", tabBarIcon: ({ color }) => <MaterialIcons size={24} name="explore" color={color} /> }} />
      <Tabs.Screen name="worship" options={{ title: "الذكر", tabBarIcon: ({ color }) => <MaterialIcons size={24} name="auto-awesome" color={color} /> }} />
      <Tabs.Screen name="more" options={{ title: "المزيد", tabBarIcon: ({ color }) => <MaterialIcons size={24} name="grid-view" color={color} /> }} />
    </Tabs>
  );
}
