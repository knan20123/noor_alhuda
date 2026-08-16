import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { AppShell } from "@/components/app-shell";
import { cityPresets } from "@/lib/islamic-data";
import { circularMeanAbsoluteDeviationDegrees, circularMeanDegrees, normalizeDegrees, qiblaBearing, shortestAngleDelta, smoothAngleDegrees } from "@/lib/islamic-services";
import { useThemeContext } from "@/lib/theme-provider";

type QiblaSource = "gps" | "saved" | "city" | "compass";
type SavedQibla = { bearing: number; latitude: number; longitude: number; updatedAt: string; accuracy?: number | null };

function headingQualityLabel(accuracy: number | null) {
  if (accuracy === null) return "بانتظار البوصلة";
  if (accuracy >= 3) return "بوصلة دقيقة";
  if (accuracy >= 2) return "بوصلة مقبولة";
  return "تحتاج معايرة";
}

function headingStabilityLabel(deviation: number) {
  if (deviation <= 2) return "استقرار ممتاز";
  if (deviation <= 5) return "استقرار جيد";
  if (deviation <= 10) return "تذبذب متوسط";
  return "تحتاج تثبيت الهاتف";
}

export default function QiblaScreen() {
  const { colors } = useThemeContext();
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const headingSamples = useRef<number[]>([]);
  const [bearing, setBearing] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [headingDeviation, setHeadingDeviation] = useState(0);
  const [headingAccuracy, setHeadingAccuracy] = useState<number | null>(null);
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);
  const [source, setSource] = useState<QiblaSource>("compass");
  const [status, setStatus] = useState("وجّه الهاتف أفقياً، ثم حدّث موقعك مرة واحدة لحساب أدق اتجاه للقبلة.");
  const [loading, setLoading] = useState(false);

  const startCompass = useCallback(async () => {
    try {
      if (Platform.OS === "web") {
        setStatus("تحتاج البوصلة إلى تجربة التطبيق على هاتف حقيقي.");
        return;
      }
      subscription.current?.remove();
      subscription.current = await Location.watchHeadingAsync((data) => {
        const rawHeading = data.trueHeading >= 0 ? data.trueHeading : data.magHeading;
        if (!Number.isFinite(rawHeading)) return;
        headingSamples.current = [...headingSamples.current.slice(-14), normalizeDegrees(rawHeading)];
        const meanHeading = circularMeanDegrees(headingSamples.current);
        const deviation = circularMeanAbsoluteDeviationDegrees(headingSamples.current, meanHeading);
        const accuracy = typeof data.accuracy === "number" ? data.accuracy : null;
        const alpha = accuracy !== null && accuracy >= 3 ? 0.28 : accuracy !== null && accuracy >= 2 ? 0.18 : 0.1;
        setHeading((previous) => previous === null ? meanHeading : smoothAngleDegrees(previous, meanHeading, alpha, 14));
        setHeadingDeviation(deviation);
        setHeadingAccuracy(accuracy);
      }, () => setStatus("تعذر تشغيل البوصلة. تأكد من تفعيل مستشعرات الحركة في الهاتف."));
    } catch {
      setStatus("تعذر الوصول إلى بوصلة الهاتف. تأكد من تفعيل مستشعرات الحركة.");
    }
  }, []);

  const loadFallback = useCallback(async (reason?: string) => {
    try {
      const savedQibla = await AsyncStorage.getItem("noor-qibla-state");
      if (savedQibla) {
        const parsed = JSON.parse(savedQibla) as SavedQibla;
        if (Number.isFinite(parsed.bearing) && Number.isFinite(parsed.latitude) && Number.isFinite(parsed.longitude)) {
          setBearing(normalizeDegrees(parsed.bearing));
          setLocationAccuracy(parsed.accuracy ?? null);
          setSource("saved");
          setStatus(`${reason ?? "الموقع غير متاح."} نستخدم آخر موقع موثوق مع بوصلة الهاتف.`);
          return;
        }
      }
      const savedCity = await AsyncStorage.getItem("noor-city");
      if (savedCity) {
        const city = JSON.parse(savedCity) as { label?: string; city?: string };
        const preset = cityPresets.find((item) => item.name === city.label || item.city === city.city);
        if (preset) {
          setBearing(qiblaBearing(preset.lat, preset.lon));
          setLocationAccuracy(null);
          setSource("city");
          setStatus(`${reason ?? "الموقع غير متاح."} نستخدم مدينة ${preset.name} المحفوظة مع بوصلة الهاتف.`);
          return;
        }
      }
    } catch {
      // يستمر وضع البوصلة حتى مع تلف بيانات التخزين المحلية.
    }
    setBearing(null);
    setLocationAccuracy(null);
    setSource("compass");
    setStatus(`${reason ?? "الموقع غير متاح."} تعمل البوصلة، لكن يلزم موقع أو مدينة محفوظة لحساب زاوية القبلة.`);
  }, []);

  const applyLocation = useCallback(async (position: Location.LocationObject, label: string) => {
    const nextBearing = qiblaBearing(position.coords.latitude, position.coords.longitude);
    const accuracy = position.coords.accuracy;
    setBearing(nextBearing);
    setLocationAccuracy(accuracy);
    setSource("gps");
    setStatus(accuracy !== null && accuracy > 150 ? `${label}، لكن دقة الموقع منخفضة (${Math.round(accuracy)} م). انتقل إلى مكان مفتوح وحاول مرة أخرى.` : `${label}. حرّك الهاتف حتى يتطابق السهم مع العلامة الذهبية.`);
    await AsyncStorage.setItem("noor-qibla-state", JSON.stringify({ bearing: nextBearing, latitude: position.coords.latitude, longitude: position.coords.longitude, updatedAt: new Date().toISOString(), accuracy }));
  }, []);

  const updateFromLocation = useCallback(async () => {
    setLoading(true);
    try {
      if (Platform.OS === "web" && typeof navigator !== "undefined" && !navigator.geolocation) {
        await loadFallback("الموقع غير مدعوم في هذا المتصفح.");
        return;
      }
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        await loadFallback("خدمة الموقع مغلقة.");
        return;
      }
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        await loadFallback("لم يتم منح إذن الموقع.");
        return;
      }
      const known = await Location.getLastKnownPositionAsync({ maxAge: 1000 * 60 * 60 * 24 * 30, requiredAccuracy: 150 });
      if (known) await applyLocation(known, "استُخدم آخر موقع دقيق محفوظ في الهاتف");
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest, mayShowUserSettingsDialog: true });
      await applyLocation(position, "تم تحديث زاوية القبلة من موقعك الحالي");
    } catch {
      await loadFallback("تعذر تحديث الموقع الآن.");
    } finally {
      setLoading(false);
    }
  }, [applyLocation, loadFallback]);

  useEffect(() => {
    startCompass();
    loadFallback();
    return () => subscription.current?.remove();
  }, [loadFallback, startCompass]);

  const turnDelta = bearing === null || heading === null ? null : shortestAngleDelta(heading, bearing);
  const relative = turnDelta === null ? 0 : turnDelta;
  const alignment = turnDelta === null ? null : Math.abs(turnDelta);
  const stabilityLabel = headingStabilityLabel(headingDeviation);
  const stabilityColor = headingDeviation <= 5 ? colors.success : headingDeviation <= 10 ? colors.warning : colors.error;
  const aligned = alignment !== null && alignment <= 5;
  const turnHint = turnDelta === null ? "حدّث الموقع لتحديد القبلة" : aligned ? "أنت باتجاه القبلة" : `أدر الهاتف ${turnDelta > 0 ? "يميناً" : "يساراً"} ${Math.round(Math.abs(turnDelta))}°`;
  const sourceLabel = source === "gps" ? "موقع دقيق + بوصلة" : source === "saved" ? "آخر موقع موثوق + بوصلة" : source === "city" ? "المدينة المحفوظة + بوصلة" : "البوصلة بانتظار الموقع";
  const sourceIcon = source === "gps" ? "my-location" : source === "saved" ? "history" : source === "city" ? "location-city" : "explore";

  return <AppShell title="اتجاه القبلة" subtitle="بوصلة دقيقة مع موقع موثوق">
    <View style={styles.content}>
      <View style={[styles.sourceChip, { backgroundColor: `${colors.primary}10` }]}><MaterialIcons name={sourceIcon} size={17} color={colors.primary} /><Text style={[styles.sourceText, { color: colors.primary }]}>{sourceLabel}</Text></View>
      <View style={[styles.compassCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.compass, { borderColor: aligned ? `${colors.success}B5` : `${colors.primary}38` }]}>
          <Text style={[styles.cardinal, styles.north, { color: colors.primary }]}>ش</Text><Text style={[styles.cardinal, styles.east, { color: colors.muted }]}>ق</Text><Text style={[styles.cardinal, styles.south, { color: colors.muted }]}>ج</Text><Text style={[styles.cardinal, styles.west, { color: colors.muted }]}>غ</Text>
          <View style={[styles.qiblaMark, { backgroundColor: colors.accent, borderColor: colors.surface }]}><MaterialIcons name="mosque" size={16} color="#FFFFFF" /></View>
          <View style={[styles.center, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}2D` }]}><MaterialIcons name="explore" size={31} color={colors.primary} /></View>
          <MaterialIcons name="navigation" size={78} color={bearing === null ? colors.muted : aligned ? colors.success : colors.accent} style={[styles.arrow, { transform: [{ rotate: `${relative}deg` }] }]} />
        </View>
        <Text style={[styles.turnHint, { color: aligned ? colors.success : colors.foreground }]}>{turnHint}</Text>
        <Text style={[styles.degree, { color: colors.foreground }]}>{bearing === null ? "—" : `${Math.round(bearing)}°`}</Text>
        <Text style={[styles.degreeLabel, { color: colors.muted }]}>{bearing === null ? "زاوية القبلة تحتاج موقعاً" : "زاوية القبلة من الشمال الحقيقي"}</Text>
      </View>
      <View style={styles.qualityRow}><View style={[styles.qualityChip, { backgroundColor: `${headingAccuracy !== null && headingAccuracy >= 2 ? colors.success : colors.warning}15` }]}><MaterialIcons name={headingAccuracy !== null && headingAccuracy >= 2 ? "verified" : "screen-rotation"} size={15} color={headingAccuracy !== null && headingAccuracy >= 2 ? colors.success : colors.warning} /><Text style={[styles.qualityText, { color: headingAccuracy !== null && headingAccuracy >= 2 ? colors.success : colors.warning }]}>{headingQualityLabel(headingAccuracy)}</Text></View><View style={[styles.qualityChip, { backgroundColor: `${stabilityColor}15` }]}><MaterialIcons name={headingDeviation <= 5 ? "check-circle" : "tune"} size={15} color={stabilityColor} /><Text style={[styles.qualityText, { color: stabilityColor }]}>{stabilityLabel}</Text></View>{locationAccuracy !== null ? <View style={[styles.qualityChip, { backgroundColor: `${colors.primary}12` }]}><MaterialIcons name="gps-fixed" size={15} color={colors.primary} /><Text style={[styles.qualityText, { color: colors.primary }]}>دقة الموقع ±{Math.round(locationAccuracy)} م</Text></View> : null}</View>
      <View style={[styles.tip, { backgroundColor: `${colors.primary}0D` }]}><MaterialIcons name="tips-and-updates" size={20} color={colors.primary} /><Text style={[styles.tipText, { color: colors.muted }]}>{status}</Text></View>
      <Pressable accessibilityRole="button" onPress={updateFromLocation} disabled={loading} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary, opacity: pressed || loading ? 0.72 : 1 }]}>{loading ? <ActivityIndicator color="#FFFFFF" /> : <><MaterialIcons name="my-location" size={20} color="#FFFFFF" /><Text style={styles.primaryText}>تحديث بالموقع الحالي</Text></>}</Pressable>
      <Pressable accessibilityRole="button" onPress={() => setStatus("لتحسين البوصلة: أبقِ الهاتف أفقياً، أبعده عن المعادن والمغناطيس، ثم حرّكه ببطء على شكل رقم 8 حتى تصبح جودة البوصلة مقبولة أو دقيقة.")} style={({ pressed }) => [styles.calibrateButton, { borderColor: colors.border, opacity: pressed ? 0.62 : 1 }]}><MaterialIcons name="screen-rotation" size={18} color={colors.primary} /><Text style={[styles.calibrateText, { color: colors.primary }]}>معايرة البوصلة</Text></Pressable>
    </View>
  </AppShell>;
}

const styles = StyleSheet.create({
  content: { flex: 1, padding: 20, alignItems: "center" },
  sourceChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 15, paddingHorizontal: 11, paddingVertical: 7, marginBottom: 11 },
  sourceText: { fontSize: 11, fontWeight: "800" },
  compassCard: { width: "100%", alignItems: "center", paddingVertical: 21, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth },
  compass: { width: 244, height: 244, borderRadius: 122, borderWidth: 10, position: "relative", alignItems: "center", justifyContent: "center" },
  cardinal: { position: "absolute", fontWeight: "800", fontSize: 18 }, north: { top: 13 }, east: { right: 16 }, south: { bottom: 13 }, west: { left: 16 },
  qiblaMark: { position: "absolute", top: -4, width: 34, height: 34, borderRadius: 17, justifyContent: "center", alignItems: "center", borderWidth: 3 },
  center: { width: 86, height: 86, borderRadius: 43, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  arrow: { position: "absolute", top: 39 },
  turnHint: { fontSize: 17, fontWeight: "800", marginTop: 18, textAlign: "center" },
  degree: { fontSize: 29, fontWeight: "800", marginTop: 8 },
  degreeLabel: { fontSize: 11, marginTop: 2 },
  qualityRow: { width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 7, marginTop: 13 },
  qualityChip: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 13, paddingHorizontal: 9, paddingVertical: 6 },
  qualityText: { fontSize: 10, fontWeight: "800" },
  tip: { width: "100%", flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 17, padding: 13, marginTop: 12 },
  tipText: { flex: 1, fontSize: 12, lineHeight: 19, textAlign: "right" },
  primaryButton: { width: "100%", height: 56, borderRadius: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14 },
  primaryText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  calibrateButton: { width: "100%", height: 48, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10 },
  calibrateText: { fontSize: 13, fontWeight: "800" },
});
