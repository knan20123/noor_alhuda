export type SurahInfo = {
  number: number;
  name: string;
  ayahs: number;
  revelation: "مكية" | "مدنية";
};

export const surahs: SurahInfo[] = [
  { number: 1, name: "الفاتحة", ayahs: 7, revelation: "مكية" }, { number: 2, name: "البقرة", ayahs: 286, revelation: "مدنية" }, { number: 3, name: "آل عمران", ayahs: 200, revelation: "مدنية" }, { number: 4, name: "النساء", ayahs: 176, revelation: "مدنية" },
  { number: 5, name: "المائدة", ayahs: 120, revelation: "مدنية" }, { number: 6, name: "الأنعام", ayahs: 165, revelation: "مكية" }, { number: 7, name: "الأعراف", ayahs: 206, revelation: "مكية" }, { number: 8, name: "الأنفال", ayahs: 75, revelation: "مدنية" },
  { number: 9, name: "التوبة", ayahs: 129, revelation: "مدنية" }, { number: 10, name: "يونس", ayahs: 109, revelation: "مكية" }, { number: 11, name: "هود", ayahs: 123, revelation: "مكية" }, { number: 12, name: "يوسف", ayahs: 111, revelation: "مكية" },
  { number: 13, name: "الرعد", ayahs: 43, revelation: "مدنية" }, { number: 14, name: "إبراهيم", ayahs: 52, revelation: "مكية" }, { number: 15, name: "الحجر", ayahs: 99, revelation: "مكية" }, { number: 16, name: "النحل", ayahs: 128, revelation: "مكية" },
  { number: 17, name: "الإسراء", ayahs: 111, revelation: "مكية" }, { number: 18, name: "الكهف", ayahs: 110, revelation: "مكية" }, { number: 19, name: "مريم", ayahs: 98, revelation: "مكية" }, { number: 20, name: "طه", ayahs: 135, revelation: "مكية" },
  { number: 21, name: "الأنبياء", ayahs: 112, revelation: "مكية" }, { number: 22, name: "الحج", ayahs: 78, revelation: "مدنية" }, { number: 23, name: "المؤمنون", ayahs: 118, revelation: "مكية" }, { number: 24, name: "النور", ayahs: 64, revelation: "مدنية" },
  { number: 25, name: "الفرقان", ayahs: 77, revelation: "مكية" }, { number: 26, name: "الشعراء", ayahs: 227, revelation: "مكية" }, { number: 27, name: "النمل", ayahs: 93, revelation: "مكية" }, { number: 28, name: "القصص", ayahs: 88, revelation: "مكية" },
  { number: 29, name: "العنكبوت", ayahs: 69, revelation: "مكية" }, { number: 30, name: "الروم", ayahs: 60, revelation: "مكية" }, { number: 31, name: "لقمان", ayahs: 34, revelation: "مكية" }, { number: 32, name: "السجدة", ayahs: 30, revelation: "مكية" },
  { number: 33, name: "الأحزاب", ayahs: 73, revelation: "مدنية" }, { number: 34, name: "سبأ", ayahs: 54, revelation: "مكية" }, { number: 35, name: "فاطر", ayahs: 45, revelation: "مكية" }, { number: 36, name: "يس", ayahs: 83, revelation: "مكية" },
  { number: 37, name: "الصافات", ayahs: 182, revelation: "مكية" }, { number: 38, name: "ص", ayahs: 88, revelation: "مكية" }, { number: 39, name: "الزمر", ayahs: 75, revelation: "مكية" }, { number: 40, name: "غافر", ayahs: 85, revelation: "مكية" },
  { number: 41, name: "فصلت", ayahs: 54, revelation: "مكية" }, { number: 42, name: "الشورى", ayahs: 53, revelation: "مكية" }, { number: 43, name: "الزخرف", ayahs: 89, revelation: "مكية" }, { number: 44, name: "الدخان", ayahs: 59, revelation: "مكية" },
  { number: 45, name: "الجاثية", ayahs: 37, revelation: "مكية" }, { number: 46, name: "الأحقاف", ayahs: 35, revelation: "مكية" }, { number: 47, name: "محمد", ayahs: 38, revelation: "مدنية" }, { number: 48, name: "الفتح", ayahs: 29, revelation: "مدنية" },
  { number: 49, name: "الحجرات", ayahs: 18, revelation: "مدنية" }, { number: 50, name: "ق", ayahs: 45, revelation: "مكية" }, { number: 51, name: "الذاريات", ayahs: 60, revelation: "مكية" }, { number: 52, name: "الطور", ayahs: 49, revelation: "مكية" },
  { number: 53, name: "النجم", ayahs: 62, revelation: "مكية" }, { number: 54, name: "القمر", ayahs: 55, revelation: "مكية" }, { number: 55, name: "الرحمن", ayahs: 78, revelation: "مدنية" }, { number: 56, name: "الواقعة", ayahs: 96, revelation: "مكية" },
  { number: 57, name: "الحديد", ayahs: 29, revelation: "مدنية" }, { number: 58, name: "المجادلة", ayahs: 22, revelation: "مدنية" }, { number: 59, name: "الحشر", ayahs: 24, revelation: "مدنية" }, { number: 60, name: "الممتحنة", ayahs: 13, revelation: "مدنية" },
  { number: 61, name: "الصف", ayahs: 14, revelation: "مدنية" }, { number: 62, name: "الجمعة", ayahs: 11, revelation: "مدنية" }, { number: 63, name: "المنافقون", ayahs: 11, revelation: "مدنية" }, { number: 64, name: "التغابن", ayahs: 18, revelation: "مدنية" },
  { number: 65, name: "الطلاق", ayahs: 12, revelation: "مدنية" }, { number: 66, name: "التحريم", ayahs: 12, revelation: "مدنية" }, { number: 67, name: "الملك", ayahs: 30, revelation: "مكية" }, { number: 68, name: "القلم", ayahs: 52, revelation: "مكية" },
  { number: 69, name: "الحاقة", ayahs: 52, revelation: "مكية" }, { number: 70, name: "المعارج", ayahs: 44, revelation: "مكية" }, { number: 71, name: "نوح", ayahs: 28, revelation: "مكية" }, { number: 72, name: "الجن", ayahs: 28, revelation: "مكية" },
  { number: 73, name: "المزمل", ayahs: 20, revelation: "مكية" }, { number: 74, name: "المدثر", ayahs: 56, revelation: "مكية" }, { number: 75, name: "القيامة", ayahs: 40, revelation: "مكية" }, { number: 76, name: "الإنسان", ayahs: 31, revelation: "مدنية" },
  { number: 77, name: "المرسلات", ayahs: 50, revelation: "مكية" }, { number: 78, name: "النبأ", ayahs: 40, revelation: "مكية" }, { number: 79, name: "النازعات", ayahs: 46, revelation: "مكية" }, { number: 80, name: "عبس", ayahs: 42, revelation: "مكية" },
  { number: 81, name: "التكوير", ayahs: 29, revelation: "مكية" }, { number: 82, name: "الانفطار", ayahs: 19, revelation: "مكية" }, { number: 83, name: "المطففين", ayahs: 36, revelation: "مكية" }, { number: 84, name: "الانشقاق", ayahs: 25, revelation: "مكية" },
  { number: 85, name: "البروج", ayahs: 22, revelation: "مكية" }, { number: 86, name: "الطارق", ayahs: 17, revelation: "مكية" }, { number: 87, name: "الأعلى", ayahs: 19, revelation: "مكية" }, { number: 88, name: "الغاشية", ayahs: 26, revelation: "مكية" },
  { number: 89, name: "الفجر", ayahs: 30, revelation: "مكية" }, { number: 90, name: "البلد", ayahs: 20, revelation: "مكية" }, { number: 91, name: "الشمس", ayahs: 15, revelation: "مكية" }, { number: 92, name: "الليل", ayahs: 21, revelation: "مكية" },
  { number: 93, name: "الضحى", ayahs: 11, revelation: "مكية" }, { number: 94, name: "الشرح", ayahs: 8, revelation: "مكية" }, { number: 95, name: "التين", ayahs: 8, revelation: "مكية" }, { number: 96, name: "العلق", ayahs: 19, revelation: "مكية" },
  { number: 97, name: "القدر", ayahs: 5, revelation: "مكية" }, { number: 98, name: "البينة", ayahs: 8, revelation: "مدنية" }, { number: 99, name: "الزلزلة", ayahs: 8, revelation: "مدنية" }, { number: 100, name: "العاديات", ayahs: 11, revelation: "مكية" },
  { number: 101, name: "القارعة", ayahs: 11, revelation: "مكية" }, { number: 102, name: "التكاثر", ayahs: 8, revelation: "مكية" }, { number: 103, name: "العصر", ayahs: 3, revelation: "مكية" }, { number: 104, name: "الهمزة", ayahs: 9, revelation: "مكية" },
  { number: 105, name: "الفيل", ayahs: 5, revelation: "مكية" }, { number: 106, name: "قريش", ayahs: 4, revelation: "مكية" }, { number: 107, name: "الماعون", ayahs: 7, revelation: "مكية" }, { number: 108, name: "الكوثر", ayahs: 3, revelation: "مكية" },
  { number: 109, name: "الكافرون", ayahs: 6, revelation: "مكية" }, { number: 110, name: "النصر", ayahs: 3, revelation: "مدنية" }, { number: 111, name: "المسد", ayahs: 5, revelation: "مكية" }, { number: 112, name: "الإخلاص", ayahs: 4, revelation: "مكية" },
  { number: 113, name: "الفلق", ayahs: 5, revelation: "مكية" }, { number: 114, name: "الناس", ayahs: 6, revelation: "مكية" },
];

