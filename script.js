/* =====================================================
   سفر با سوره لقمان — script.js
   بخش‌ها:
   1. تنظیمات        2. محتوا (آیات، موضوع‌ها، سؤال‌ها)
   3. ابزارها        4. ذخیره‌سازی (localStorage / Supabase)
   5. اجزای مشترک    6. صفحه‌ها
   7. مسابقه         8. دیوار حکمت‌ها
   9. پنل مدیریت     10. مسیریابی و شروع
   ===================================================== */
(function () {
  "use strict";

  /* ================= 1. تنظیمات ================= */
  const CONFIG = {
    dataProvider: "local",          // "local" یا "supabase"
    supabaseUrl: "",                // مثال: https://xxxx.supabase.co
    supabaseAnonKey: "",            // فقط کلید anon؛ هرگز service_role را اینجا نگذارید
    requireApproval: false,         // اگر true باشد، پیام تا تأیید مدیر نمایش داده نمی‌شود
    secondsPerQuestion: 30,
    pointsPerQuestion: 10,
  };

  /* ================= 2. محتوا ================= */
  const TOTAL_VERSES = 34;

  const MONTHS = [
    { id: 1, ordinal: "ماه اول",  title: "آغاز حکمت",       from: 1,  to: 14 },
    { id: 2, ordinal: "ماه دوم",  title: "راه زندگی",       from: 15, to: 26 },
    { id: 3, ordinal: "ماه سوم",  title: "نشانه‌های خداوند", from: 27, to: 34 },
  ];

  /*
   * متن عربی و ترجمه فارسی
   * عمداً خالی است تا چیزی جعل نشود. متن تأییدشده را بین دو علامت ` بنویسید.
   * کلید هر مورد شماره آیه است. مثال:
   *   const ARABIC = { 1: `متن آیه اول`, 2: `متن آیه دوم` };
   * متن‌ها بدون هیچ تغییری نمایش داده می‌شوند.
   */
  const ARABIC = {
    1: "الم",
    2: "تِلْكَ آيَاتُ الْكِتَابِ الْحَكِيمِ",
    3: "هُدًى وَ رَحْمَةً لِلْمُحْسِنِينَ",
    4: "الَّذِينَ يُقِيمُونَ الصَّلاةَ وَ يُؤْتُونَ الزَّكَاةَ وَ هُمْ بِالآخِرَةِ هُمْ يُوقِنُونَ",
    5: "أُولَئِكَ عَلَى هُدًى مِنْ رَبِّهِمْ وَ أُولَئِكَ هُمُ الْمُفْلِحُونَ",
    6: "وَ مِنَ النَّاسِ مَنْ يَشْتَرِي لَهْوَ الْحَدِيثِ لِيُضِلَّ عَنْ سَبِيلِ اللَّهِ بِغَيْرِ عِلْمٍ وَ يَتَّخِذَهَا هُزُوًا أُولَئِكَ لَهُمْ عَذَابٌ مُهِينٌ",
    7: "وَ إِذَا تُتْلَى عَلَيْهِ آيَاتُنَا وَلَّى مُسْتَكْبِرًا كَأَنْ لَمْ يَسْمَعْهَا كَأَنَّ فِي أُذُنَيْهِ وَقْرًا فَبَشِّرْهُ بِعَذَابٍ أَلِيمٍ",
    8: "إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ لَهُمْ جَنَّاتُ النَّعِيمِ",
    9: "خَالِدِينَ فِيهَا وَعْدَ اللَّهِ حَقًّا وَ هُوَ الْعَزِيزُ الْحَكِيمُ",
    10: "خَلَقَ السَّمَاوَاتِ بِغَيْرِ عَمَدٍ تَرَوْنَهَا وَ أَلْقَى فِي الأرْضِ رَوَاسِيَ أَنْ تَمِيدَ بِكُمْ وَبَثَّ فِيهَا مِنْ كُلِّ دَابَّةٍ وَ أَنْزَلْنَا مِنَ السَّمَاءِ مَاءً فَأَنْبَتْنَا فِيهَا مِنْ كُلِّ زَوْجٍ كَرِيمٍ",
    11: "هَذَا خَلْقُ اللَّهِ فَأَرُونِي مَاذَا خَلَقَ الَّذِينَ مِنْ دُونِهِ بَلِ الظَّالِمُونَ فِي ضَلالٍ مُبِينٍ",
    12: "وَلَقَدْ آتَيْنَا لُقْمَانَ الْحِكْمَةَ أَنِ اشْكُرْ لِلَّهِ وَ مَنْ يَشْكُرْ فَإِنَّمَا يَشْكُرُ لِنَفْسِهِ وَ مَنْ كَفَرَ فَإِنَّ اللَّهَ غَنِيٌّ حَمِيدٌ",
    13: "وَ إِذْ قَالَ لُقْمَانُ لابْنِهِ وَ هُوَ يَعِظُهُ يَا بُنَيَّ لا تُشْرِكْ بِاللَّهِ إِنَّ الشِّرْكَ لَظُلْمٌ عَظِيمٌ",
    14: "وَ وَصَّيْنَا الإنْسَانَ بِوَالِدَيْهِ حَمَلَتْهُ أُمُّهُ وَهْنًا عَلَى وَهْنٍ وَ فِصَالُهُ فِي عَامَيْنِ أَنِ اشْكُرْ لِي وَ لِوَالِدَيْكَ إِلَيَّ الْمَصِيرُ",
    15: "وَإِنْ جَاهَدَاكَ عَلى أَنْ تُشْرِكَ بِي مَا لَيْسَ لَكَ بِهِ عِلْمٌ فَلا تُطِعْهُمَا وَصَاحِبْهُمَا فِي الدُّنْيَا مَعْرُوفًا وَاتَّبِعْ سَبِيلَ مَنْ أَنَابَ إِلَيَّ ثُمَّ إِلَيَّ مَرْجِعُكُمْ فَأُنَبِّئُكُمْ بِمَا كُنْتُمْ تَعْمَلُونَ",
    16: "يَا بُنَيَّ إِنَّهَا إِنْ تَكُ مِثْقَالَ حَبَّةٍ مِنْ خَرْدَلٍ فَتَكُنْ فِي صَخْرَةٍ أَوْ فِي السَّمَاوَاتِ أَوْ فِي الأرْضِ يَأْتِ بِهَا اللّهُ إِنَّ اللّهَ لَطِيفٌ خَبِيرٌ",
    17: "يَا بُنَيَّ أَقِمِ الصَّلاةَ وَأْمُرْ بِالْمَعْرُوفِ وَانْهَ عَنِ الْمُنْكَرِ وَاصْبِرْ عَلَى مَا أَصَابَكَ إِنَّ ذَلِكَ مِنْ عَزْمِ الأمُورِ",
    18: "وَلا تُصَعِّرْ خَدَّكَ لِلنَّاسِ وَلا تَمْشِ فِي الأرْضِ مَرَحًا إِنَّ اللّهَ لا يُحِبُّ كُلَّ مُخْتَالٍ فَخُورٍ",
    19: "وَاقْصِدْ فِي مَشْيِكَ وَاغْضُضْ مِنْ صَوْتِكَ إِنَّ أَنْكَرَ الأصْوَاتِ لَصَوْتُ الْحَمِيرِ",
    20: "أَلَمْ تَرَوْا أَنَّ اللّهَ سَخَّرَ لَكُمْ مَا فِي السَّمَاوَاتِ وَمَا فِي الأرْضِ وَأَسْبَغَ عَلَيْكُمْ نِعَمَهُ ظَاهِرَةً وَبَاطِنَةً وَمِنَ النَّاسِ مَنْ يُجَادِلُ فِي اللّهِ بِغَيْرِ عِلْمٍ وَلا هُدًى وَلا كِتَابٍ مُنِيرٍ",
    21: "وَإِذَا قِيلَ لَهُمُ اتَّبِعُوا مَا أَنْزَلَ اللّهُ قَالُوا بَلْ نَتَّبِعُ مَا وَجَدْنَا عَلَيْهِ آبَاءَنَا أَوَلَوْ كَانَ الشَّيْطَانُ يَدْعُوهُمْ إِلَى عَذَابِ السَّعِيرِ",
    22: "وَمَنْ يُسْلِمْ وَجْهَهُ إِلَى اللّهِ وَهُوَ مُحْسِنٌ فَقَدِ اسْتَمْسَكَ بِالْعُرْوَةِ الْوُثْقَى وَإِلَى اللّهِ عَاقِبَةُ الأمُورِ",
    23: "وَمَنْ كَفَرَ فَلا يَحْزُنْكَ كُفْرُهُ إِلَيْنَا مَرْجِعُهُمْ فَنُنَبِّئُهُمْ بِمَا عَمِلُوا إِنَّ اللّهَ عَلِيمٌ بِذَاتِ الصُّدُورِ",
    24: "نُمَتِّعُهُمْ قَلِيلا ثُمَّ نَضْطَرُّهُمْ إِلَى عَذَابٍ غَلِيظٍ",
    25: "وَلَئِنْ سَأَلْتَهُمْ مَنْ خَلَقَ السَّمَاوَاتِ وَالأرْضَ لَيَقُولُنَّ اللّهُ قُلِ الْحَمْدُ لِلّهِ بَلْ أَكْثَرُهُمْ لا يَعْلَمُونَ",
    26: "لِلّهِ مَا فِي السَّمَاوَاتِ وَالأرْضِ إِنَّ اللّهَ هُوَ الْغَنِيُّ الْحَمِيدُ",
    27: "وَلَوْ أَنَّمَا فِي الأرْضِ مِنْ شَجَرَةٍ أَقْلامٌ وَالْبَحْرُ يَمُدُّهُ مِنْ بَعْدِهِ سَبْعَةُ أَبْحُرٍ مَا نَفِدَتْ كَلِمَاتُ اللّهِ إِنَّ اللّهَ عَزِيزٌ حَكِيمٌ",
    28: "مَا خَلْقُكُمْ وَلا بَعْثُكُمْ إِلا كَنَفْسٍ وَاحِدَةٍ إِنَّ اللّهَ سَمِيعٌ بَصِيرٌ",
    29: "أَلَمْ تَرَ أَنَّ اللّهَ يُولِجُ اللَّيْلَ فِي النَّهَارِ وَيُولِجُ النَّهَارَ فِي اللَّيْلِ وَسَخَّرَ الشَّمْسَ وَالْقَمَرَ كُلٌّ يَجْرِي إِلَى أَجَلٍ مُسَمًّى وَأَنَّ اللّهَ بِمَا تَعْمَلُونَ خَبِيرٌ",
    30: "ذَلِكَ بِأَنَّ اللّهَ هُوَ الْحَقُّ وَأَنَّ مَا يَدْعُونَ مِنْ دُونِهِ الْبَاطِلُ وَأَنَّ اللّهَ هُوَ الْعَلِيُّ الْكَبِيرُ",
    31: "أَلَمْ تَرَ أَنَّ الْفُلْكَ تَجْرِي فِي الْبَحْرِ بِنِعْمَةِ اللّهِ لِيُرِيَكُمْ مِنْ آيَاتِهِ إِنَّ فِي ذَلِكَ لآيَاتٍ لِكُلِّ صَبَّارٍ شَكُورٍ",
    32: "وَإِذَا غَشِيَهُمْ مَوْجٌ كَالظُّلَلِ دَعَوُا اللّهَ مُخْلِصِينَ لَهُ الدِّينَ فَلَمَّا نَجَّاهُمْ إِلَى الْبَرِّ فَمِنْهُمْ مُقْتَصِدٌ وَمَا يَجْحَدُ بِآيَاتِنَا إِلا كُلُّ خَتَّارٍ كَفُورٍ",
    33: "يَا أَيُّهَا النَّاسُ اتَّقُوا رَبَّكُمْ وَاخْشَوْا يَوْمًا لا يَجْزِي وَالِدٌ عَنْ وَلَدِهِ وَلا مَوْلُودٌ هُوَ جَازٍ عَنْ وَالِدِهِ شَيْئًا إِنَّ وَعْدَ اللّهِ حَقٌّ فَلا تَغُرَّنَّكُمُ الْحَيَاةُ الدُّنْيَا وَلا يَغُرَّنَّكُمْ بِاللّهِ الْغَرُورُ",
    34: "إِنَّ اللّهَ عِنْدَهُ عِلْمُ السَّاعَةِ وَيُنَزِّلُ الْغَيْثَ وَيَعْلَمُ مَا فِي الأرْحَامِ وَمَا تَدْرِي نَفْسٌ مَاذَا تَكْسِبُ غَدًا وَمَا تَدْرِي نَفْسٌ بِأَيِّ أَرْضٍ تَمُوتُ إِنَّ اللّهَ عَلِيمٌ خَبِيرٌ",
  };
  const TRANSLATION = {
    1: "الف، لام، میم.",
    2: "آیه‌هایِ کتاب حکمت‌آموز پیشِ روی شماست",
    3: "که راهنمایی و رحمتی است برای درستکاران؛",
    4: "همان کسانی که نماز را با آدابش می‌خوانند و صدقه می‌دهند و به آخرت کاملا یقین دارند.",
    5: "آنان بر مَرکب هدایت خدا سوارند و آنان همان مردم خوشبخت‌اند.",
    6: "عده‌ای از مردم با تهیه و توزیع محصولات مخرّب فرهنگی، مردم ساده‌لوح را از راه خدا به‌در می‌کنند و آیات و احکام الهی را به مسخره می‌گیرند. عذابی خفت‌بار نصیب چنین جماعتی می‌شود!",
    7: "وقتی آیه‌های ما برایشان خوانده شود، با تکبر رو برمی‌گردانند؛ انگار آیه‌هایمان را اصلاً نشنیده‌اند؛ مانند کسانی که گوش‌هایشان سنگین است! پس به عذابی زجرآور مژده‌شان بده!",
    8: "از طرف دیگر، کسانی که اسلام آورده‌اند و کارهای خوب کرده‌اند، باغ‌های پُرنازونعمتی در انتظارشان است",
    9: "که آنجا ماندنی‌اند. خدا وعده‌ای داده که راستِ راست است؛ چون او شکست‌ناپذیرِ کاردرست است.",
    10: "آسمان‌ها را با ستون‌هایی نامرئی آفریده است. در زمین هم کوه‌هایی ریشه‌دار گذاشته تا زمین با لرزه‌های دائمش زندگی‌تان را به‌هم نریزد. خدا گونه‌های جانوری هم در زمین پراکنده است. از آسمان برف و باران فرستاده‌ایم و با آن، درختان و گیاهان سودمندِ نر و ماده در زمین پرورش داده‌ایم.",
    11: "این است آفرینش خدا! حالا نشانم بدهید کسانی که غیر اویند، یعنی بت‌ها، چه چیزی آفریده‌اند؟! هیچ! بلکه این بت‌پرست‌های بدکار غرق گمراهی‌اند.",
    12: "به لقمان حکمت آموختیم که: «خدا را شکر کن»؛ چون هرکه شکر کند، به‌سود خودش شکر می‌کند. هرکه هم ناشکری کند، دودش به چشم خودش می‌رود! آخر، خدا بی‌نیازِ ستودنی است.",
    13: "لقمان وقتی پسرش را نصیحت می‌کرد، گفت: «گل‌پسرم! به‌جای خدا بت نپرست که بت‌پرستی بد ستمی است.»",
    14: "ما هم به انسان دربارۀ والدینش، به‌ویژه مادرش این‌طور سفارش کردیم: «مرا شکر کن. آنان را هم.» مادرش که او را در دوران حاملگی به شکم می‌کشد، هر روز توانش بیش از پیش تحلیل می‌رود و تازه، دو سال هم شیرش می‌دهد. حواستان باشد که به من ختم می‌شود آخرعاقبتِ همه.",
    15: "اگر هم سعی کردند چیزهای دیگری را بی‌دلیل به‌جای من بپرستی، اطاعتشان نکن. در زندگی روزمره، با آن‌ها بسیار پسندیده معاشرت کن؛ اما در مسائل دینی، دنبال کسی باش که به درگاه من رو آورده باشد. دست‌آخر، به‌سوی من است برگشتنتان؛ پس شما را از کارهایتان باخبر می‌کنم.",
    16: "لقمان ادامه داد: «گل‌پسرم! به‌اندازۀ ارزنی اگر کاری بکنی، زیر سنگ هم که باشد یا در آسمان‌ها یا در دل زمین، خدا حاضرش می‌کند؛ چون خدا نکته‌سنجِ آگاه است.",
    17: "گل‌پسرم! نماز را با آدابش بخوان و امربه‌معروف کن و نهی‌ازمنکر. در برابر سختی‌هایی که برایت پیش می‌آید، صبوری کن که این نشانۀ ارادۀ قوی است.",
    18: "با بی‌اعتنایی، از مردم رو برنگردان و با سرمستی و قلدری روی زمین راه نرو که خدا هیچ خیال‌بافِ خودپسندی را دوست ندارد.",
    19: "در راه و رفتارت متعادل باش و صدایت را بالا نبر که بلندترینِ صداها عرعرِ خرهاست.»",
    20: "مگر نمی‌بینید که خدا تمام مواد و موجودات را در آسمان‌ها و زمین، در اختیارتان گذاشته و شما را غرقِ نعمت‌های ظاهری و باطنیِ خودش کرده است‌؟!\nبرخی مردم بدون هیچ دلیل عقلی یا الهام درونی یا استناد به کتاب روشنگر آسمانی، دربارۀ یکتاییِ خدا چون‌وچرا می‌کنند.",
    21: "وقتی از آن‌ها خواسته می‌شود: «از دستورهایی پیروی کنید که خدا فرستاده است»، جواب می‌دهند: «نه! بلکه از چیزهایی تقلید می‌کنیم که دیدیم پدرانمان دنبال آن‌اند.» یعنی حتی اگر شیطان با این تقلید کورکورانه، به‌طرف آتش سوزان جهنم دعوتشان کرده باشد؟!",
    22: "هرکه خود را با همۀ وجود تسلیم خدا کند و درستکار باشد، به تکیه‌گاه مطمئنی پناه برده است. آخرعاقبتِ همۀ کارها هم فقط دست خداست.",
    23: "نکند هرکه بی‌دین شود، بی‌دینی‌اش غصه‌دارت کند! به‌سوی ماست برگشتنشان و ما از کارهایشان باخبرشان می‌کنیم! خدا خوب می‌داند هر آنچه را در دل‌ها می‌گذرد.",
    24: "از دنیای ناچیز برخوردارشان می‌کنیم؛ ولی دست‌آخر آن‌ها را به‌طرف عذابی نفس‌گیر می‌کشانیم.",
    25: "اگر از آن‌ها بپرسی چه کسی آسمان‌ها و زمین را آفریده است، حتماً پاسخ می‌دهند: «خدا.» بگو: «الحمدلله که معترفید!» ولی بیشترشان عقلشان را به‌کار نمی‌اندازند.",
    26: "آنچه در آسمان‌ها و زمین است، فقط مال خداست؛ زیرا تنها او بی‌نیازِ ستودنی است.",
    27: "هرچه درخت روی زمین است، به‌فرض، قلم شود و دریاها مرکّب آن و دریاهای زیاد دیگری هم بیاید کمکش، ثبت حقایق عالم تمام نمی‌شود. آخر، خدا شکست‌ناپذیرِ کاردرست است.",
    28: "آفرینش همۀ شما و دوباره زنده کردنتان، برای خدا به‌آسانیِ آفرینش و دوباره‌زنده‌کردن یک نفر است! او شنوای آگاه است.",
    29: "مگر ندیدی که خدا در طول سال، مدتی شب‌ها را بلند و روزها را کوتاه می‌کند و مدتی روزها را بلند و شب‌ها را کوتاه‌؟ و اینکه خورشید و ماه را در خدمتتان گذاشته و هر کدامشان برای مدتی معیّن در مدار خود در گردش‌اند؟ و اینکه خدا از کارهایتان آگاه است‌؟",
    30: "احاطۀ خدا بر عالم و آدم به این دلیل است که او ماندنی است و چیزهایی که بت‌پرست‌ها به‌جای خدا صدا می‌زنند، همه نابودشدنی‌اند و دیگر اینکه تنها خدا بلندمرتبۀ بزرگ است.",
    31: "مگر ندیدی که کشتی‌ها به‌واسطۀ قوانین فیزیکی و عوامل جوّیِ مقهور خدا در رودها و دریاها رفت‌وآمد می‌کنند تا خدا گوشه‌ای از نشانه‌های یکتایی‌اش را نشانتان دهد؟! در این قدرت‌نمایی، برای هر صبرکنندۀ شکرگزار نشانه‌هایی از یکتاییِ خداست.",
    32: "وقتی امواج دریا مانند ابرهایی تیره‌وتار محاصره‌شان کند، خدا را از تهِ دل صدا می‌زنند؛ اما وقتی خدا با رساندنشان به ساحل نجاتشان دهد، فقط عدۀ کمی از آن‌ها به همان حالِ خوشِ توحیدی باقی می‌مانند! البته آیه‌هایمان را جز هر عهدشکن نمک‌نشناسی انکار نمی‌کند.",
    33: "مردم! در حضور خدا مراقب رفتارتان باشید. بترسید از روزی که از دست هیچ پدر و مادری برای بچه‌شان کاری ساخته نیست و از دست هیچ بچه‌ای برای پدر و مادرش! وعدۀ خدا حق است. مبادا زندگی دنیا و زرق‌وبرقش گولتان بزند! مبادا شیطان با وعدۀ آمرزش الهی گولتان بزند!",
    34: "زمان قیامت را فقط خدا می‌داند. اوست که هم برف و باران می‌فرستد و هم دقیق می‌داند که بچه‌ها در شکم مادران چه ویژگی‌هایی دارند. کسی چه می‌داند فرداها چه اتفاقاتی برایش می‌افتد و کسی چه می‌داند کجای عالم می‌میرد! فقط خدا دانای آگاه است.",
  };

  /* مسیر یا نشانی فایل صوتی هر آیه. مثال: { 1: "audio/031001.mp3" } */
  const AUDIO = {};

  /*
   * فایل‌های صوتی هر بخش (هر ماه): تلاوت استاد اسلام صبحی و ترجمه صوتی.
   * فایل‌ها یک‌تکه برای کل بخش هستند، نه جدا برای هر آیه.
   */
  const MONTH_AUDIO = {
    1: { recitation: "audio/rec1.mp3", translation: "audio/tr1.mp3" },
    2: { recitation: "audio/rec2.mp3", translation: "audio/tr2.mp3" },
    3: { recitation: "audio/rec3.mp3", translation: "audio/tr3.mp3" },
  };

  /*
   * زمان شروع و پایان هر آیه داخل فایل ماه (به ثانیه). تا وقتی پر نشود،
   * دکمه آیه کل بخش را از اول پخش می‌کند. مثال:
   *   const RECITATION_TIMES = { 1: [0, 8.5], 2: [8.5, 15] };
   * ترجمه صوتی هم همین‌طور با TRANSLATION_TIMES.
   */
  /* آیه‌هایی که زمان‌شان با گوش دادن تأیید شده است؛ بقیه تقریبی‌اند و برچسب «آزمایشی» می‌گیرند */
  const CONFIRMED_TIMES = { recitation: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26], translation: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] };
  const RECITATION_TIMES = {
    1: [6.34, 14.9],
    2: [14.9, 20.36],
    3: [20.36, 25.29],
    4: [25.29, 35.39],
    5: [35.39, 46.15],
    6: [46.15, 64.0],
    7: [64.0, 84.4],
    8: [84.4, 93.39],
    9: [93.39, 101.34],
    10: [101.34, 137.33],
    11: [137.33, 153.38],
    12: [153.38, 171.05],
    13: [171.05, 185.39],
    14: [185.39, 0],
    15: [0, 27.96],
    16: [27.96, 55.85],
    17: [55.85, 76.26],
    18: [76.26, 90.09],
    19: [90.09, 103.84],
    20: [103.84, 133.9],
    21: [133.9, 156.09],
    22: [156.09, 189.07],
    23: [189.07, 206.99],
    24: [206.99, 217.9],
    25: [217.9, 230.8],
    26: [230.8, 0],
    27: [7.5, 30.8],
    28: [30.8, 43.0],
    29: [43.0, 72.0],
    30: [72.0, 89.3],
    31: [89.3, 109.7],
    32: [109.7, 137.1],
    33: [137.1, 173.6],
    34: [173.6, 0],
  };
  const TRANSLATION_TIMES = {
    1: [7.0, 9.98],
    2: [10, 14.07],
    3: [14.07, 18.26],
    4: [18.26, 26],
    5: [27, 33.32],
    6: [34, 50.78],
    7: [51, 66.58],
    8: [67.9, 76.11],
    9: [76.11, 84.57],
    10: [85, 110.63],
    11: [110.8, 126.95],
    12: [127, 144.5],
    13: [144.7, 154.53],
    14: [154.8, 0],
    15: [1.0, 25.5],
    16: [25.79, 42.31],
    17: [42.8, 57.06],
    18: [57.8, 69.27],
    19: [70, 78.75],
    20: [78.8, 103.43],
    21: [104, 126.51],
    22: [127, 140.05],
    23: [141, 154.92],
    24: [155.5, 163.75],
    25: [164, 179.33],
    26: [179.6, 0],
    27: [0.0, 16.7],
    28: [16.7, 28.8],
    29: [28.8, 53.7],
    30: [53.7, 70.9],
    31: [70.9, 95.3],
    32: [95.3, 121.8],
    33: [121.8, 148.4],
    34: [148.4, 0],
  };

  /*
   * پیام و مفهوم آیه: خلاصه پیشنهادی (پیش‌نویس) است، ترجمه نیست
   * و باید پیش از انتشار توسط معلم قرآن بازبینی شود.
   */
  const MESSAGES = [
    "سوره با حروف مقطعه آغاز می‌شود؛ حروفی که مفسران درباره راز آن‌ها دیدگاه‌های گوناگونی دارند.",
    "این آیات، نشانه‌های کتابی سرشار از حکمت‌اند.",
    "قرآن برای نیکوکاران مایه هدایت و رحمت است.",
    "از ویژگی‌های نیکوکاران برپا داشتن نماز، پرداخت زکات و یقین به آخرت است.",
    "کسانی که این ویژگی‌ها را دارند در مسیر هدایت پروردگارند و رستگار می‌شوند.",
    "باید مراقب سخنان بیهوده‌ای بود که انسان را از راه خدا دور می‌کنند و آن را به مسخره می‌گیرند.",
    "تکبر باعث می‌شود انسان حتی با شنیدن آیات الهی خود را به نشنیدن بزند و این پیامد دردناکی دارد.",
    "ایمان همراه با کار شایسته، پاداش باغ‌های پرنعمت دارد.",
    "وعده خدا حق است و او شکست‌ناپذیر و حکیم است.",
    "آسمان‌ها، کوه‌ها، جانداران، باران و گیاهان نشانه‌های قدرت و تدبیر آفریدگارند.",
    "همه این‌ها آفرینش خداست؛ هیچ معبود دیگری چنین آفرینشی ندارد.",
    "خداوند به لقمان حکمت داد. سود شکرگزاری به خود انسان برمی‌گردد و خدا از ما بی‌نیاز است.",
    "نخستین سفارش لقمان به فرزندش دوری از شرک است، زیرا شرک ستمی بزرگ است.",
    "قدر زحمت‌های مادر و پدر را بدانیم؛ سپاس از خدا و سپاس از والدین در کنار هم آمده است.",
    "در شرک نباید از کسی، حتی والدین، پیروی کرد؛ اما در زندگی دنیا باید با آنان به شایستگی رفتار کرد.",
    "هیچ کاری، هرچند بسیار کوچک و پنهان، از علم خدا بیرون نیست.",
    "نماز، دعوت به خوبی، بازداشتن از بدی و شکیبایی در سختی‌ها از سفارش‌های مهم لقمان است.",
    "با تکبر از مردم روی برنگردانیم و مغرورانه راه نرویم؛ خدا خودپسندِ فخرفروش را دوست ندارد.",
    "در راه رفتن میانه‌رو باشیم و صدای خود را آرام نگه داریم.",
    "نعمت‌های آشکار و پنهان خدا فراوان است؛ گفت‌وگو درباره خدا باید بر پایه دانش و هدایت باشد.",
    "پیروی کورکورانه از رسم گذشتگان، بدون اندیشیدن، می‌تواند انسان را گمراه کند.",
    "کسی که خود را به خدا بسپارد و نیکوکار باشد، به دستگیره‌ای محکم چنگ زده است.",
    "انکار منکران نباید تو را اندوهگین کند؛ خدا از آنچه در دل‌هاست آگاه است.",
    "بهره‌مندی کوتاه دنیا نشانه سرانجام خوبِ منکران نیست.",
    "حتی مخالفان می‌پذیرند که خدا آفریدگار آسمان‌ها و زمین است؛ پس ستایش از آنِ اوست.",
    "هرچه در آسمان‌ها و زمین است از آنِ خداست و او بی‌نیاز و ستوده است.",
    "کلمات و علم خدا پایان‌ناپذیر است، حتی اگر همه درختان قلم و دریاها مرکب شوند.",
    "آفرینش و زنده کردن همه انسان‌ها برای خدا مانند یک نفر آسان است.",
    "رفت‌وآمد شب و روز و حرکت منظم خورشید و ماه نشانه تدبیر خداست و او از کارهای ما آگاه است.",
    "خدا حق است و آنچه به جای او خوانده می‌شود باطل است؛ او بلندمرتبه و بزرگ است.",
    "حرکت کشتی‌ها در دریا برای هر انسان شکیبا و سپاسگزار نشانه دارد.",
    "انسان در خطر، خالصانه خدا را می‌خواند؛ مهم این است که پس از نجات نیز وفادار بماند.",
    "تقوا پیشه کنیم؛ در روز قیامت هر کس مسئول خود است. فریب زندگی دنیا را نخوریم.",
    "دانش قیامت نزد خداست؛ انسان از فردای خود و محل مرگش خبر ندارد، اما خدا دانا و آگاه است.",
  ];

  const TOPICS = [
    { id: "gratitude", title: "شکرگزاری", short: "قدردانی از نعمت‌ها", verses: [12, 14, 31],
      text: "در آیه ۱۲، حکمتِ داده‌شده به لقمان با سپاسگزاری از خدا پیوند خورده است. شکر پیش از همه به سود خود انسان است. تمرین امروز: سه نعمت را بنویس و برای یکی از آن‌ها عملی قدردانی کن." },
    { id: "parents", title: "احترام به والدین", short: "مهربانی و قدرشناسی", verses: [14, 15],
      text: "قرآن زحمت‌های مادر را یادآوری می‌کند و سپاس از والدین را سفارش می‌دهد. حتی هنگام اختلاف در عقیده نیز رفتار شایسته با آنان لازم است. تمرین امروز: بدون درخواست آن‌ها در کاری کمک کن." },
    { id: "prayer", title: "نماز و بندگی", short: "پیوند با پروردگار", verses: [4, 17, 22],
      text: "برپا داشتن نماز از ویژگی‌های نیکوکاران و از سفارش‌های لقمان به فرزندش است. بندگی یعنی دل سپردن به خدا همراه با نیکوکاری." },
    { id: "patience", title: "صبر و استقامت", short: "ایستادگی در سختی‌ها", verses: [17, 31],
      text: "لقمان پس از سفارش به نماز و مسئولیت اجتماعی، فرزندش را به شکیبایی در برابر سختی‌ها فرا می‌خواند. صبر یعنی در راه درست ماندن، حتی وقتی آسان نیست." },
    { id: "humility", title: "تواضع و فروتنی", short: "دوری از غرور", verses: [18, 19],
      text: "فروتنی در نگاه، رفتار و راه رفتن دیده می‌شود. لقمان از روی برگرداندن متکبرانه از مردم و فخرفروشی نهی می‌کند." },
    { id: "moderation", title: "اعتدال در رفتار", short: "میانه‌روی و آرامش", verses: [19, 18],
      text: "میانه‌روی در راه رفتن و پایین آوردن صدا، نمونه‌هایی از رفتار متعادل‌اند. تمرین امروز: در یک گفت‌وگوی پرهیجان آرام صحبت کن." },
  ];

  /* سؤال‌های نمونه؛ answer شماره گزینه درست است (از صفر). */
  const SAMPLE_QUESTIONS = [
    { text: "سوره لقمان چند آیه دارد؟", options: ["۲۷", "۳۰", "۳۴", "۴۰"], answer: 2 },
    { text: "سوره لقمان چندمین سوره قرآن است؟", options: ["۲۱", "۳۱", "۴۱", "۱۳"], answer: 1 },
    { text: "بر اساس آیه ۳، قرآن برای چه کسانی هدایت و رحمت است؟", options: ["نیکوکاران", "ثروتمندان", "مسافران", "بازرگانان"], answer: 0 },
    { text: "کدام آیه می‌گوید خداوند به لقمان حکمت داد؟", options: ["آیه ۶", "آیه ۱۲", "آیه ۲۰", "آیه ۲۷"], answer: 1 },
    { text: "نخستین سفارش لقمان به فرزندش (آیه ۱۳) چیست؟", options: ["صبر در سختی‌ها", "پایین آوردن صدا", "شریک قرار ندادن برای خدا", "میانه‌روی در راه رفتن"], answer: 2 },
    { text: "سفارش درباره پدر و مادر و یادآوری زحمت مادر در کدام آیه آمده است؟", options: ["آیه ۱۴", "آیه ۱۸", "آیه ۲۲", "آیه ۹"], answer: 0 },
    { text: "اگر والدین انسان را به شرک وادار کنند، آیه ۱۵ چه می‌آموزد؟", options: ["قطع کامل رابطه", "پیروی نکردن در شرک و رفتار شایسته در دنیا", "پیروی در همه چیز", "بی‌احترامی به آنان"], answer: 1 },
    { text: "در آیه ۱۶، برای نشان دادن علم دقیق خدا از چه مثالی استفاده شده است؟", options: ["قطره باران", "برگ درخت", "دانه خردل", "دانه شن"], answer: 2 },
    { text: "کدام مورد از سفارش‌های آیه ۱۷ است؟", options: ["برپا داشتن نماز", "حج", "روزه", "سفر"], answer: 0 },
    { text: "لقمان در کدام آیه از روی برگرداندن متکبرانه از مردم نهی می‌کند؟", options: ["آیه ۱۱", "آیه ۱۸", "آیه ۲۵", "آیه ۳۰"], answer: 1 },
    { text: "آیه ۱۹ به چه چیزی سفارش می‌کند؟", options: ["تند راه رفتن", "بلند سخن گفتن", "سکوت همیشگی", "میانه‌روی در راه رفتن و آرام کردن صدا"], answer: 3 },
    { text: "مثال درختانی که قلم شوند در کدام آیه آمده است؟", options: ["آیه ۱۰", "آیه ۲۰", "آیه ۲۷", "آیه ۳۴"], answer: 2 },
    { text: "آیه ۳۱ نشانه‌های حرکت کشتی در دریا را برای چه کسانی می‌داند؟", options: ["هر شکیبای سپاسگزار", "هر ناخدای ماهر", "هر تاجر ثروتمند", "هر مسافر خسته"], answer: 0 },
    { text: "بر اساس آیه ۳۴، کدام آگاهی ویژه خداوند معرفی شده است؟", options: ["زمان طلوع خورشید", "زمان قیامت", "تعداد روزهای سال", "نام فصل‌ها"], answer: 1 },
  ];

  /*
   * محتوای منتشرشده: خروجی «پنل مدیریت ← خروجی و انتشار» را
   * جایگزین خط زیر کنید تا تغییرات برای همه دیده شود.
   */
   const PUBLISHED_CONTENT = {"verses":{},"questions":null,"activeMonth":1,"timings":{"recitation":{"1":[6.34,14.9],"2":[14.9,20.36],"3":[20.36,25.29],"4":[25.29,35.39],"5":[35.39,46.15],"6":[46.15,64],"7":[64,84.4],"8":[84.4,93.39],"9":[93.39,101.34],"10":[101.34,137.33],"11":[137.33,153.38],"12":[153.38,171.05],"13":[171.05,185.39],"14":[185.39,0],"15":[0,27.96],"16":[27.96,55.85],"17":[55.85,76.26],"18":[76.26,90.09],"19":[90.09,103.84],"20":[103.84,133.9],"21":[133.9,156.09],"22":[156.09,189.07],"23":[189.07,206.99],"24":[206.99,217.9],"25":[217.9,230.8],"26":[230.8,0],"27":[7.5,30.8],"28":[30.8,43],"29":[43,72],"30":[72,89.3],"31":[89.3,109.7],"32":[109.7,137.1],"33":[137.1,173.6],"34":[173.6,0]},"translation":{"1":[7,9.98],"2":[10,14.07],"3":[14.07,18.26],"4":[18.26,26],"5":[27,33.32],"6":[34,50.78],"7":[51,66.58],"8":[67.9,76.11],"9":[76.11,84.57],"10":[85,110.63],"11":[110.8,126.95],"12":[127,144.5],"13":[144.7,154.53],"14":[154.8,0],"15":[1,25.5],"16":[25.79,42.31],"17":[42.8,57.06],"18":[57.8,69.27],"19":[70,78.75],"20":[78.8,103.43],"21":[104,126.51],"22":[127,140.05],"23":[141,154.92],"24":[155.5,163.75],"25":[164,179.33],"26":[179.6,0],"27":[0,16.7],"28":[16.7,28.8],"29":[28.8,53.7],"30":[53.7,70.9],"31":[70.9,95.3],"32":[95.3,121.8],"33":[121.8,148.4],"34":[148.4,0]}}};

  /* ================= 3. ابزارها ================= */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /** ساخت امن عنصر؛ متن‌ها همیشه textContent هستند (جلوگیری از XSS) */
  function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") el.className = value;
      else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else if (key === "value") el.value = value;
      else el.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      el.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    // مقدار select باید بعد از افزودن گزینه‌ها تنظیم شود
    if (tag === "select" && props && props.value !== undefined) el.value = props.value;
    return el;
  }

  const faNum = (n) => Number(n).toLocaleString("fa-IR", { useGrouping: false });
  const toLatinDigits = (s) => s
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  /** یکسان‌سازی متن برای جست‌وجو (حرکات، ی/ک عربی، همزه، نیم‌فاصله) */
  const normalize = (s) => toLatinDigits(String(s || ""))
    .replace(/ٰ/g, "ا")
    .replace(/[ؐ-ًؚ-ٟۖ-ۭـ]/g, "")
    .replace(/[يىئ]/g, "ی").replace(/ك/g, "ک").replace(/[أإآٱ]/g, "ا")
    .replace(/[ؤ]/g, "و").replace(/[ةۀ]/g, "ه")
    .replace(/[‌\s]+/g, " ").trim().toLowerCase();

  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleDateString("fa-IR"); } catch (e) { return ""; }
  };
  const formatTime = (sec) => `${faNum(Math.floor(sec / 60))}:${faNum(Math.floor(sec % 60)).padStart(2, "۰")}`;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  let toastTimer;
  function toast(text) {
    const box = $("#toast");
    box.textContent = text;
    box.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("is-visible"), 3500);
  }

  /* ================= 4. ذخیره‌سازی ================= */
  const memoryStore = {};
  const Store = {
    get(key, fallback) {
      try {
        const raw = key in memoryStore ? memoryStore[key] : localStorage.getItem("luqman." + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      const raw = JSON.stringify(value);
      try {
        localStorage.setItem("luqman." + key, raw);
        delete memoryStore[key];
        return true;
      } catch (e) {
        memoryStore[key] = raw;   // اگر مرورگر اجازه ذخیره ندهد، تا بستن صفحه نگه داشته می‌شود
        return false;
      }
    },
  };

  /* پیام نمونه برای نمایش ظاهر دیوار؛ با برچسب «نمونه» */
  const SAMPLE_MESSAGES = [{
    id: "sample-1", nickname: "کاربر نمونه", verse: 14, status: "approved", isTest: true, isSample: true,
    message: "این یک پیام نمونه است: از امروز بیشتر از زحمت‌های خانواده‌ام تشکر می‌کنم.",
    change: "کمک روزانه در کارهای خانه", createdAt: "2026-01-01T00:00:00Z",
  }];

  const LocalAdapter = {
    _messages() { return Store.get("messages", SAMPLE_MESSAGES); },
    async listMessages() { return this._messages(); },
    async addMessage(msg) {
      const ok = Store.set("messages", [msg, ...this._messages()]);
      return { persisted: ok };
    },
    async updateMessage(id, patch) {
      Store.set("messages", this._messages().map((m) => (m.id === id ? { ...m, ...patch } : m)));
    },
    async deleteMessage(id) { Store.set("messages", this._messages().filter((m) => m.id !== id)); },
    async deleteTestMessages() { Store.set("messages", this._messages().filter((m) => !m.isTest)); },
    async listScores() { return Store.get("scores", []); },
    async addScore(score) { Store.set("scores", [score, ...Store.get("scores", [])].slice(0, 100)); },
    async clearScores() { Store.set("scores", []); },
  };

  /*
   * آداپتور Supabase (پیش‌نویس؛ هنوز با پروژه واقعی آزمایش نشده)
   * SQL پیشنهادی:
   *
   *   create table messages (
   *     id uuid primary key default gen_random_uuid(),
   *     nickname text not null check (char_length(nickname) between 2 and 20),
   *     verse int not null check (verse between 1 and 34),
   *     message text not null check (char_length(message) between 10 and 400),
   *     change text check (char_length(change) <= 150),
   *     status text not null default 'pending',
   *     created_at timestamptz not null default now()
   *   );
   *   create table scores (
   *     id uuid primary key default gen_random_uuid(),
   *     nickname text not null check (char_length(nickname) between 2 and 20),
   *     score int not null, correct int not null, total int not null, seconds int not null,
   *     created_at timestamptz not null default now()
   *   );
   *   alter table messages enable row level security;
   *   alter table scores enable row level security;
   *   create policy "read approved" on messages for select using (status = 'approved');
   *   create policy "insert pending" on messages for insert with check (status = 'pending');
   *   create policy "insert score" on scores for insert with check (true);
   *
   * خواندن امتیازها، تأیید و حذف باید فقط برای مدیرِ واردشده (Supabase Auth) مجاز شود.
   * امتیازی که در مرورگر محاسبه شود قابل دستکاری است؛ برای مسابقه رسمی تصحیح را سمت سرور ببرید.
   */
  const SupabaseAdapter = {
    async _request(path, options = {}) {
      const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/${path}`, {
        ...options,
        headers: {
          apikey: CONFIG.supabaseAnonKey,
          Authorization: `Bearer ${CONFIG.supabaseAnonKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}`);
      return (options.method || "GET") === "GET" ? res.json() : null;
    },
    async listMessages() {
      const rows = await this._request("messages?select=*&status=eq.approved&order=created_at.desc");
      return rows.map((r) => ({ ...r, createdAt: r.created_at }));
    },
    async addMessage(m) {
      await this._request("messages", { method: "POST", body: JSON.stringify({
        nickname: m.nickname, verse: m.verse, message: m.message, change: m.change }) });
      return { persisted: true, pending: true };
    },
    async addScore(s) {
      await this._request("scores", { method: "POST", body: JSON.stringify({
        nickname: s.nickname, score: s.score, correct: s.correct, total: s.total, seconds: s.seconds }) });
    },
    async listScores() { return []; },
    async updateMessage() { throw new Error("نیازمند ورود مدیر"); },
    async deleteMessage() { throw new Error("نیازمند ورود مدیر"); },
    async deleteTestMessages() { throw new Error("نیازمند ورود مدیر"); },
    async clearScores() { throw new Error("نیازمند ورود مدیر"); },
  };

  const useSupabase = CONFIG.dataProvider === "supabase" && CONFIG.supabaseUrl && CONFIG.supabaseAnonKey;
  const DB = useSupabase ? SupabaseAdapter : LocalAdapter;

  /* محتوا = پیش‌فرض + منتشرشده + پیش‌نویس همین مرورگر (پنل مدیریت) */
  const Content = {
    draft() { return Store.get("content", { verses: {} }); },
    saveDraft(draft) { return Store.set("content", draft); },
    verse(n) {
      const pub = (PUBLISHED_CONTENT.verses || {})[n] || {};
      const local = (this.draft().verses || {})[n] || {};
      const base = { ar: ARABIC[n] || "", fa: TRANSLATION[n] || "", audio: AUDIO[n] || "", msg: MESSAGES[n - 1], msgIsDraft: true };
      const merged = { ...base, ...pub, ...local, n };
      merged.msgIsDraft = merged.msg === base.msg;
      return merged;
    },
    verses() { return Array.from({ length: TOTAL_VERSES }, (_, i) => this.verse(i + 1)); },
    questions() {
      return this.draft().questions || PUBLISHED_CONTENT.questions || SAMPLE_QUESTIONS.map((q) => ({ ...q, sample: true }));
    },
    /** زمان آیه‌ها در فایل ماه: پیش‌فرض + منتشرشده + پیش‌نویس همین مرورگر */
    times(kind) {
      const base = kind === "recitation" ? RECITATION_TIMES : TRANSLATION_TIMES;
      return { ...base, ...((PUBLISHED_CONTENT.timings || {})[kind] || {}), ...((this.draft().timings || {})[kind] || {}) };
    },
    activeMonth() { return Number(this.draft().activeMonth || PUBLISHED_CONTENT.activeMonth || 1); },
    saveVerse(n, patch) {
      const draft = this.draft();
      draft.verses = draft.verses || {};
      const item = { ...draft.verses[n], ...patch };
      // مقدار خالی ذخیره نمی‌شود تا متن‌های نوشته‌شده در script.js پنهان نشوند
      Object.keys(item).forEach((key) => { if (!item[key]) delete item[key]; });
      draft.verses[n] = item;
      return this.saveDraft(draft);
    },
  };

  const monthOf = (n) => MONTHS.find((m) => n >= m.from && n <= m.to);

  /* ================= 5. اجزای مشترک ================= */
  const Player = {
    audio: null, button: null,
    reset(button) {
      if (!button) return;
      button.textContent = button.dataset.label;
      button.setAttribute("aria-pressed", "false");
    },
    stop() {
      if (this.audio) this.audio.pause();
      this.reset(this.button);
      this.audio = this.button = null;
    },
    /** src: نشانی فایل؛ range: [شروع، پایان] به ثانیه (اختیاری) */
    toggle(src, button, range) {
      if (this.button === button) { this.stop(); return; }
      this.stop();
      if (!src) { toast("فایل صوتی هنوز اضافه نشده است."); return; }
      const audio = new Audio(src);
      this.audio = audio;
      this.button = button;
      button.textContent = "⏸ توقف";
      button.setAttribute("aria-pressed", "true");
      const fail = () => {
        if (this.audio !== audio) return;
        this.stop();
        toast("پخش فایل صوتی ممکن نشد. نشانی فایل یا اتصال اینترنت را بررسی کنید.");
      };
      audio.addEventListener("ended", () => { if (this.audio === audio) this.stop(); });
      audio.addEventListener("error", fail);
      if (range) {
        const [start, end] = range;
        audio.addEventListener("loadedmetadata", () => { audio.currentTime = start; }, { once: true });
        audio.addEventListener("timeupdate", () => { if (end && audio.currentTime >= end && this.audio === audio) this.stop(); });
      }
      audio.play().catch(fail);
    },
  };

  /** منبع صوتی یک آیه: فایل اختصاصی آیه، وگرنه فایل ماه (با زمان آیه اگر ثبت شده باشد) */
  function audioFor(verse, kind) {
    const month = MONTH_AUDIO[monthOf(verse.n).id] || {};
    if (kind === "recitation" && verse.audio) return { src: verse.audio, range: null, exact: true };
    const times = Content.times(kind)[verse.n];
    const src = month[kind] || "";
    return { src, range: times || null, exact: Boolean(times) };
  }

  function verseText(verse) {
    return [
      verse.ar
        ? h("p", { class: "arabic", lang: "ar" }, verse.ar)
        : h("div", { class: "placeholder" }, `جای متن عربی آیه ${faNum(verse.n)} (هنوز وارد نشده است)`),
      verse.fa
        ? h("p", { class: "translation" }, verse.fa)
        : h("div", { class: "placeholder" }, `جای ترجمه فارسی آیه ${faNum(verse.n)} (هنوز وارد نشده است)`),
    ];
  }

  const playButton = (verse, kind = "recitation") => {
    const info = audioFor(verse, kind);
    const base = kind === "recitation" ? "تلاوت" : "ترجمه صوتی";
    const label = `▶ پخش ${base}${info.exact ? (info.range && !CONFIRMED_TIMES[kind].includes(verse.n) ? " (زمان‌بندی آزمایشی)" : "") : " بخش"}`;
    return h("button", {
      type: "button", class: "btn btn-small " + (kind === "recitation" ? "btn-green" : "btn-outline"),
      "aria-pressed": "false", "data-label": label,
      title: info.exact ? "" : "فایل صوتی کل این بخش از ابتدا پخش می‌شود",
      onclick: (e) => Player.toggle(info.src, e.currentTarget, info.range),
    }, label);
  };

  /** نوار پخش کل یک بخش (ماه) */
  function monthAudioBar(month) {
    const audio = MONTH_AUDIO[month.id] || {};
    const mk = (kind, label) => {
      const text = `▶ ${label}`;
      return h("button", { type: "button", class: "btn btn-small " + (kind === "recitation" ? "btn-green" : "btn-outline"),
        "aria-pressed": "false", "data-label": text,
        onclick: (e) => Player.toggle(audio[kind], e.currentTarget) }, text);
    };
    return h("div", { class: "card month-audio" },
      h("strong", {}, `${month.ordinal}: ${month.title} (آیات ${faNum(month.from)} تا ${faNum(month.to)})`),
      h("div", { class: "btn-row" }, mk("recitation", "تلاوت کامل بخش"), mk("translation", "ترجمه صوتی کامل بخش")));
  }

  function verseCard(verse, { single = false } = {}) {
    const month = monthOf(verse.n);
    const go = (n) => { location.hash = `#/verses/${n}`; };
    return h("article", { class: "card verse-card" + (single ? " verse-detail" : ""), id: `verse-${verse.n}` },
      h("div", { class: "verse-head" },
        h("span", { class: "verse-number", "aria-hidden": "true" }, faNum(verse.n)),
        h(single ? "h2" : "h3", {}, `آیه ${faNum(verse.n)}`),
        h("span", { class: "badge" }, `${month.ordinal}: ${month.title}`)),
      verseText(verse),
      h("div", { class: "message-box" },
        h("strong", {}, "پیام و مفهوم آیه "),
        verse.msgIsDraft && h("span", { class: "badge badge-sample" }, "پیش‌نویس؛ نیازمند تأیید معلم"),
        h("p", {}, verse.msg)),
      h("div", { class: "btn-row verse-actions" },
        h("button", { type: "button", class: "btn btn-outline btn-small", disabled: verse.n === 1, onclick: () => go(verse.n - 1) }, "→ آیه قبلی"),
        playButton(verse),
        playButton(verse, "translation"),
        !single && h("a", { class: "btn btn-outline btn-small", href: `#/verses/${verse.n}` }, "مطالعه تکی"),
        h("button", { type: "button", class: "btn btn-outline btn-small", disabled: verse.n === TOTAL_VERSES, onclick: () => go(verse.n + 1) }, "آیه بعدی ←")));
  }

  function monthCard(month) {
    const active = month.id === Content.activeMonth();
    return h("a", { class: "card month-card reveal" + (active ? " is-active" : ""), href: `#/verses?month=${month.id}` },
      h("span", { class: "month-num", "aria-hidden": "true" }, faNum(month.id)),
      h("span", { class: "badge" + (active ? " badge-gold" : "") }, active ? `${month.ordinal} • ماه فعال` : month.ordinal),
      h("h3", {}, month.title),
      h("p", {}, `آیات ${faNum(month.from)} تا ${faNum(month.to)}`),
      h("span", { class: "text-link" }, "باز کردن آرشیو ←"));
  }

  /* ================= 6. صفحه‌ها ================= */
  function renderHome() {
    $("#homeMonths").replaceChildren(...MONTHS.map(monthCard));
    // آیه روز بر اساس تاریخ محلی؛ هر روز یک آیه به ترتیب
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const verse = Content.verse((day % TOTAL_VERSES) + 1);
    $("#dailyVerse").replaceChildren(h("article", { class: "card daily reveal" },
      h("span", { class: "badge badge-gold" }, `سوره لقمان، آیه ${faNum(verse.n)}`),
      verseText(verse),
      h("p", {}, h("strong", {}, "پیام آیه: "), verse.msg),
      verse.msgIsDraft && h("p", {}, h("span", { class: "badge badge-sample" }, "پیش‌نویس؛ نیازمند تأیید معلم")),
      h("div", { class: "btn-row" }, playButton(verse), playButton(verse, "translation"),
        h("a", { class: "btn btn-outline btn-small", href: `#/verses/${verse.n}` }, "مشاهده آیه"))));
  }

  function renderPath() {
    $("#journey").replaceChildren(...MONTHS.map((m) => h("li", {}, monthCard(m))));
  }

  const archive = { month: 0, query: "" };

  function renderArchiveList() {
    const q = normalize(archive.query);
    const numeric = /^\d+$/.test(q);
    const list = Content.verses().filter((v) => {
      if (archive.month && monthOf(v.n).id !== archive.month) return false;
      if (!q) return true;
      if (numeric) return v.n === Number(q);
      return normalize(`${v.ar} ${v.fa} ${v.msg}`).includes(q);
    });
    const filters = [{ id: 0, label: "همه ماه‌ها" }, ...MONTHS.map((m) => ({ id: m.id, label: `${m.ordinal}: ${m.title}` }))];
    const hadFocus = $("#monthFilters").contains(document.activeElement);
    $("#monthFilters").replaceChildren(...filters.map((f) => h("button", {
      type: "button", class: "chip", "aria-pressed": String(archive.month === f.id),
      onclick: () => {
        const target = f.id ? `#/verses?month=${f.id}` : "#/verses";
        archive.month = f.id;
        if (location.hash === target) renderArchiveList(); else location.hash = target;
      },
    }, f.label)));
    if (hadFocus) { const b = $('#monthFilters [aria-pressed="true"]'); if (b) b.focus(); }
    const shown = archive.month ? MONTHS.filter((m) => m.id === archive.month) : MONTHS;
    $("#monthAudio").replaceChildren(...shown.map(monthAudioBar));
    $("#resultCount").textContent = `${faNum(list.length)} آیه از ${faNum(TOTAL_VERSES)} آیه`;
    $("#verseCards").replaceChildren(...(list.length
      ? list.map((v) => verseCard(v))
      : [h("p", { class: "card empty" }, "آیه‌ای با این مشخصات پیدا نشد. عبارت یا فیلتر را تغییر دهید.")]));
  }

  let currentVerse = null;   // شماره آیه در نمای تکی؛ در غیر این صورت null

  function renderVerses(param, query) {
    const n = Number(param);
    const single = Number.isInteger(n) && n >= 1 && n <= TOTAL_VERSES;
    currentVerse = single ? n : null;
    $("#verseList").hidden = single;
    $("#verseDetail").hidden = !single;
    if (single) {
      $("#verseDetail").replaceChildren(
        h("p", { class: "verse-detail" }, h("a", { class: "btn btn-outline btn-small", href: `#/verses?month=${monthOf(n).id}` }, "→ بازگشت به فهرست آیات")),
        h("p", { class: "hint center" }, "برای رفتن به آیه بعد، سمت چپ صفحه را بزنید و برای آیه قبل، سمت راست را؛ یا از کلیدهای ← و → استفاده کنید."),
        verseCard(Content.verse(n), { single: true }));
      return;
    }
    const month = Number(query.get("month"));
    archive.month = MONTHS.some((m) => m.id === month) ? month : 0;
    renderArchiveList();
  }

  function renderWisdom(param) {
    const selected = TOPICS.find((t) => t.id === param);
    $("#topicGrid").replaceChildren(...TOPICS.map((t) => h("button", {
      type: "button", class: "card topic-card" + (selected ? "" : " reveal"), "aria-pressed": String(selected === t),
      onclick: () => { location.hash = `#/wisdom/${t.id}`; },
    }, h("div", { class: "topic-icon", "aria-hidden": "true" }), h("strong", {}, t.title), h("span", {}, t.short))));

    if (!selected) { $("#topicDetail").replaceChildren(); return; }
    const detail = h("article", { class: "card topic-detail" },
      h("h2", {}, selected.title),
      h("p", {}, selected.text),
      h("p", {}, h("span", { class: "badge badge-sample" }, "توضیح پیشنهادی؛ نیازمند تأیید معلم")),
      h("h3", {}, "آیات مرتبط"),
      h("div", { class: "related" }, selected.verses.map((n) => {
        const v = Content.verse(n);
        return h("div", { class: "related-item" },
          h("strong", {}, `آیه ${faNum(n)}`), verseText(v), h("p", {}, v.msg),
          h("a", { class: "btn btn-outline btn-small", href: `#/verses/${n}` }, "مشاهده در آرشیو"));
      })),
      h("p", {}, h("a", { class: "text-link", href: "#/wisdom" }, "بستن این موضوع")));
    $("#topicDetail").replaceChildren(detail);
    requestAnimationFrame(() => detail.scrollIntoView({ block: "start" }));
  }

  /* ================= اعتبارسنجی ================= */
  const clean = (s) => String(s || "").replace(/[\u0000-\u0008\u000B-\u001F]/g, "").replace(/\n{3,}/g, "\n\n").trim();

  function validateNickname(name) {
    if (name.length < 2 || name.length > 20) return "نام مستعار باید بین ۲ تا ۲۰ نویسه باشد.";
    if (!/^[\p{L}\p{M}\p{N} _\-‌]+$/u.test(name)) return "در نام مستعار فقط حرف، عدد، فاصله و خط تیره مجاز است.";
    if (/\d{7,}/.test(toLatinDigits(name))) return "شماره تماس یا کد ملی را به عنوان نام مستعار ننویسید.";
    return "";
  }

  function validatePrivacy(text) {
    const t = toLatinDigits(text);
    if (/(\d[\s\-]?){8,}/.test(t)) return "لطفاً شماره تماس یا کد شناسایی ننویسید.";
    if (/(https?:\/\/|www\.|\S+@\S+\.\S+)/i.test(t)) return "نوشتن پیوند یا ایمیل مجاز نیست.";
    return "";
  }

  /* ================= 7. مسابقه ================= */
  const Quiz = {
    state: null, timer: null, nextTimer: null,

    stop() { clearInterval(this.timer); clearTimeout(this.nextTimer); this.timer = this.nextTimer = null; this.state = null; },

    async renderStart() {
      this.stop();
      const root = $("#quizRoot");
      const questions = Content.questions();
      const input = h("input", { type: "text", maxlength: "20", autocomplete: "off", value: Store.get("nickname", "") });
      const error = h("p", { class: "form-error", role: "alert" });
      const form = h("form", {
        class: "card", novalidate: true,
        onsubmit: (e) => {
          e.preventDefault();
          const name = clean(input.value);
          const problem = validateNickname(name);
          if (problem) { error.textContent = problem; input.focus(); return; }
          Store.set("nickname", name);
          this.start(name, questions);
        },
      },
        h("h2", {}, "آماده‌ای؟"),
        questions.some((q) => q.sample) && h("p", {}, h("span", { class: "badge badge-sample" }, "سؤال‌های نمونه")),
        h("p", {}, `${faNum(questions.length)} سؤال چهارگزینه‌ای به ترتیب نمایش داده می‌شود. برای هر سؤال ${faNum(CONFIG.secondsPerQuestion)} ثانیه فرصت داری و هر پاسخ درست ${faNum(CONFIG.pointsPerQuestion)} امتیاز دارد.`),
        h("label", { class: "field" }, h("span", {}, "نام مستعار"), input),
        error,
        h("button", { type: "submit", class: "btn btn-green btn-block", disabled: !questions.length }, "شروع مسابقه"),
        !questions.length && h("p", { class: "hint" }, "هنوز سؤالی ثبت نشده است."));
      root.replaceChildren(form, await this.scoreTable());
    },

    async scoreTable() {
      let scores = [];
      try { scores = await DB.listScores(); } catch (e) { /* جدول خالی می‌ماند */ }
      if (!scores.length) return h("span");
      const top = [...scores].sort((a, b) => b.score - a.score || a.seconds - b.seconds).slice(0, 5);
      return h("div", { class: "card", style: "margin-top:1.2rem" },
        h("h3", {}, "بهترین امتیازها در این دستگاه"),
        h("div", { class: "table-wrap" }, h("table", {},
          h("thead", {}, h("tr", {}, ["رتبه", "نام مستعار", "امتیاز", "زمان"].map((t) => h("th", {}, t)))),
          h("tbody", {}, top.map((s, i) => h("tr", {},
            h("td", {}, faNum(i + 1)), h("td", {}, s.nickname), h("td", {}, faNum(s.score)), h("td", {}, formatTime(s.seconds))))))));
    },

    start(nickname, questions) {
      this.state = { nickname, questions, index: 0, correct: 0, startedAt: Date.now(), deadline: 0, locked: false };
      this.renderQuestion();
    },

    renderQuestion() {
      const s = this.state;
      const q = s.questions[s.index];
      s.locked = false;
      s.deadline = Date.now() + CONFIG.secondsPerQuestion * 1000;
      const timeLabel = h("span", { class: "timer", role: "timer" });
      const feedback = h("p", { class: "feedback", role: "status" });
      const options = q.options.map((text, i) => h("button", { type: "button", class: "option", onclick: () => this.answer(i) }, text));
      $("#quizRoot").replaceChildren(h("div", { class: "card" },
        h("div", { class: "quiz-status" },
          h("span", {}, `سؤال ${faNum(s.index + 1)} از ${faNum(s.questions.length)}`),
          h("span", {}, `امتیاز: ${faNum(s.correct * CONFIG.pointsPerQuestion)}`),
          timeLabel),
        h("div", { class: "progress", "aria-hidden": "true" }, h("i", { style: `width:${(s.index / s.questions.length) * 100}%` })),
        q.sample && h("span", { class: "badge badge-sample" }, "نمونه"),
        h("h2", {}, q.text),
        h("div", { class: "options" }, options),
        feedback,
        h("button", { type: "button", class: "btn btn-outline btn-small", onclick: () => this.renderStart() }, "انصراف و شروع مجدد")));
      s.ui = { options, feedback };
      const tick = () => {
        const left = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
        timeLabel.textContent = `⏱ ${faNum(left)} ثانیه`;
        timeLabel.classList.toggle("is-low", left <= 10);
        if (left === 0) this.answer(-1);
      };
      clearInterval(this.timer);
      this.timer = setInterval(tick, 250);
      tick();
    },

    answer(choice) {
      const s = this.state;
      if (!s || s.locked) return;
      s.locked = true;
      clearInterval(this.timer);
      const q = s.questions[s.index];
      const right = choice === q.answer;
      if (right) s.correct += 1;
      s.ui.options.forEach((btn, i) => {
        btn.disabled = true;
        if (i === q.answer) { btn.classList.add("is-correct"); btn.append(" ✓"); }
        else if (i === choice) { btn.classList.add("is-wrong"); btn.append(" ✗"); }
      });
      s.ui.feedback.textContent = right ? "آفرین! پاسخ درست بود." : choice < 0 ? "زمان تمام شد." : "پاسخ درست نبود.";
      const last = s.index === s.questions.length - 1;
      const next = h("button", { type: "button", class: "btn btn-green", onclick: () => {
        if (this.state !== s) return;
        if (last) this.finish(); else { s.index += 1; this.renderQuestion(); }
      } }, last ? "مشاهده امتیاز نهایی" : "سؤال بعدی");
      s.ui.feedback.after(h("div", { class: "btn-row", style: "margin-bottom:.8rem" }, next));
      next.focus();
    },

    async finish() {
      const s = this.state;
      const result = {
        id: newId(), nickname: s.nickname, correct: s.correct, total: s.questions.length,
        score: s.correct * CONFIG.pointsPerQuestion,
        seconds: Math.round((Date.now() - s.startedAt) / 1000), createdAt: new Date().toISOString(),
      };
      this.stop();
      try { await DB.addScore(result); } catch (e) { toast("ذخیره امتیاز انجام نشد."); }
      $("#quizRoot").replaceChildren(h("div", { class: "card center" },
        h("h2", {}, `خسته نباشی، ${result.nickname}!`),
        h("div", { class: "score-big" }, `${faNum(result.score)} از ${faNum(result.total * CONFIG.pointsPerQuestion)}`),
        h("p", {}, `${faNum(result.correct)} پاسخ درست از ${faNum(result.total)} سؤال • زمان: ${formatTime(result.seconds)}`),
        h("div", { class: "btn-row" },
          h("button", { type: "button", class: "btn btn-green", onclick: () => this.renderStart() }, "شروع مجدد مسابقه"),
          h("a", { class: "btn btn-outline", href: "#/verses" }, "مرور آیات"))),
        await this.scoreTable());
    },
  };

  /* ================= 8. دیوار حکمت‌ها ================= */
  async function renderWallList() {
    const box = $("#wallList");
    let messages;
    try { messages = await DB.listMessages(); }
    catch (e) { box.replaceChildren(h("p", { class: "card empty" }, "دریافت پیام‌ها ممکن نشد. اتصال اینترنت را بررسی کنید.")); return; }
    // پیام ردشده هرگز نمایش داده نمی‌شود
    const visible = messages.filter((m) => m.status === "approved" || (!CONFIG.requireApproval && m.status !== "rejected"));
    $("#clearTest").hidden = useSupabase || !messages.some((m) => m.isTest);
    box.replaceChildren(...(visible.length ? visible.map((m) => h("article", { class: "card wall-item" },
      h("div", { class: "wall-meta" }, h("strong", {}, m.nickname), h("span", {}, m.isSample ? "" : formatDate(m.createdAt))),
      h("div", { class: "btn-row" },
        h("a", { class: "badge", href: `#/verses/${Number(m.verse)}` }, `آیه ${faNum(m.verse)}`),
        m.isSample && h("span", { class: "badge badge-sample" }, "نمونه"),
        m.isTest && !m.isSample && h("span", { class: "badge badge-sample" }, "آزمایشی")),
      h("p", {}, m.message),
      m.change && h("p", {}, h("strong", {}, "تغییر من: "), m.change),
      m.isTest && !useSupabase && h("button", {
        type: "button", class: "btn btn-danger btn-small",
        onclick: async () => {
          if (!confirm("این پیام آزمایشی حذف شود؟")) return;
          await DB.deleteMessage(m.id); toast("پیام حذف شد."); renderWallList();
        },
      }, "حذف پیام")))
      : [h("p", { class: "card empty" }, "هنوز پیامی ثبت نشده است. اولین برداشت را بنویس!")]));
  }

  function setupWall() {
    const form = $("#wallForm");
    const error = $("#wallError");
    const textarea = form.elements.message;
    $("#wallVerse").replaceChildren(
      h("option", { value: "" }, "انتخاب کنید…"),
      ...Array.from({ length: TOTAL_VERSES }, (_, i) => h("option", { value: String(i + 1) }, `آیه ${faNum(i + 1)}`)));
    const count = () => { $("#msgCounter").textContent = `${faNum(textarea.value.length)} از ${faNum(400)} نویسه`; };
    textarea.addEventListener("input", count);
    count();

    let busy = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (busy) return;
      const data = {
        nickname: clean(form.elements.nickname.value),
        verse: Number(form.elements.verse.value),
        message: clean(textarea.value),
        change: clean(form.elements.change.value),
      };
      const problem =
        validateNickname(data.nickname) ||
        (!(data.verse >= 1 && data.verse <= TOTAL_VERSES) && "یک آیه را انتخاب کنید.") ||
        ((data.message.length < 10 || data.message.length > 400) && "برداشت باید بین ۱۰ تا ۴۰۰ نویسه باشد.") ||
        (data.change.length > 150 && "متن «تغییر» بیش از ۱۵۰ نویسه است.") ||
        validatePrivacy(`${data.message} ${data.change}`);
      error.textContent = problem || "";
      if (problem) return;
      busy = true;
      try {
        const result = await DB.addMessage({
          ...data, id: newId(), createdAt: new Date().toISOString(),
          status: CONFIG.requireApproval ? "pending" : "approved", isTest: !useSupabase,
        });
        form.reset(); count();
        toast(!result.persisted ? "مرورگر اجازه ذخیره نداد؛ پیام تا بستن صفحه می‌ماند."
          : (result.pending || CONFIG.requireApproval) ? "پیام ثبت شد و پس از تأیید نمایش داده می‌شود."
          : "پیام شما ثبت شد.");
        await renderWallList();
      } catch (err) {
        error.textContent = "ثبت پیام انجام نشد. دوباره تلاش کنید.";
      } finally { busy = false; }
    });

    $("#clearTest").addEventListener("click", async () => {
      if (!confirm("همه پیام‌های آزمایشی و نمونه حذف شوند؟")) return;
      await DB.deleteTestMessages();
      toast("پیام‌های آزمایشی حذف شدند.");
      renderWallList();
    });
  }

  /* ================= 9. پنل مدیریت (ساختار اولیه، بدون امنیت) ================= */
  const field = (label, control) => h("label", { class: "field" }, h("span", {}, label), control);
  const verseOptions = () => Array.from({ length: TOTAL_VERSES }, (_, i) => h("option", { value: String(i + 1) }, `آیه ${faNum(i + 1)}`));
  const saved = (ok) => toast(ok ? "در همین مرورگر ذخیره شد." : "ذخیره دائمی ممکن نشد.");

  function adminVerses(root) {
    const select = h("select", { onchange: () => load() }, verseOptions());
    const ar = h("textarea", { rows: "3", lang: "ar" });
    const fa = h("textarea", { rows: "4" });
    const msg = h("textarea", { rows: "3" });
    const load = () => { const v = Content.verse(Number(select.value)); ar.value = v.ar; fa.value = v.fa; msg.value = v.msg; };

    const bulkType = h("select", {}, h("option", { value: "fa" }, "ترجمه فارسی"), h("option", { value: "ar" }, "متن عربی"));
    const bulk = h("textarea", { rows: "8", placeholder: "1|متن آیه اول\n2|متن آیه دوم" });
    const importBulk = () => {
      const entries = new Map();
      const bad = [];
      bulk.value.split(/\r?\n/).forEach((line, i) => {
        if (!line.trim()) return;
        const match = line.match(/^\s*([0-9۰-۹٠-٩]+)\s*\|(.*)$/);
        const n = match ? Number(toLatinDigits(match[1])) : 0;
        if (!match || n < 1 || n > TOTAL_VERSES || !match[2].trim() || entries.has(n)) bad.push(i + 1);
        else entries.set(n, match[2].trim());   // فقط فاصله ابتدا و انتها حذف می‌شود
      });
      if (bad.length || !entries.size) { toast(bad.length ? `خطا در سطر: ${bad.map(faNum).join("، ")}. چیزی ذخیره نشد.` : "متنی وارد نشده است."); return; }
      const draft = Content.draft();
      draft.verses = draft.verses || {};
      entries.forEach((text, n) => { draft.verses[n] = { ...draft.verses[n], [bulkType.value]: text }; });
      saved(Content.saveDraft(draft));
      bulk.value = ""; load();
      toast(`${faNum(entries.size)} آیه وارد شد.`);
    };

    const all = Content.verses();
    root.append(
      h("div", { class: "card" }, h("h2", {}, "ویرایش آیه و ترجمه"),
        h("p", {}, `متن عربی: ${faNum(all.filter((v) => v.ar).length)} از ${faNum(34)} • ترجمه: ${faNum(all.filter((v) => v.fa).length)} از ${faNum(34)}`),
        field("شماره آیه", select), field("متن عربی", ar), field("ترجمه فارسی", fa), field("پیام و مفهوم", msg),
        h("button", { type: "button", class: "btn btn-green", onclick: () =>
          saved(Content.saveVerse(Number(select.value), { ar: ar.value.trim(), fa: fa.value.trim(), msg: msg.value.trim() })) }, "ذخیره آیه")),
      h("div", { class: "card", style: "margin-top:1.2rem" }, h("h2", {}, "ورود گروهی"),
        h("p", {}, "هر آیه در یک سطر، به شکل ", h("code", {}, "شماره|متن"), "."),
        field("نوع متن", bulkType), field("متن‌ها", bulk),
        h("button", { type: "button", class: "btn btn-green", onclick: importBulk }, "وارد کردن")));
    load();
  }

  function adminAudio(root) {
    const select = h("select", { onchange: () => load() }, verseOptions());
    const url = h("input", { type: "text", class: "ltr", placeholder: "audio/031001.mp3" });
    const load = () => { url.value = Content.verse(Number(select.value)).audio; };
    root.append(h("div", { class: "card" }, h("h2", {}, "مدیریت فایل‌های صوتی"),
      h("p", {}, "فایل‌ها را در پوشه ", h("code", {}, "audio"), " پروژه بگذارید یا نشانی https وارد کنید. بارگذاری فایل در نسخه سرور (Supabase Storage) اضافه می‌شود."),
      field("شماره آیه", select), field("مسیر یا نشانی فایل", url),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn-green", onclick: () => saved(Content.saveVerse(Number(select.value), { audio: url.value.trim() })) }, "ذخیره"),
        h("button", { type: "button", class: "btn btn-outline", onclick: (e) => Player.toggle(url.value.trim(), e.currentTarget) }, "▶ پخش"),
        h("button", { type: "button", class: "btn btn-outline", onclick: () => {
          const draft = Content.draft();
          draft.verses = draft.verses || {};
          for (let n = 1; n <= TOTAL_VERSES; n++) draft.verses[n] = { ...draft.verses[n], audio: `audio/031${String(n).padStart(3, "0")}.mp3` };
          if (confirm("برای همه آیات مسیر audio/031001.mp3 تا audio/031034.mp3 ثبت شود؟")) { saved(Content.saveDraft(draft)); load(); }
        } }, "ثبت مسیر «۰۳۱۰۰۱.mp3» برای همه (فقط اگر فایل جدا برای هر آیه دارید)"))));
    load();
  }

  function adminTiming(root) {
    const monthSel = h("select", { onchange: () => build() }, MONTHS.map((m) => h("option", { value: String(m.id) }, `${m.ordinal}: ${m.title}`)));
    const kindSel = h("select", { onchange: () => build() },
      h("option", { value: "recitation" }, "تلاوت"), h("option", { value: "translation" }, "ترجمه صوتی"));
    const holder = h("div");

    function build() {
      Player.stop();
      const month = MONTHS.find((m) => m.id === Number(monthSel.value));
      const kind = kindSel.value;
      const src = (MONTH_AUDIO[month.id] || {})[kind];
      const saved_ = Content.times(kind);
      const player = h("audio", { controls: true, src, preload: "metadata", style: "width:100%" });
      const verses = Array.from({ length: month.to - month.from + 1 }, (_, i) => month.from + i);
      const inputs = {};
      verses.forEach((n) => { inputs[n] = h("input", { type: "number", step: "0.1", min: "0", class: "ltr", value: saved_[n] ? String(saved_[n][0]) : "" }); });

      const estimate = () => {
        const dur = player.duration;
        if (!dur || !isFinite(dur)) { toast("ابتدا صبر کنید تا فایل صوتی بارگذاری شود."); return; }
        const text = (n) => normalize((kind === "recitation" ? ARABIC : TRANSLATION)[n] || "").replace(/ /g, "").length || 1;
        const lead = kind === "recitation" ? 25 : 0;   // بسم‌الله ابتدای فایل
        const total = verses.reduce((a, n) => a + text(n), lead);
        let acc = lead;
        verses.forEach((n) => { inputs[n].value = ((acc / total) * dur).toFixed(1); acc += text(n); });
        toast("حدس اولیه (تقریبی) پر شد. گوش دهید و اصلاح کنید.");
      };

      const rows = verses.map((n, i) => h("div", { class: "admin-row" },
        h("strong", {}, `آیه ${faNum(n)} `),
        field("شروع (ثانیه)", inputs[n]),
        h("div", { class: "btn-row" },
          h("button", { type: "button", class: "btn btn-outline btn-small", onclick: () => { inputs[n].value = player.currentTime.toFixed(1); } }, "⏱ ثبت زمان فعلی پخش‌کننده"),
          h("button", { type: "button", class: "btn btn-outline btn-small", onclick: () => {
            const start = Number(inputs[n].value);
            const next = verses[i + 1] !== undefined ? Number(inputs[verses[i + 1]].value) : 0;
            player.currentTime = start; player.play();
            if (next > start) {
              const stopAt = () => { if (player.currentTime >= next) { player.pause(); player.removeEventListener("timeupdate", stopAt); } };
              player.addEventListener("timeupdate", stopAt);
            }
          } }, "▶ شنیدن همین آیه"))));

      holder.replaceChildren(
        h("p", {}, "فایل را پخش کنید و هنگام شروع هر آیه دکمه «ثبت زمان فعلی» را بزنید؛ یا ابتدا «حدس اولیه» را بزنید و فقط اصلاح کنید. آیه آخر تا پایان فایل پخش می‌شود."),
        player,
        h("div", { class: "btn-row", style: "margin-block:1rem" },
          h("button", { type: "button", class: "btn btn-outline", onclick: estimate }, "حدس اولیه از روی طول متن"),
          h("button", { type: "button", class: "btn btn-green", onclick: () => {
            const values = verses.map((n) => inputs[n].value.trim());
            if (values.some((v) => v === "" || isNaN(Number(v)))) { toast("زمان همه آیه‌ها را وارد کنید."); return; }
            const nums = values.map(Number);
            if (nums.some((v, i) => i && v <= nums[i - 1])) { toast("زمان‌ها باید به ترتیب افزایش یابند."); return; }
            const draft = Content.draft();
            draft.timings = draft.timings || {};
            draft.timings[kind] = { ...(draft.timings[kind] || {}) };
            verses.forEach((n, i) => { draft.timings[kind][n] = [nums[i], nums[i + 1] || 0]; });
            saved(Content.saveDraft(draft));
          } }, "ذخیره زمان‌ها")),
        h("div", { class: "admin-list" }, rows));
    }
    root.append(h("div", { class: "card" }, h("h2", {}, "زمان‌بندی آیه‌ها در فایل‌های صوتی"),
      h("div", { class: "form-grid" }, field("بخش", monthSel), field("نوع فایل", kindSel)), holder));
    build();
  }

  function adminQuestions(root, refresh) {
    const questions = Content.questions();
    let editing = -1;
    const title = h("h2", {}, "افزودن سؤال");
    const text = h("textarea", { rows: "2" });
    const options = [0, 1, 2, 3].map(() => h("input", { type: "text" }));
    const answer = h("select", {}, [0, 1, 2, 3].map((i) => h("option", { value: String(i) }, `گزینه ${faNum(i + 1)}`)));
    const persist = (list) => { const d = Content.draft(); d.questions = list; saved(Content.saveDraft(d)); refresh(); };
    const form = h("form", { class: "card", novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      const q = { text: text.value.trim(), options: options.map((o) => o.value.trim()), answer: Number(answer.value) };
      if (!q.text || q.options.some((o) => !o)) { toast("متن سؤال و هر چهار گزینه را کامل کنید."); return; }
      if (new Set(q.options).size < 4) { toast("گزینه‌ها نباید تکراری باشند."); return; }
      const list = [...questions];
      if (editing >= 0) list[editing] = q; else list.push(q);
      persist(list);
    } }, title, field("متن سؤال", text),
      h("div", { class: "form-grid" }, options.map((o, i) => field(`گزینه ${faNum(i + 1)}`, o))),
      field("پاسخ درست", answer),
      h("div", { class: "btn-row" }, h("button", { type: "submit", class: "btn btn-green" }, "ذخیره سؤال"),
        h("button", { type: "button", class: "btn btn-outline", onclick: refresh }, "پاک کردن فرم")));

    const rows = questions.map((q, i) => h("div", { class: "admin-row card" },
      h("strong", {}, `${faNum(i + 1)}. ${q.text} `), q.sample && h("span", { class: "badge badge-sample" }, "نمونه"),
      h("p", {}, `پاسخ درست: ${q.options[q.answer]}`),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn-outline btn-small", onclick: () => {
          editing = i; title.textContent = `ویرایش سؤال ${faNum(i + 1)}`;
          text.value = q.text; q.options.forEach((o, j) => { options[j].value = o; }); answer.value = String(q.answer);
          form.scrollIntoView(); text.focus();
        } }, "ویرایش"),
        h("button", { type: "button", class: "btn btn-danger btn-small", onclick: () => {
          if (confirm("این سؤال حذف شود؟")) persist(questions.filter((_, j) => j !== i));
        } }, "حذف"))));
    root.append(form, h("div", { class: "admin-list" }, rows));
  }

  async function adminMessages(root, refresh) {
    const messages = await DB.listMessages();
    const act = async (fn) => { try { await fn(); refresh(); } catch (e) { toast(e.message); } };
    root.append(h("div", { class: "card" }, h("h2", {}, "بررسی و تأیید نظرات"),
      h("p", {}, "برای اینکه پیام‌ها پیش از تأیید نمایش داده نشوند، مقدار ", h("code", {}, "requireApproval"), " را در script.js برابر true قرار دهید."),
      h("div", { class: "admin-list" }, messages.length ? messages.map((m) => h("div", { class: "admin-row" },
        h("strong", {}, `${m.nickname} — آیه ${faNum(m.verse)} `),
        h("span", { class: "badge" }, m.status === "approved" ? "تأییدشده" : m.status === "rejected" ? "ردشده" : "در انتظار"),
        m.isSample && h("span", { class: "badge badge-sample" }, "نمونه"),
        h("p", {}, m.message), m.change && h("p", {}, `تغییر: ${m.change}`),
        h("div", { class: "btn-row" },
          h("button", { type: "button", class: "btn btn-green btn-small", disabled: m.status === "approved", onclick: () => act(() => DB.updateMessage(m.id, { status: "approved" })) }, "تأیید"),
          h("button", { type: "button", class: "btn btn-outline btn-small", disabled: m.status === "rejected", onclick: () => act(() => DB.updateMessage(m.id, { status: "rejected" })) }, "رد"),
          h("button", { type: "button", class: "btn btn-danger btn-small", onclick: () => { if (confirm("پیام حذف شود؟")) act(() => DB.deleteMessage(m.id)); } }, "حذف"))))
        : h("p", {}, "پیامی وجود ندارد."))));
  }

  async function adminScores(root, refresh) {
    const scores = await DB.listScores();
    root.append(h("div", { class: "card" }, h("h2", {}, "امتیازها (فقط همین دستگاه)"),
      scores.length ? h("div", { class: "table-wrap" }, h("table", {},
        h("thead", {}, h("tr", {}, ["نام مستعار", "امتیاز", "درست", "زمان", "تاریخ"].map((t) => h("th", {}, t)))),
        h("tbody", {}, scores.map((s) => h("tr", {}, h("td", {}, s.nickname), h("td", {}, faNum(s.score)),
          h("td", {}, `${faNum(s.correct)}/${faNum(s.total)}`), h("td", {}, formatTime(s.seconds)), h("td", {}, formatDate(s.createdAt)))))))
        : h("p", {}, "هنوز امتیازی ثبت نشده است."),
      scores.length ? h("button", { type: "button", class: "btn btn-danger", style: "margin-top:1rem", onclick: async () => {
        if (confirm("همه امتیازها پاک شوند؟")) { await DB.clearScores(); refresh(); }
      } }, "پاک کردن امتیازها") : null));
  }

  function adminMonth(root) {
    const select = h("select", { value: String(Content.activeMonth()) },
      MONTHS.map((m) => h("option", { value: String(m.id) }, `${m.ordinal}: ${m.title}`)));
    root.append(h("div", { class: "card" }, h("h2", {}, "ماه فعال جشنواره"), field("ماه فعال", select),
      h("button", { type: "button", class: "btn btn-green", onclick: () => {
        const d = Content.draft(); d.activeMonth = Number(select.value); saved(Content.saveDraft(d));
      } }, "ذخیره")));
  }

  function adminExport(root, refresh) {
    const output = h("textarea", { rows: "10", class: "ltr", readonly: true });
    const buildContent = () => {
      const verses = {};
      for (let n = 1; n <= TOTAL_VERSES; n++) {
        const item = { ...(PUBLISHED_CONTENT.verses || {})[n], ...(Content.draft().verses || {})[n] };
        if (Object.keys(item).length) verses[n] = item;
      }
      const questions = Content.draft().questions || PUBLISHED_CONTENT.questions;
      const timings = {};
      ["recitation", "translation"].forEach((k) => { timings[k] = Content.times(k); });
      return { verses, questions, activeMonth: Content.activeMonth(), timings };
    };
    root.append(h("div", { class: "card" }, h("h2", {}, "خروجی و انتشار"),
      h("ol", {}, h("li", {}, "دکمه «ساخت خروجی» و سپس «کپی» را بزنید."),
        h("li", {}, "در script.js سطری را که با ", h("code", {}, "const PUBLISHED_CONTENT"), " شروع می‌شود با متن کپی‌شده جایگزین کنید."),
        h("li", {}, "فایل را در GitHub بارگذاری کنید.")),
      field("خروجی", output),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn-green", onclick: () => {
          output.value = `const PUBLISHED_CONTENT = ${JSON.stringify(buildContent())};`;
        } }, "ساخت خروجی"),
        h("button", { type: "button", class: "btn btn-outline", onclick: async () => {
          if (!output.value) { toast("ابتدا خروجی را بسازید."); return; }
          try { await navigator.clipboard.writeText(output.value); toast("کپی شد."); }
          catch (e) { output.select(); toast("متن انتخاب شد؛ با Ctrl+C کپی کنید."); }
        } }, "کپی"),
        h("button", { type: "button", class: "btn btn-danger", onclick: () => {
          if (confirm("همه تغییرات محتوایی این مرورگر پاک شوند؟")) { Content.saveDraft({ verses: {} }); refresh(); toast("پیش‌نویس پاک شد."); }
        } }, "حذف پیش‌نویس محلی"))));
  }

  function setupAdmin() {
    const tabs = [
      { id: "verses", label: "آیات و ترجمه", render: adminVerses },
      { id: "audio", label: "فایل‌های صوتی", render: adminAudio },
      { id: "timing", label: "زمان‌بندی صوت", render: adminTiming },
      { id: "questions", label: "سؤالات", render: adminQuestions },
      { id: "messages", label: "نظرات", render: adminMessages },
      { id: "scores", label: "امتیازها", render: adminScores },
      { id: "month", label: "ماه فعال", render: adminMonth },
      { id: "export", label: "خروجی و انتشار", render: adminExport },
    ];
    let current = "verses";
    let renderId = 0;
    const show = async () => {
      const mine = ++renderId;
      Player.stop();
      $("#adminTabs").replaceChildren(...tabs.map((t) => h("button", {
        type: "button", class: "chip", role: "tab", "aria-selected": String(t.id === current),
        onclick: () => { current = t.id; show(); },
      }, t.label)));
      const box = h("div");
      try { await tabs.find((t) => t.id === current).render(box, show); }
      catch (e) { box.append(h("p", { class: "notice" }, "بارگذاری این بخش ممکن نشد.")); }
      if (mine === renderId) $("#adminPanel").replaceChildren(box);
    };
    show();
  }

  /* ================= 10. مسیریابی و شروع ================= */
  const ROUTES = {
    home:   { title: "خانه", render: renderHome },
    path:   { title: "مسیر سه‌ماهه", render: renderPath },
    verses: { title: "آرشیو آیات", render: renderVerses },
    wisdom: { title: "حکمت‌های لقمان", render: renderWisdom },
    quiz:   { title: "مسابقه قرآنی", render: () => Quiz.renderStart() },
    wall:   { title: "دیوار حکمت‌ها", render: renderWallList },
  };

  function closeMenu() {
    $("#mainNav").classList.remove("is-open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
  }

  let firstRoute = true;
  function route() {
    const [pathPart, queryPart] = location.hash.replace(/^#\/?/, "").split("?");
    const [rawName, param] = pathPart.split("/");
    const name = Object.prototype.hasOwnProperty.call(ROUTES, rawName) ? rawName : "home";
    Player.stop();
    Quiz.stop();
    closeMenu();
    $$(".view").forEach((v) => { v.hidden = v.dataset.view !== name; });
    $$("[data-route]").forEach((a) => {
      if (a.dataset.route === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = name === "home" ? "سفر با سوره لقمان" : `${ROUTES[name].title} | سفر با سوره لقمان`;
    window.scrollTo({ top: 0, behavior: "instant" });
    ROUTES[name].render(param, new URLSearchParams(queryPart || ""));
    if (!firstRoute) $("#main").focus({ preventScroll: true });
    firstRoute = false;
  }

  function setupSite() {
    const toggle = $("#menuToggle");
    toggle.addEventListener("click", () => {
      const open = $("#mainNav").classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    // کلیک روی پیوندِ صفحه فعلی رویداد hashchange ندارد؛ منو را همین‌جا ببندیم
    $("#mainNav").addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
    // در نمای تکی آیه: کلیک یا کلید چپ = آیه بعد، راست = آیه قبل (جهت راست‌به‌چپ)
    const stepVerse = (dir) => {
      const next = currentVerse + dir;
      if (currentVerse && next >= 1 && next <= TOTAL_VERSES) location.hash = `#/verses/${next}`;
    };
    document.addEventListener("click", (e) => {
      if (!currentVerse || e.defaultPrevented) return;
      if (e.target.closest("a, button, input, select, textarea, label, audio, summary, .site-header, .site-footer")) return;
      if (String(window.getSelection())) return;   // هنگام انتخاب متن جابه‌جا نشود
      stepVerse(e.clientX < window.innerWidth / 2 ? 1 : -1);
    });
    document.addEventListener("keydown", (e) => {
      if (!currentVerse || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
      if (e.key === "ArrowLeft") stepVerse(1);
      if (e.key === "ArrowRight") stepVerse(-1);
    });
    $("[data-skip]").addEventListener("click", (e) => { e.preventDefault(); $("#main").focus(); });

    $("#searchInput").addEventListener("input", (e) => { archive.query = e.target.value; renderArchiveList(); });
    $("#showAll").addEventListener("click", () => {
      archive.query = ""; archive.month = 0; $("#searchInput").value = "";
      if (location.hash !== "#/verses") location.hash = "#/verses"; else renderArchiveList();
      toast("همه آیات به ترتیب نمایش داده شدند.");
    });
    setupWall();
    window.addEventListener("hashchange", route);
    route();
  }

  if (document.body.dataset.page === "admin") setupAdmin();
  else setupSite();
})();
