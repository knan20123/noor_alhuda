import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useFonts } from "expo-font";
import { Image as ExpoImage } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { AppShell } from "@/components/app-shell";
import { fetchAyahTafsir, getQuranPage, getQuranPageForAyah, type QuranAyah } from "@/lib/islamic-services";
import { deleteMushafNote, loadMushafLibrary, saveMushafNote, toggleMushafBookmark, type MushafLibrary } from "@/lib/mushaf-library";
import { deleteSurahRecitation, downloadSurahRecitation, getDownloadedSurahUri, getReciter, getSurahRecitationUrl } from "@/lib/quran-audio";
import { defaultReciterId, quranReciters } from "@/lib/quran-audio-core";
import { getMushafFixedPage } from "@/lib/mushaf-fixed-layout";
import { getBundledMushafPaperPage } from "@/lib/mushaf-paper-bundled-assets";
import { MUSHAF_PAPER_PAGE_COUNT, getMushafDownloadProgressLabel } from "@/lib/mushaf-paper-downloads-core";
import { deleteDownloadedPaperMushaf, downloadCompletePaperMushaf, getDownloadedPaperPageUri, getDownloadedPaperPagesCount } from "@/lib/mushaf-paper-downloads";
import { resolveMushafSwipePage } from "@/lib/mushaf-page-navigation";
import { getMushafPaperPageLabel, getMushafPaperPageUri } from "@/lib/mushaf-paper-pages";
import { getMushafPaperViewport } from "@/lib/mushaf-paper-viewport";
import { loadReadingPosition, saveReadingPosition, type QuranReadingPosition } from "@/lib/reading-position";
import { useThemeContext } from "@/lib/theme-provider";

const TOTAL_MUSHAF_PAGES = 604;
const emptyLibrary: MushafLibrary = { bookmarks: [], notes: [] };
const toArabicIndic = (value: number) => String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
const RECITER_STORAGE_KEY = "noor-selected-quran-reciter";
const BASMALAH = "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ";