export const defaultTimings = { Fajr: "05:03", Sunrise: "06:23", Dhuhr: "12:15", Asr: "15:28", Maghrib: "18:07", Isha: "19:27" };

export const cityPresets = [
  { name: "مكة المكرمة", city: "Makkah", country: "Saudi Arabia", lat: 21.4225, lon: 39.8262 },
  { name: "المدينة المنورة", city: "Madinah", country: "Saudi Arabia", lat: 24.5247, lon: 39.5692 },
  { name: "الرياض", city: "Riyadh", country: "Saudi Arabia", lat: 24.7136, lon: 46.6753 },
  { name: "جدة", city: "Jeddah", country: "Saudi Arabia", lat: 21.4858, lon: 39.1925 },
  { name: "القاهرة", city: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357 },
  { name: "دبي", city: "Dubai", country: "United Arab Emirates", lat: 25.2048, lon: 55.2708 },
  { name: "إسطنبول", city: "Istanbul", country: "Turkey", lat: 41.0082, lon: 28.9784 },
  { name: "الدوحة", city: "Doha", country: "Qatar", lat: 25.2854, lon: 51.5310 },
];

export const adhkarSections = [
  {
    id: "morning", title: "أذكار الصباح", subtitle: "ابدأ يومك بذكر الله", icon: "wb-sunny", items: [
      { text: "أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له.", count: 1 },
      { text: "اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور.", count: 1 },
      { text: "سبحان الله وبحمده.", count: 100 },
    ],
  },
  {
    id: "evening", title: "أذكار المساء", subtitle: "سكنٌ للقلب في آخر النهار", icon: "nights-stay", items: [
      { text: "أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له.", count: 1 },
      { text: "اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير.", count: 1 },
      { text: "أعوذ بكلمات الله التامات من شر ما خلق.", count: 3 },
    ],
  },
  {
    id: "prayer", title: "أذكار بعد الصلاة", subtitle: "ورد قصير بعد الفريضة", icon: "mosque", items: [
      { text: "أستغفر الله.", count: 3 },
      { text: "اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام.", count: 1 },
      { text: "سبحان الله، والحمد لله، والله أكبر.", count: 33 },
    ],
  },
];

