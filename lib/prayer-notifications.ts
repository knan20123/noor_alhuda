import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { prayerNames, type PrayerTimings } from "@/lib/islamic-services";

const IDS_KEY = "noor-prayer-notification-ids";
const ENABLED_KEY = "noor-prayer-notifications-enabled";
const CHANNEL_ID = "noor-prayer-times";

function parseTime(value: string): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

async function cancelStoredNotifications() {
  const saved = await AsyncStorage.getItem(IDS_KEY);
  if (!saved) return;
  const ids = JSON.parse(saved) as string[];
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  await AsyncStorage.removeItem(IDS_KEY);
}

export async function getPrayerNotificationsEnabled() {
  return (await AsyncStorage.getItem(ENABLED_KEY)) === "true";
}

export async function setPrayerNotifications(timings: PrayerTimings, enabled: boolean) {
  await cancelStoredNotifications();
  if (!enabled) {
    await AsyncStorage.setItem(ENABLED_KEY, "false");
    return { enabled: false, scheduled: 0 };
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error("notifications-permission-denied");
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "مواقيت الصلاة",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 180, 120, 180],
      lightColor: "#0E6B5C",
    });
  }
  const ids: string[] = [];
  for (const prayer of prayerNames.filter((item) => item.key !== "Sunrise")) {
    const time = parseTime(timings[prayer.key]);
    if (!time) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `حان وقت صلاة ${prayer.label}`,
        body: "حيّ على الصلاة — نور الهدى",
        sound: "default",
        data: { prayer: prayer.key },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.hour,
        minute: time.minute,
        ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
      },
    });
    ids.push(id);
  }
  await AsyncStorage.setItem(IDS_KEY, JSON.stringify(ids));
  await AsyncStorage.setItem(ENABLED_KEY, "true");
  return { enabled: true, scheduled: ids.length };
}