export default function QuranReaderScreen() {
  const params = useLocalSearchParams<{ surah?: string; ayah?: string }>();
  const { colors } = useThemeContext();
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const [fontsLoaded] = useFonts({ "KFGQPC-Hafs": require("../assets/fonts/kfgqpc-hafs.ttf") });
  const surahNumber = Math.max(1, Math.min(114, Number(params.surah ?? 1)));
  const ayahNumber = Math.max(1, Number(params.ayah ?? 1));
  const playerRef = useRef<ReturnType<typeof createAudioPlayer> | null>(null);
  const [page, setPage] = useState(() => getQuranPageForAyah(surahNumber, ayahNumber));
  const [selectedAyah, setSelectedAyah] = useState<QuranAyah | null>(null);
  const [tafsir, setTafsir] = useState("");
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [library, setLibrary] = useState<MushafLibrary>(emptyLibrary);
  const [noteOpen, setNoteOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioMessage, setAudioMessage] = useState("");
  const [reciterId, setReciterId] = useState(defaultReciterId);
  const [reciterOpen, setReciterOpen] = useState(false);
  const [lastRead, setLastRead] = useState<QuranReadingPosition | null>(null);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [paperPageError, setPaperPageError] = useState(false);
  const [localPaperUri, setLocalPaperUri] = useState<string | null>(null);
  const [downloadedPaperPages, setDownloadedPaperPages] = useState(0);
  const [paperDownloadLoading, setPaperDownloadLoading] = useState(false);
  const [paperDownloadMessage, setPaperDownloadMessage] = useState("");
  const [pageTurning, setPageTurning] = useState(false);
  const paperScale = useSharedValue(1);
  const pinchStartScale = useSharedValue(1);
  const paperTurnOffset = useSharedValue(0);
  const paperTurnOpacity = useSharedValue(1);

  const refreshLibrary = useCallback(async () => setLibrary(await loadMushafLibrary()), []);
  const refreshAudio = useCallback(async () => setAudioUri(await getDownloadedSurahUri(surahNumber, reciterId)), [reciterId, surahNumber]);
  const refreshPaperDownloads = useCallback(async () => {
    const [localUri, count] = await Promise.all([getDownloadedPaperPageUri(page), getDownloadedPaperPagesCount()]);
    setLocalPaperUri(localUri);
    setDownloadedPaperPages(count);
  }, [page]);

  useEffect(() => {
    AsyncStorage.getItem(RECITER_STORAGE_KEY).then((saved) => {
      if (quranReciters.some((item) => item.id === saved)) setReciterId(saved as typeof defaultReciterId);
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const hasExplicitTarget = Boolean(params.surah || params.ayah);
    if (!hasExplicitTarget) {
      loadReadingPosition().then((saved) => {
        if (!saved) return;
        setPage(saved.page);
        setLastRead(saved);
      }).catch(() => undefined);
      return;
    }
    const nextPage = getQuranPageForAyah(surahNumber, ayahNumber);
    const position = { page: nextPage, surahNumber, ayahNumber, updatedAt: new Date().toISOString() };
    setPage(nextPage);
    setLastRead(position);
    AsyncStorage.setItem("noor-last-mushaf-page", String(nextPage)).catch(() => undefined);
    saveReadingPosition(position).catch(() => undefined);
  }, [ayahNumber, params.ayah, params.surah, surahNumber]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  useEffect(() => {
    refreshAudio();
    setIsPlaying(false);
    setAudioMessage("");
    return () => {
      playerRef.current?.remove();
      playerRef.current = null;
    };
  }, [refreshAudio]);

  useEffect(() => {
    setPaperPageError(false);
    refreshPaperDownloads().catch(() => undefined);
  }, [page, refreshPaperDownloads]);

  const pageData = useMemo(() => getQuranPage(page), [page]);
  const pageSurahs = useMemo(() => [...new Set(pageData.ayahs.map((ayah) => ayah.surahName?.replace(/سُورَةُ|سورة/g, "").trim()).filter(Boolean))].join(" · "), [pageData.ayahs]);
  const fixedPage = useMemo(() => getMushafFixedPage(page), [page]);
  const openingSurahName = pageData.ayahs[0]?.surahName?.replace(/سُورَةُ|سورة/g, "").trim() || "";
  const needsOpeningSurahHeader = fixedPage.lines[0]?.type !== "surah-header" && Boolean(openingSurahName);
  const pageJuz = pageData.ayahs[0]?.juz ?? "—";
  const isBookmarked = library.bookmarks.some((item) => item.page === page);
  const pageNote = library.notes.find((item) => item.page === page);
  const reciter = getReciter(reciterId);
  const mushafFont = fontsLoaded ? "KFGQPC-Hafs" : "serif";
  const paperPageUri = useMemo(() => getMushafPaperPageUri(page), [page]);
  const bundledPaperPage = useMemo(() => getBundledMushafPaperPage(page), [page]);
  const paperPageSource = localPaperUri ?? bundledPaperPage ?? paperPageUri;
  const paperViewportStyle = useMemo(() => getMushafPaperViewport(viewportWidth, viewportHeight), [viewportHeight, viewportWidth]);
  const paperAnimatedStyle = useAnimatedStyle(() => ({ opacity: paperTurnOpacity.value, transform: [{ translateX: paperTurnOffset.value }, { scale: paperScale.value }] }));

  const markAsLastRead = useCallback((ayah: QuranAyah, pageNumber = page) => {
    const position = { page: pageNumber, surahNumber: ayah.surahNumber ?? surahNumber, ayahNumber: ayah.numberInSurah, updatedAt: new Date().toISOString() };
    setLastRead(position);
    AsyncStorage.setItem("noor-last-mushaf-page", String(pageNumber)).catch(() => undefined);
    saveReadingPosition(position).catch(() => undefined);
  }, [page, surahNumber]);

  const changePage = useCallback((nextPage: number) => {
    const safePage = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, nextPage));
    setPage(safePage);
    const firstAyah = getQuranPage(safePage).ayahs[0];
    if (firstAyah) markAsLastRead(firstAyah, safePage);
  }, [markAsLastRead]);

  const handlePageSwipe = useCallback((translationX: number, velocityX: number) => {
    const nextPage = resolveMushafSwipePage(page, translationX, velocityX);
    if (nextPage === page || pageTurning) return;
    const direction = nextPage > page ? -1 : 1;
    setPageTurning(true);
    paperTurnOffset.value = withTiming(direction * 24, { duration: 105 });
    paperTurnOpacity.value = withTiming(0.78, { duration: 105 });
    setTimeout(() => {
      changePage(nextPage);
      paperTurnOffset.value = -direction * 24;
      paperTurnOpacity.value = 0.78;
      paperTurnOffset.value = withTiming(0, { duration: 210 });
      paperTurnOpacity.value = withTiming(1, { duration: 210 });
      setTimeout(() => setPageTurning(false), 220);
    }, 110);
  }, [changePage, page, pageTurning, paperTurnOffset, paperTurnOpacity]);

  const pageSwipeGesture = useMemo(() => Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-18, 18])
    .runOnJS(true)
    .onEnd((event) => handlePageSwipe(event.translationX, event.velocityX)), [handlePageSwipe]);

  const pinchGesture = useMemo(() => Gesture.Pinch()
    .onBegin(() => { pinchStartScale.value = paperScale.value; })
    .onUpdate((event) => { paperScale.value = Math.max(1, Math.min(2.6, pinchStartScale.value * event.scale)); })
    .onEnd(() => { if (paperScale.value < 1.06) paperScale.value = withTiming(1, { duration: 160 }); }), [paperScale, pinchStartScale]);

  const paperGestures = useMemo(() => Gesture.Simultaneous(pageSwipeGesture, pinchGesture), [pageSwipeGesture, pinchGesture]);
  const resetPaperZoom = useCallback(() => { paperScale.value = withTiming(1, { duration: 180 }); }, [paperScale]);

  const openTafsir = useCallback((ayah: QuranAyah) => {
    setPickerOpen(false);
    markAsLastRead(ayah);
    setSelectedAyah(ayah);
    setTafsirLoading(true);
    setTafsir("");
    fetchAyahTafsir(ayah.surahNumber ?? surahNumber, ayah.numberInSurah)
      .then(setTafsir)
      .catch(() => setTafsir("يتعذر عرض التفسير لهذه الآية حالياً. تحقق من سلامة بيانات التطبيق ثم حاول مرة أخرى."))
      .finally(() => setTafsirLoading(false));
  }, [markAsLastRead, surahNumber]);

  const toggleBookmark = useCallback(async () => {
    const result = await toggleMushafBookmark(page, pageSurahs || `صفحة ${page}`);
    setLibrary(result);
  }, [page, pageSurahs]);

  const openNoteEditor = useCallback(() => {
    setNoteText(pageNote?.text ?? "");
    setNoteOpen(true);
  }, [pageNote]);

  const saveNote = useCallback(async () => {
    const result = await saveMushafNote(page, noteText);
    setLibrary(result);
    setNoteOpen(false);
  }, [noteText, page]);

  const playRecitation = useCallback(async () => {
    try {
      setAudioLoading(true);
      await setAudioModeAsync({ playsInSilentMode: true });
      if (isPlaying && playerRef.current) {
        playerRef.current.pause();
        setIsPlaying(false);
        return;
      }
      playerRef.current?.remove();
      const source = audioUri ?? getSurahRecitationUrl(surahNumber, reciterId);
      playerRef.current = createAudioPlayer(source);
      playerRef.current.play();
      setIsPlaying(true);
      setAudioMessage(audioUri ? "يتم تشغيل التلاوة المحفوظة داخل الجهاز." : "يتم تشغيل التلاوة عبر الإنترنت. نزّل السورة للاستماع دون اتصال.");
    } catch {
      setAudioMessage("تعذر تشغيل التلاوة حالياً.");
    } finally {
      setAudioLoading(false);
    }
  }, [audioUri, isPlaying, reciterId, surahNumber]);

  const downloadRecitation = useCallback(async () => {
    try {
      setAudioLoading(true);
      setAudioProgress(0);
      const uri = await downloadSurahRecitation(surahNumber, reciterId, setAudioProgress);
      setAudioUri(uri);
      setAudioMessage("حُفظت التلاوة داخل الجهاز وأصبحت متاحة دون اتصال.");
    } catch (error) {
      setAudioMessage(error instanceof Error ? error.message : "تعذر تنزيل التلاوة حالياً.");
    } finally {
      setAudioLoading(false);
    }
  }, [reciterId, surahNumber]);

  const removeRecitation = useCallback(async () => {
    await deleteSurahRecitation(surahNumber, reciterId);
    playerRef.current?.pause();
    setIsPlaying(false);
    setAudioUri(null);
    setAudioMessage("حُذفت التلاوة المحفوظة من الجهاز.");
  }, [reciterId, surahNumber]);

  const selectReciter = useCallback((nextReciterId: typeof defaultReciterId) => {
    playerRef.current?.pause();
    setIsPlaying(false);
    setReciterId(nextReciterId);
    setReciterOpen(false);
    setAudioMessage("تم تغيير القارئ. تنزيلات كل قارئ محفوظة بصورة مستقلة.");
    AsyncStorage.setItem(RECITER_STORAGE_KEY, nextReciterId).catch(() => undefined);
  }, []);

  const downloadPaperMushaf = useCallback(async () => {
    try {
      setPaperDownloadLoading(true);
      setPaperDownloadMessage("يتم تنزيل صفحات المصحف الورقية تدريجياً…");
      await downloadCompletePaperMushaf((count) => setDownloadedPaperPages(count));
      await refreshPaperDownloads();
      setPaperDownloadMessage("اكتمل تنزيل صفحات المصحف الورقية للقراءة دون اتصال.");
    } catch (error) {
      setPaperDownloadMessage(error instanceof Error ? error.message : "تعذر تنزيل صفحات المصحف الورقية.");
    } finally {
      setPaperDownloadLoading(false);
    }
  }, [refreshPaperDownloads]);

  const removePaperMushaf = useCallback(async () => {
    await deleteDownloadedPaperMushaf();
    await refreshPaperDownloads();
    setPaperDownloadMessage("حُذفت صفحات المصحف الورقية المحفوظة من الجهاز.");
  }, [refreshPaperDownloads]);

  return (
    <AppShell title="المصحف الشريف" subtitle="النص والتفسير محفوظان داخل التطبيق" back immersive>
      <View style={styles.reader}>
        {controlsVisible ? <View style={[styles.toolbar, { backgroundColor: colors.surface, borderColor: `${colors.primary}30` }]}> 
          <Pressable accessibilityRole="button" accessibilityLabel="الصفحة السابقة" disabled={page <= 1} onPress={() => changePage(page - 1)} style={({ pressed }) => [styles.toolbarButton, { opacity: page <= 1 ? 0.28 : pressed ? 0.55 : 1 }]}><MaterialIcons name="chevron-right" size={24} color={colors.primary} /></Pressable>
          <View style={styles.pageInfo}><Text style={[styles.pageInfoMain, { color: colors.foreground }]}>صفحة {page}</Text><Text style={[styles.pageInfoSub, { color: colors.muted }]}>من {TOTAL_MUSHAF_PAGES}</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="فتح تفسير آيات الصفحة" onPress={() => setPickerOpen(true)} style={({ pressed }) => [styles.tafsirAction, { backgroundColor: `${colors.primary}13`, opacity: pressed ? 0.62 : 1 }]}><MaterialIcons name="menu-book" size={16} color={colors.primary} /><Text style={[styles.tafsirActionText, { color: colors.primary }]}>التفسير</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="الصفحة التالية" disabled={page >= TOTAL_MUSHAF_PAGES} onPress={() => changePage(page + 1)} style={({ pressed }) => [styles.toolbarButton, { opacity: page >= TOTAL_MUSHAF_PAGES ? 0.28 : pressed ? 0.55 : 1 }]}><MaterialIcons name="chevron-left" size={24} color={colors.primary} /></Pressable>
        </View> : null}

        {controlsVisible ? <View style={[styles.audioBar, { backgroundColor: `${colors.primary}0D`, borderColor: `${colors.primary}26` }]}> 
          <Pressable accessibilityRole="button" accessibilityLabel="اختيار قارئ" onPress={() => setReciterOpen(true)} style={({ pressed }) => [styles.audioCopy, { opacity: pressed ? 0.62 : 1 }]}><View style={styles.reciterTitleRow}><MaterialIcons name="arrow-drop-down" size={20} color={colors.primary} /><Text numberOfLines={1} style={[styles.audioTitle, { color: colors.foreground }]}>تلاوة {reciter.name}</Text></View><Text numberOfLines={1} style={[styles.audioSub, { color: colors.muted }]}>{audioUri ? "محفوظة دون اتصال" : audioLoading ? `جارٍ التنزيل ${Math.round(audioProgress * 100)}%` : "اختر قارئاً أو نزّل هذه السورة"}</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={isPlaying ? "إيقاف التلاوة مؤقتاً" : "تشغيل التلاوة"} onPress={playRecitation} disabled={audioLoading} style={({ pressed }) => [styles.audioPlay, { backgroundColor: colors.primary, opacity: pressed || audioLoading ? 0.62 : 1 }]}>{audioLoading && !audioUri ? <ActivityIndicator size="small" color="#fff" /> : <MaterialIcons name={isPlaying ? "pause" : "play-arrow"} size={24} color="#fff" />}</Pressable>
          {audioUri ? <Pressable accessibilityRole="button" accessibilityLabel="حذف التلاوة المحفوظة" onPress={removeRecitation} style={({ pressed }) => [styles.audioTool, { opacity: pressed ? 0.55 : 1 }]}><MaterialIcons name="delete-outline" size={21} color={colors.primary} /></Pressable> : <Pressable accessibilityRole="button" accessibilityLabel="تنزيل التلاوة" onPress={downloadRecitation} disabled={audioLoading} style={({ pressed }) => [styles.audioTool, { opacity: pressed || audioLoading ? 0.4 : 1 }]}><MaterialIcons name="download" size={21} color={colors.primary} /></Pressable>}
        </View> : null}
        {controlsVisible && audioMessage ? <Text style={[styles.audioMessage, { color: colors.muted }]}>{audioMessage}</Text> : null}

        <ScrollView contentContainerStyle={[styles.scrollContent, controlsVisible && styles.scrollContentWithControls]} showsVerticalScrollIndicator={false}>
          <GestureDetector gesture={paperGestures}>
          <View style={[styles.pageStage, paperViewportStyle]}>
          <Pressable accessibilityRole="button" accessibilityLabel="إظهار أدوات القراءة" onPress={() => setControlsVisible((value) => !value)} style={styles.mushafPage}>
            {!paperPageError ? <View style={styles.paperPageWrap}>
              <Animated.View style={[styles.paperZoomLayer, paperAnimatedStyle]}>
              <ExpoImage
                accessibilityLabel={getMushafPaperPageLabel(page)}
                cachePolicy="disk"
                contentFit="fill"
                onError={() => setPaperPageError(true)}
                recyclingKey={`mushaf-paper-${page}`}
                source={paperPageSource}
                style={styles.paperPageImage}
                transition={120}
              />
              </Animated.View>
            </View> : <>
            <View style={styles.pageHeader}>
              <Text numberOfLines={1} style={styles.headerMeta}>{pageSurahs || "المصحف الشريف"}</Text>
              <Text style={styles.headerMeta}>الجزء {pageJuz}</Text>
            </View>
            <View style={styles.ayahArea}>
              {needsOpeningSurahHeader ? <View style={styles.surahFrame}><Text style={styles.surahOrnament}>۞</Text><View style={styles.surahFrameCenter}><Text style={[styles.surahFrameTitle, { fontFamily: mushafFont }]}>سُورَةُ {openingSurahName}</Text></View><Text style={styles.surahOrnament}>۞</Text></View> : null}
              {fixedPage.lines.map((line) => {
                const isLastReadLine = lastRead?.page === page && line.verseRange.includes(`${lastRead.surahNumber}:${lastRead.ayahNumber}`);
                if (line.type === "surah-header") return <View key={line.line} style={styles.surahFrame}><Text style={styles.surahOrnament}>۞</Text><View style={styles.surahFrameCenter}><Text style={[styles.surahFrameTitle, { fontFamily: mushafFont }]}>{line.text}</Text></View><Text style={styles.surahOrnament}>۞</Text></View>;
                if (line.type === "basmala") return <Text key={line.line} style={[styles.fixedBasmallah, { fontFamily: mushafFont }]}>{BASMALAH}</Text>;
                return <Text key={line.line} style={[styles.fixedAyahLine, { fontFamily: mushafFont }, isLastReadLine && styles.fixedLastReadLine]}>{line.text}</Text>;
              })}
            </View>
            <View style={styles.pageFooter}><Text style={styles.footerMeta}>الحزب</Text><Text style={styles.footerPage}>{toArabicIndic(page)}</Text></View>
            </>}
          </Pressable>
          </View>
          </GestureDetector>

          {controlsVisible ? <View style={styles.mushafActions}>
            <Pressable accessibilityRole="button" onPress={toggleBookmark} style={({ pressed }) => [styles.mushafAction, { backgroundColor: isBookmarked ? `${colors.accent}1A` : colors.surface, borderColor: isBookmarked ? `${colors.accent}80` : colors.border, opacity: pressed ? 0.6 : 1 }]}><MaterialIcons name={isBookmarked ? "bookmark" : "bookmark-border"} size={20} color={isBookmarked ? colors.accent : colors.primary} /><Text style={[styles.mushafActionText, { color: isBookmarked ? colors.accent : colors.foreground }]}>{isBookmarked ? "صفحة محفوظة" : "حفظ علامة"}</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={openNoteEditor} style={({ pressed }) => [styles.mushafAction, { backgroundColor: pageNote ? `${colors.primary}12` : colors.surface, borderColor: colors.border, opacity: pressed ? 0.6 : 1 }]}><MaterialIcons name={pageNote ? "sticky-note-2" : "note-add"} size={20} color={colors.primary} /><Text style={[styles.mushafActionText, { color: colors.foreground }]}>{pageNote ? "تعديل الملاحظة" : "إضافة ملاحظة"}</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={() => setLibraryOpen(true)} style={({ pressed }) => [styles.mushafActionSmall, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.6 : 1 }]}><MaterialIcons name="collections-bookmark" size={21} color={colors.primary} /></Pressable>
          </View> : null}
          {controlsVisible ? <View style={[styles.paperTools, { backgroundColor: `${colors.primary}0D`, borderColor: `${colors.primary}2A` }]}>
            <View style={styles.paperToolsCopy}><Text style={[styles.paperToolsTitle, { color: colors.foreground }]}>صفحات المصحف الورقية</Text><Text style={[styles.paperToolsSub, { color: colors.muted }]}>مضمّنة داخل التطبيق وتعمل دون اتصال بالإنترنت</Text></View>
            <Pressable accessibilityRole="button" accessibilityLabel="إعادة ضبط التكبير" onPress={resetPaperZoom} style={({ pressed }) => [styles.paperToolIcon, { opacity: pressed ? 0.6 : 1 }]}><MaterialIcons name="zoom-out-map" size={20} color={colors.primary} /></Pressable>
            <View accessibilityLabel="صفحات المصحف متاحة دون اتصال" style={[styles.paperToolIcon, { backgroundColor: `${colors.primary}12` }]}><MaterialIcons name="offline-pin" size={20} color={colors.primary} /></View>
          </View> : null}
          {controlsVisible && paperDownloadMessage ? <Text style={[styles.paperDownloadMessage, { color: colors.muted }]}>{paperDownloadMessage}</Text> : null}
        </ScrollView>
      </View>

      <Modal visible={pickerOpen} animationType="slide" transparent onRequestClose={() => setPickerOpen(false)}><View style={styles.modalBack}><View style={[styles.pickerSheet, { backgroundColor: colors.surface }]}><View style={[styles.sheetHandle, { backgroundColor: colors.border }]} /><View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: colors.foreground }]}>اختر آية للتفسير</Text><Pressable onPress={() => setPickerOpen(false)} style={({ pressed }) => [styles.close, { backgroundColor: colors.background, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name="close" size={20} color={colors.foreground} /></Pressable></View><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pickerList}>{pageData.ayahs.map((ayah) => <Pressable key={`${ayah.surahNumber}-${ayah.numberInSurah}`} onPress={() => openTafsir(ayah)} style={({ pressed }) => [styles.pickerAyah, { borderColor: colors.border, opacity: pressed ? 0.62 : 1 }]}><Text numberOfLines={2} style={[styles.pickerText, { color: colors.foreground }]}>{ayah.text}</Text><Text style={[styles.pickerNumber, { color: colors.primary }]}>{ayah.numberInSurah}</Text></Pressable>)}</ScrollView></View></View></Modal>

      <Modal visible={Boolean(selectedAyah)} animationType="slide" transparent onRequestClose={() => setSelectedAyah(null)}><View style={styles.modalBack}><View style={[styles.sheet, { backgroundColor: colors.surface }]}><View style={[styles.sheetHandle, { backgroundColor: colors.border }]} /><View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: colors.foreground }]}>تفسير الآية {selectedAyah?.numberInSurah}</Text><Pressable onPress={() => setSelectedAyah(null)} style={({ pressed }) => [styles.close, { backgroundColor: colors.background, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name="close" size={20} color={colors.foreground} /></Pressable></View><Text style={[styles.sheetAyah, { color: colors.primary }]}>{selectedAyah?.text}</Text>{tafsirLoading ? <ActivityIndicator color={colors.primary} style={styles.tafsirLoading} /> : <Text style={[styles.tafsirText, { color: colors.foreground }]}>{tafsir}</Text>}<Text style={[styles.tafsirNote, { color: colors.muted }]}>نص المصحف والتفسير الميسر محفوظان داخل التطبيق ويعملان دون اتصال بالإنترنت.</Text></View></View></Modal>

      <Modal visible={reciterOpen} animationType="slide" transparent onRequestClose={() => setReciterOpen(false)}><View style={styles.modalBack}><View style={[styles.reciterSheet, { backgroundColor: colors.surface }]}><View style={[styles.sheetHandle, { backgroundColor: colors.border }]} /><View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: colors.foreground }]}>اختيار القارئ</Text><Pressable onPress={() => setReciterOpen(false)} style={({ pressed }) => [styles.close, { backgroundColor: colors.background, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name="close" size={20} color={colors.foreground} /></Pressable></View><Text style={[styles.reciterHint, { color: colors.muted }]}>لكل قارئ تنزيلاته الخاصة بالسور، ويمكن حذفها من شريط التلاوة عند اختياره.</Text>{quranReciters.map((item) => <Pressable key={item.id} onPress={() => selectReciter(item.id)} style={({ pressed }) => [styles.reciterItem, { borderColor: item.id === reciterId ? `${colors.primary}75` : colors.border, backgroundColor: item.id === reciterId ? `${colors.primary}0D` : colors.background, opacity: pressed ? 0.62 : 1 }]}><View style={styles.reciterItemCopy}><Text style={[styles.reciterItemTitle, { color: colors.foreground }]}>{item.name}</Text><Text style={[styles.reciterItemSub, { color: colors.muted }]}>{item.id === "afs" ? "ترتيل هادئ" : "تلاوة مرتلة كلاسيكية"}</Text></View><MaterialIcons name={item.id === reciterId ? "radio-button-checked" : "radio-button-unchecked"} size={21} color={colors.primary} /></Pressable>)}</View></View></Modal>

      <Modal visible={noteOpen} animationType="slide" transparent onRequestClose={() => setNoteOpen(false)}><View style={styles.modalBack}><View style={[styles.noteSheet, { backgroundColor: colors.surface }]}><View style={[styles.sheetHandle, { backgroundColor: colors.border }]} /><View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: colors.foreground }]}>ملاحظة لصفحة {page}</Text><Pressable onPress={() => setNoteOpen(false)} style={({ pressed }) => [styles.close, { backgroundColor: colors.background, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name="close" size={20} color={colors.foreground} /></Pressable></View><TextInput value={noteText} onChangeText={setNoteText} multiline placeholder="اكتب ملاحظتك الخاصة هنا..." placeholderTextColor={colors.muted} textAlign="right" style={[styles.noteInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]} /><View style={styles.noteButtons}>{pageNote ? <Pressable onPress={async () => { const result = await deleteMushafNote(pageNote.id); setLibrary(result); setNoteText(""); setNoteOpen(false); }} style={({ pressed }) => [styles.noteDelete, { opacity: pressed ? 0.6 : 1 }]}><Text style={[styles.noteDeleteText, { color: colors.error }]}>حذف</Text></Pressable> : <View />}<Pressable onPress={saveNote} style={({ pressed }) => [styles.noteSave, { backgroundColor: colors.primary, opacity: pressed ? 0.62 : 1 }]}><Text style={styles.noteSaveText}>حفظ الملاحظة</Text></Pressable></View></View></View></Modal>

      <Modal visible={libraryOpen} animationType="slide" transparent onRequestClose={() => setLibraryOpen(false)}><View style={styles.modalBack}><View style={[styles.librarySheet, { backgroundColor: colors.surface }]}><View style={[styles.sheetHandle, { backgroundColor: colors.border }]} /><View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: colors.foreground }]}>علاماتي وملاحظاتي</Text><Pressable onPress={() => setLibraryOpen(false)} style={({ pressed }) => [styles.close, { backgroundColor: colors.background, opacity: pressed ? 0.65 : 1 }]}><MaterialIcons name="close" size={20} color={colors.foreground} /></Pressable></View><ScrollView contentContainerStyle={styles.libraryList}>{library.bookmarks.length === 0 && library.notes.length === 0 ? <Text style={[styles.emptyLibrary, { color: colors.muted }]}>لم تحفظ علامات أو ملاحظات بعد.</Text> : null}{library.bookmarks.map((item) => <Pressable key={`bookmark-${item.page}`} onPress={() => { changePage(item.page); setLibraryOpen(false); }} style={({ pressed }) => [styles.libraryItem, { borderColor: colors.border, opacity: pressed ? 0.62 : 1 }]}><MaterialIcons name="bookmark" size={19} color={colors.accent} /><View style={styles.libraryItemCopy}><Text style={[styles.libraryItemTitle, { color: colors.foreground }]}>علامة — صفحة {item.page}</Text><Text numberOfLines={1} style={[styles.libraryItemSub, { color: colors.muted }]}>{item.label}</Text></View></Pressable>)}{library.notes.map((item) => <Pressable key={item.id} onPress={() => { changePage(item.page); setLibraryOpen(false); }} style={({ pressed }) => [styles.libraryItem, { borderColor: colors.border, opacity: pressed ? 0.62 : 1 }]}><MaterialIcons name="sticky-note-2" size={19} color={colors.primary} /><View style={styles.libraryItemCopy}><Text style={[styles.libraryItemTitle, { color: colors.foreground }]}>ملاحظة — صفحة {item.page}</Text><Text numberOfLines={2} style={[styles.libraryItemSub, { color: colors.muted }]}>{item.text}</Text></View></Pressable>)}</ScrollView></View></View></Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  reader: { flex: 1 },
  toolbar: { marginHorizontal: 10, height: 54, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8, marginBottom: 7 },
  toolbarButton: { width: 38, height: 38, justifyContent: "center", alignItems: "center", borderRadius: 19 },
  pageInfo: { alignItems: "center", minWidth: 70 }, pageInfoMain: { fontSize: 13, fontWeight: "800" }, pageInfoSub: { fontSize: 10, marginTop: 1 },
  tafsirAction: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 7 }, tafsirActionText: { fontSize: 11, fontWeight: "800" },
  audioBar: { marginHorizontal: 10, minHeight: 58, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 9 },
  audioCopy: { flex: 1 }, reciterTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }, audioTitle: { fontSize: 12, fontWeight: "800", textAlign: "right" }, audioSub: { fontSize: 10, marginTop: 3, textAlign: "right" },
  audioPlay: { width: 37, height: 37, borderRadius: 18.5, justifyContent: "center", alignItems: "center" }, audioTool: { width: 33, height: 33, borderRadius: 16.5, justifyContent: "center", alignItems: "center" },
  audioMessage: { marginHorizontal: 16, marginTop: 5, textAlign: "right", fontSize: 10, lineHeight: 15 },
  scrollContent: { flexGrow: 1, padding: 0, alignItems: "center", justifyContent: "center" }, scrollContentWithControls: { paddingHorizontal: 6, paddingTop: 8, paddingBottom: 24, justifyContent: "flex-start" }, pageStage: { flexShrink: 0, position: "relative", backgroundColor: "#FCF2E3" },
  mushafPage: { width: "100%", height: "100%", borderRadius: 0, borderWidth: StyleSheet.hairlineWidth, borderColor: "#EBDAC2", backgroundColor: "#FCF2E3", paddingHorizontal: 12, paddingTop: 18, paddingBottom: 13 },
  paperPageWrap: { flex: 1, marginHorizontal: -12, marginVertical: -18, backgroundColor: "#FCF2E3", justifyContent: "center", alignItems: "center", overflow: "hidden" }, paperZoomLayer: { width: "100%", height: "100%" }, paperPageImage: { width: "100%", height: "100%", backgroundColor: "#FCF2E3" },
  pageHeader: { height: 28, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 1 }, headerMeta: { fontSize: 13, color: "#786A5C", fontWeight: "700", textAlign: "right" },
  ayahArea: { flex: 1, justifyContent: "flex-start", paddingTop: 24, paddingBottom: 6 }, surahFrame: { minHeight: 34, borderWidth: 1, borderColor: "#9B7443", flexDirection: "row", alignItems: "center", backgroundColor: "#FBF0DF", paddingHorizontal: 4, marginBottom: 6 }, surahFrameCenter: { flex: 1, minHeight: 25, justifyContent: "center", alignItems: "center", marginHorizontal: 4, borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth, borderColor: "#B28D5E" }, surahOrnament: { color: "#946A39", fontFamily: "serif", fontSize: 19, width: 28, textAlign: "center" }, surahFrameTitle: { color: "#1B130E", fontSize: 16, textAlign: "center" }, fixedBasmallah: { color: "#17110C", fontSize: 19, lineHeight: 26, textAlign: "center", writingDirection: "rtl", marginBottom: 4 }, fixedAyahLine: { color: "#15100C", fontSize: 17, lineHeight: 26, textAlign: "right", writingDirection: "rtl", includeFontPadding: false }, fixedLastReadLine: { color: "#7E531E", textDecorationLine: "underline", textDecorationColor: "#B68A4B", textDecorationStyle: "dotted" },
  pageFooter: { height: 22, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 2 }, footerMeta: { color: "#887766", fontSize: 10, fontWeight: "700" }, footerPage: { color: "#887766", fontSize: 12, fontWeight: "700" },
  mushafActions: { flexDirection: "row", gap: 8, marginTop: 10, alignItems: "stretch" }, mushafAction: { flex: 1, minHeight: 49, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, paddingHorizontal: 8 }, mushafActionSmall: { width: 49, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth, justifyContent: "center", alignItems: "center" }, mushafActionText: { fontSize: 11, fontWeight: "800" },
  paperTools: { marginTop: 9, minHeight: 58, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 8 }, paperToolsCopy: { flex: 1 }, paperToolsTitle: { fontSize: 12, fontWeight: "800", textAlign: "right" }, paperToolsSub: { fontSize: 10, textAlign: "right", marginTop: 3 }, paperToolIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" }, paperDownloadMessage: { marginHorizontal: 14, marginTop: 5, textAlign: "right", fontSize: 10, lineHeight: 15 },
  modalBack: { flex: 1, backgroundColor: "rgba(0,0,0,0.38)", justifyContent: "flex-end" }, sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: 340 }, pickerSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: 350, maxHeight: "75%" }, noteSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: 310 }, librarySheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: 350, maxHeight: "75%" }, reciterSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: 300 },
  sheetHandle: { width: 42, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 15 }, sheetHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, sheetTitle: { fontSize: 18, fontWeight: "800", textAlign: "right" }, close: { width: 35, height: 35, alignItems: "center", justifyContent: "center", borderRadius: 17.5 },
  pickerList: { paddingTop: 12, paddingBottom: 12 }, pickerAyah: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth }, pickerText: { flex: 1, fontFamily: "serif", fontSize: 16, lineHeight: 27, textAlign: "right" }, pickerNumber: { width: 26, height: 26, borderRadius: 13, textAlign: "center", textAlignVertical: "center", fontWeight: "800", backgroundColor: "rgba(10,126,164,0.08)" },
  sheetAyah: { fontFamily: "serif", fontSize: 19, lineHeight: 36, textAlign: "right", marginTop: 20 }, tafsirText: { fontSize: 16, lineHeight: 30, textAlign: "right", marginTop: 20 }, tafsirLoading: { marginTop: 28 }, tafsirNote: { fontSize: 11, textAlign: "right", marginTop: 20, lineHeight: 18 },
  noteInput: { minHeight: 130, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 13, fontSize: 15, lineHeight: 25, marginTop: 18, textAlignVertical: "top", writingDirection: "rtl" }, noteButtons: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 }, noteSave: { minWidth: 126, height: 44, borderRadius: 14, justifyContent: "center", alignItems: "center", paddingHorizontal: 14 }, noteSaveText: { color: "#fff", fontSize: 13, fontWeight: "800" }, noteDelete: { paddingHorizontal: 8, paddingVertical: 10 }, noteDeleteText: { fontSize: 13, fontWeight: "800" },
  reciterHint: { fontSize: 12, lineHeight: 19, textAlign: "right", marginTop: 12, marginBottom: 8 }, reciterItem: { minHeight: 66, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, paddingHorizontal: 14, marginTop: 10, flexDirection: "row", alignItems: "center", gap: 12 }, reciterItemCopy: { flex: 1 }, reciterItemTitle: { fontSize: 14, fontWeight: "800", textAlign: "right" }, reciterItemSub: { fontSize: 11, marginTop: 3, textAlign: "right" },
  libraryList: { paddingTop: 10, paddingBottom: 12 }, emptyLibrary: { textAlign: "center", fontSize: 13, paddingVertical: 25 }, libraryItem: { flexDirection: "row", gap: 10, alignItems: "flex-start", borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 13 }, libraryItemCopy: { flex: 1 }, libraryItemTitle: { fontSize: 13, fontWeight: "800", textAlign: "right" }, libraryItemSub: { fontSize: 11, lineHeight: 18, marginTop: 3, textAlign: "right" },
});