export type TasbihPreset = { text: string; goal: number };

export const tasbihPresets: TasbihPreset[] = [
  { text: "سبحان الله", goal: 33 },
  { text: "الحمد لله", goal: 33 },
  { text: "الله أكبر", goal: 34 },
  { text: "لا إله إلا الله", goal: 100 },
  { text: "أستغفر الله", goal: 100 },
  { text: "سبحان الله وبحمده", goal: 100 },
  { text: "لا حول ولا قوة إلا بالله", goal: 100 },
  { text: "اللهم صل على محمد", goal: 100 },
  { text: "حسبي الله ونعم الوكيل", goal: 100 },
  { text: "لا إله إلا الله وحده لا شريك له", goal: 100 },
];

export type DuaItem = { title: string; text: string };
export type DuaCategory = { id: string; title: string; icon: string; description: string; items: DuaItem[] };

export const duaCategories: DuaCategory[] = [
  { id: "daily", title: "اليومية", icon: "wb-sunny", description: "دعاء يرافقك في يومك", items: [
    { title: "دعاء بداية اليوم", text: "اللهم إني أسألك خير هذا اليوم، فتحه ونصره ونوره وبركته وهداه." },
    { title: "دعاء العافية", text: "اللهم إني أسألك العفو والعافية في الدنيا والآخرة." },
    { title: "دعاء الرزق", text: "اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمّن سواك." },
    { title: "دعاء ختام المجلس", text: "سبحانك اللهم وبحمدك، أشهد أن لا إله إلا أنت، أستغفرك وأتوب إليك." },
  ] },
  { id: "quran", title: "القرآن", icon: "menu-book", description: "أدعية من القرآن الكريم", items: [
    { title: "طلب العلم", text: "رَبِّ زِدْنِي عِلْمًا." },
    { title: "طلب الثبات", text: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً." },
    { title: "صلاح الدنيا والآخرة", text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ." },
    { title: "المغفرة", text: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ." },
  ] },
  { id: "worry", title: "الهم والكرب", icon: "favorite", description: "سكينة عند الضيق", items: [
    { title: "دعاء ذي النون", text: "لا إله إلا أنت سبحانك إني كنت من الظالمين." },
    { title: "دعاء تفويض الأمر", text: "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم." },
    { title: "دعاء الهم", text: "اللهم إني عبدك ابن عبدك ابن أمتك، ناصيتي بيدك، ماض في حكمك، عدل في قضاؤك." },
    { title: "دعاء الطمأنينة", text: "اللهم رحمتك أرجو، فلا تكلني إلى نفسي طرفة عين، وأصلح لي شأني كله." },
  ] },
  { id: "forgiveness", title: "الاستغفار", icon: "auto-awesome", description: "توبة ورجوع إلى الله", items: [
    { title: "سيد الاستغفار", text: "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت." },
    { title: "دعاء المغفرة", text: "رب اغفر لي وتب علي إنك أنت التواب الرحيم." },
    { title: "استغفار شامل", text: "أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه." },
    { title: "طلب الرحمة", text: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ." },
  ] },
  { id: "family", title: "الأسرة", icon: "family-restroom", description: "للوالدين والذرية والبيت", items: [
    { title: "دعاء الوالدين", text: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا." },
    { title: "دعاء الذرية", text: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا." },
    { title: "دعاء صلاح الأبناء", text: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ." },
    { title: "دعاء جمع القلوب", text: "اللهم ألّف بين قلوبنا وأصلح ذات بيننا واهدنا سبل السلام." },
  ] },
  { id: "health", title: "الصحة والعافية", icon: "health-and-safety", description: "دعاء العافية والشفاء", items: [
    { title: "دعاء الشفاء", text: "اللهم رب الناس أذهب البأس، اشف أنت الشافي، لا شفاء إلا شفاؤك، شفاء لا يغادر سقماً." },
    { title: "دعاء العافية", text: "اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري." },
    { title: "دعاء الحفظ", text: "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم." },
    { title: "دعاء المرض", text: "أسأل الله العظيم رب العرش العظيم أن يشفيك." },
  ] },
  { id: "travel", title: "السفر", icon: "flight", description: "دعاء الطريق والعودة", items: [
    { title: "دعاء السفر", text: "سبحان الذي سخر لنا هذا وما كنا له مقرنين وإنا إلى ربنا لمنقلبون." },
    { title: "دعاء دخول البلدة", text: "اللهم رب السماوات السبع وما أظللن، ورب الأرضين السبع وما أقللن، أسألك خير هذه القرية وخير أهلها." },
    { title: "دعاء العودة", text: "آيبون تائبون عابدون لربنا حامدون." },
    { title: "دعاء المنزل", text: "أعوذ بكلمات الله التامات من شر ما خلق." },
  ] },
  { id: "study", title: "العلم والعمل", icon: "school", description: "توفيق وفهم وسداد", items: [
    { title: "دعاء الفهم", text: "اللهم انفعني بما علمتني وعلمني ما ينفعني وزدني علماً." },
    { title: "دعاء التوفيق", text: "اللهم لا سهل إلا ما جعلته سهلاً وأنت تجعل الحزن إذا شئت سهلاً." },
    { title: "دعاء السداد", text: "اللهم إني أسألك الهدى والتقى والعفاف والغنى." },
    { title: "دعاء العمل", text: "رب اشرح لي صدري ويسر لي أمري واحلل عقدة من لساني يفقهوا قولي." },
  ] },
  { id: "sleep", title: "النوم والاستيقاظ", icon: "bedtime", description: "أدعية السكينة قبل النوم وبعده", items: [
    { title: "عند النوم", text: "باسمك اللهم أموت وأحيا." },
    { title: "دعاء التفويض", text: "اللهم أسلمت نفسي إليك، وفوضت أمري إليك، ووجهت وجهي إليك، وألجأت ظهري إليك، رغبة ورهبة إليك." },
    { title: "عند الاستيقاظ", text: "الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور." },
    { title: "طلب الراحة", text: "اللهم غارت النجوم وهدأت العيون وأنت حي قيوم، يا حي يا قيوم أنم عيني وأهدئ ليلي." },
  ] },
  { id: "home", title: "البيت والحياة", icon: "home", description: "دعاء الدخول والخروج وبركة المنزل", items: [
    { title: "عند دخول المنزل", text: "اللهم إني أسألك خير المولج وخير المخرج، بسم الله ولجنا وبسم الله خرجنا وعلى ربنا توكلنا." },
    { title: "عند الخروج", text: "بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله." },
    { title: "دعاء بركة البيت", text: "اللهم بارك لنا في بيتنا وأهلنا، واجعله بيتاً عامراً بذكرك وطاعتك." },
    { title: "دعاء اجتماع الأسرة", text: "اللهم اجمع بيننا على خير، وألّف بين قلوبنا، واهدنا سبل السلام." },
  ] },
  { id: "food", title: "الطعام واللباس", icon: "restaurant", description: "أذكار النعم اليومية وشكرها", items: [
    { title: "قبل الطعام", text: "بسم الله." },
    { title: "بعد الطعام", text: "الحمد لله الذي أطعمني هذا ورزقنيه من غير حول مني ولا قوة." },
    { title: "شكر النعمة", text: "الحمد لله الذي أطعمنا وسقانا وجعلنا مسلمين." },
    { title: "عند لبس الثوب", text: "الحمد لله الذي كساني هذا الثوب ورزقنيه من غير حول مني ولا قوة." },
  ] },
  { id: "relief", title: "الدَّين والفرج", icon: "savings", description: "دعاء عند الحاجة وطلب التيسير", items: [
    { title: "دعاء قضاء الدَّين", text: "اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمّن سواك." },
    { title: "دعاء الكفاية", text: "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم." },
    { title: "دعاء التيسير", text: "اللهم لا سهل إلا ما جعلته سهلاً وأنت تجعل الحزن إذا شئت سهلاً." },
    { title: "دعاء تفريج الكرب", text: "اللهم رحمتك أرجو، فلا تكلني إلى نفسي طرفة عين، وأصلح لي شأني كله." },
  ] },
  { id: "prophets", title: "أدعية الأنبياء", icon: "auto-stories", description: "أدعية قرآنية جامعة", items: [
    { title: "دعاء موسى عليه السلام", text: "رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي، يَفْقَهُوا قَوْلِي." },
    { title: "دعاء يونس عليه السلام", text: "لا إله إلا أنت سبحانك إني كنت من الظالمين." },
    { title: "دعاء أيوب عليه السلام", text: "أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ." },
    { title: "دعاء سليمان عليه السلام", text: "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَى وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ." },
  ] },
];

export const duas = duaCategories.flatMap((category) => category.items);

export const fallbackFatiha = [
  "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ", "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", "الرَّحْمَنِ الرَّحِيمِ", "مَالِكِ يَوْمِ الدِّينِ", "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
];
