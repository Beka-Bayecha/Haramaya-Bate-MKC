/**
 * Scripture verses shown in the welcome pop-up.
 *
 * Exactly 20 verses; one is picked at random on every app open.
 *
 * IMPORTANT: the English text is from public-domain renderings. The Afaan
 * Oromo (`ao`) and Amharic (`am`) texts are working drafts written for this
 * site — have them verified against the official Oromo and Amharic Bible
 * translations, then edit this file directly; the pop-up needs no other change.
 */
export type VerseLang = "en" | "ao" | "am";

export interface PopupVerse {
  ref: Record<VerseLang, string>;
  text: Record<VerseLang, string>;
}

export const POPUP_VERSES: PopupVerse[] = [
  {
    ref: { en: "John 3:16", ao: "Yohannes 3:16", am: "ዮሃንስ 3:16" },
    text: {
      en: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
      ao: "Waaqayyo addunyaa kana akka jaalatu taasise; Iddooniinis isaa tokko dhaamsise. Namiin isaa amanu balleeffamuu hin oolfu; jireenyi walcaa'aa qabaata.",
      am: "እንደዚህ እግዚአብሔር ዓለምን እንዲወድ አደረ፤ ያንዳንዱን ልጁንም እንዲሰጥ አደረ፤ በእርሱ የሚያምን ሁሉ እንዳይጠፋ ነገር ግን የዘላለም ሕይወት እንዲኖረው ነው።",
    },
  },
  {
    ref: { en: "Psalm 23:1", ao: "Faarfannaa 23:1", am: "መዝሙር 23:1" },
    text: {
      en: "The Lord is my shepherd; I shall not want.",
      ao: "Gooftaan obboleessa kooti; wanti hin dhabbamu.",
      am: "እግዚአብሔር እረኛዬ ነው፤ አልጐድልም።",
    },
  },
  {
    ref: { en: "Proverbs 3:5-6", ao: "Faarsaa 3:5-6", am: "ምሳሌ 3:5-6" },
    text: {
      en: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
      ao: "Gooftaa qalbi kee guutuun amadadhu; hubannoo keetiin hin reggin. Karaa kee hunda isa beeksisi; innis karaa kee sirreeffa.",
      am: "በልብህ ሙሉ እግዚአብሔርን ታመናለህ፤ በራስህም ጥበብ አትጥላለህ። በሁሉም መንገድህ እርሱን እወቀው፤ እርሱም መንገድህን ያቀናል።",
    },
  },
  {
    ref: { en: "Isaiah 41:10", ao: "Yesa'iyaas 41:10", am: "ኢሳይያስ 41:10" },
    text: {
      en: "Do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.",
      ao: "Yaa hin sodaatin, ani wajjin kee jira; yaa hin gaddadin, ani Waaqayyo keeti. Kooarsa si cimseera; mirga kiyya qajeelaa si reggeessa.",
      am: "አትፍራ፤ አትደነግግም፤ እኔ አምላክህ ነኝ፤ አበረታሁሃለሁ፤ እጅም በጽድቄ እይዘሃለሁ።",
    },
  },
  {
    ref: { en: "Philippians 4:13", ao: "Fiilipposii 4:13", am: "ፊልጵ 4:13" },
    text: {
      en: "I can do all things through Christ who strengthens me.",
      ao: "Karaa hunda Xiqussa koo cimsuun raawwadha.",
      am: "በእርሱ የሚያበረታኝ ሁሉ እችላለሁ።",
    },
  },
  {
    ref: { en: "Romans 8:28", ao: "Roma 8:28", am: "ሮሜ 8:28" },
    text: {
      en: "And we know that in all things God works for the good of those who love him.",
      ao: "Waaqayyo jaalallee isaa kan qabaniif waan hunda baduudhaan akka hojjachu beenna.",
      am: "እግዚአብሔርን የሚወዱትለት ሰዎች ሁሉ ለመልካም እንዲሆን ሁሉን አብሮ እንደሚያሠራላቸው እናውቃለን።",
    },
  },
  {
    ref: { en: "Joshua 1:9", ao: "Yosuwa 1:9", am: "ኢያሱ 1:9" },
    text: {
      en: "Be strong and courageous. Do not be afraid; the Lord your God will be with you wherever you go.",
      ao: "Cimadhaa, jaaladhaa. Yaa hin sodaatin; Gooftaan Waaqayyo kee bakka deemtu hunda wajjin kee jira.",
      am: "ብርቱ ሁን፤ ተገብርም፤ አትፍራ፤ አትደነግግም፤ አምላክህ እግዚአብሔር የምትሄድበትን ሁሉ ከአንተ ጋር ነው።",
    },
  },
  {
    ref: { en: "Matthew 11:28", ao: "Matteos 11:28", am: "ማቴዎስ 11:28" },
    text: {
      en: "Come to me, all you who are weary and burdened, and I will give you rest.",
      ao: "Nutti dhaa, daneeffamtootaa fi ulfaatinaan kan caban hunda; ani Boqonnaa isiniif kenna.",
      am: "ሥርዝ የኾኑና ጭንቀት የተራቡ ሁሉ ወደ እኔ ዑሩ፤ እኔም እረሳችኋለሁ።",
    },
  },
  {
    ref: { en: "Psalm 46:1", ao: "Faarfannaa 46:1", am: "መዝሙር 46:1" },
    text: {
      en: "God is our refuge and strength, an ever-present help in trouble.",
      ao: "Waaqayyo gargaarsaafi humna keenya ta'a; yeroo rakkichaa gidduu keenya jira.",
      am: "እግዚአብሔር ለእኛ መሸሻና ኀይል ነው፤ በጥንቃቄም ተገኝቷል።",
    },
  },
  {
    ref: { en: "Jeremiah 29:11", ao: "Yeremiyaa 29:11", am: "ኤርምያስ 29:11" },
    text: {
      en: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
      ao: "Isiniif qabu yaada nii beeka, jedhe Gooftaan; yaada tasgabbii fi Carraa gaggaarii isiniif qabaadha.",
      am: "እኔ ስለ እናንተ ያሰብሁት እቅድ የሰላምና የመልካም የተስፋ ማለቂያ እቅድ ነው፤ ይላል እግዚአብሔር።",
    },
  },
  {
    ref: { en: "Philippians 4:6-7", ao: "Fiilipposii 4:6-7", am: "ፊልጵ 4:6-7" },
    text: {
      en: "Do not be anxious about anything, but in every situation, by prayer and petition, present your requests to God. And the peace of God will guard your hearts.",
      ao: "Waan tokkollee hin yaaddadhaa; garuu yeroo hunda kadhaa fi galata galchudhaan Waaqayyotti gaaffii keessan tuqadhaa. Nagaa Waaqayyo onnee keessan eega.",
      am: "በአንድም ነገር አትጨነቁ፤ እንጂ በሁሉም ነገር በምልኾና በልመና ስለሚያስፈልጋችሁ ለእግዚአብሔር ያሳውቁ፤ የእግዚአብሔርም ሰላም ከሰማይ የሚበልጥ ልባችንን በክርስቶስ ኢየሱስ ያደርገዋል።",
    },
  },
  {
    ref: { en: "Psalm 119:105", ao: "Faarfannaa 119:105", am: "መዝሙር 119:105" },
    text: {
      en: "Your word is a lamp for my feet, a light on my path.",
      ao: "Jecha keen haadha ilaalladhaaf; ifa karaa kooti.",
      am: "ቃልህ ለእግራዬ መብራት፥ ለመንገዴም ብርሃን ነው።",
    },
  },
  {
    ref: { en: "Isaiah 40:31", ao: "Yesa'iyaas 40:31", am: "ኢሳይያስ 40:31" },
    text: {
      en: "Those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary.",
      ao: "Gooftaa eegdachiise cimni isaanii haaraa ta'a; akka gaaddisa laalchoo ol baafata; daawwatuus hin dadhabin.",
      am: "እግዚአብሔርን የሚጠብቁ አዲስ ኃይል ይቀበላሉ፤ እንደ ንስር አንሸራተተው ያመልኳሉ፤ ያልታገሱም አይደክሙም።",
    },
  },
  {
    ref: { en: "2 Corinthians 5:17", ao: "Korintosii 2 5:17", am: "2ኛ ወደ ቆሮ 5:17" },
    text: {
      en: "If anyone is in Christ, the new creation has come: the old has gone, the new is here!",
      ao: "Nama Xiqussa keessa jiratu uumama haaraa ta'a; durii darate; haaraan dhufe!",
      am: "በክርስቶስ ያለ ሰው አዲስ ፍጡር ነው፤ ያለው አሮጌው አልፎታል፤ እነሆም አዲስ ሆኗል።",
    },
  },
  {
    ref: { en: "Galatians 2:20", ao: "Galatoo 2:20", am: "ወደ ገላ 2:20" },
    text: {
      en: "I have been crucified with Christ and I no longer live, but Christ lives in me.",
      ao: "Xiqussa waliin balleeffameera; ani har'aa hin jiraadhu, Xiqussa immoo keessa koo jiraata.",
      am: "ከክርስቶስ ጋር ተሰቅላለሁ፤ የሕይወት እኔ ክርስቶስ ነው።",
    },
  },
  {
    ref: { en: "Psalm 27:1", ao: "Faarfannaa 27:1", am: "መዝሙር 27:1" },
    text: {
      en: "The Lord is my light and my salvation; whom shall I fear?",
      ao: "Gooftaan ifa koo fi nagaa kooti; eenyumatti nii sodaadha?",
      am: "እግዚአብሔር ብርሃኔና መድኃኔ ነው፤ ማን አስፈራኝ?",
    },
  },
  {
    ref: { en: "Hebrews 11:1", ao: "Ibree 11:1", am: "ወደ ዕብራው 11:1" },
    text: {
      en: "Now faith is confidence in what we hope for and assurance about what we do not see.",
      ao: "Amantiin yaada kannaannee kakkadha; argamuu hin dandeenyetti amantii ta'a.",
      am: "እምነት የሚጠበቁት መስራች፥ ያልታዩትም መረጃ ነው።",
    },
  },
  {
    ref: { en: "Romans 12:2", ao: "Roma 12:2", am: "ሮሜ 12:2" },
    text: {
      en: "Do not conform to the pattern of this world, but be transformed by the renewing of your mind.",
      ao: "Fakkeenyi addunyaa kanaa hinittiin ta'inaa; garuu yaadni keessan haaraa ta'uun jijjiiramadhaa.",
      am: "የዓለምን መልክ አትቀበሉ፤ ነገር ግን በልባችሁ ተለውጣችሁ በመሆናችሁ አዲስ ትሆናላችሁ።",
    },
  },
  {
    ref: { en: "Matthew 6:33", ao: "Matteos 6:33", am: "ማቴዎስ 6:33" },
    text: {
      en: "Seek first the kingdom of God and his righteousness, and all these things will be given to you as well.",
      ao: "Mootummaa Waaqayyoo fi qajeelina isaa duraadhaan barbaadadhaa; waan kanaas hunda siif kennama.",
      am: "የእግዚአብሔርን መንግሥትና ጽድቁን አስቀድማችሁ ፈልጉ፤ ይህም ሁሉ ይመራችኋል።",
    },
  },
  {
    ref: { en: "Lamentations 3:22-23", ao: "Faarfannaa Gaddaa 3:22-23", am: "ትንቢተ ኤርምያስ 3:22-23" },
    text: {
      en: "Because of the Lord's great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.",
      ao: "Jaalala Gooftaa guutuun hin balleeffamne; rakkoo isaa hin dhabamu. Ganama hunda haaraa ta'a; amantii kee guududha.",
      am: "የእግዚአብሔር ቸርነት አልተጨረሰም፤ ምሕረቱም አልካለ። በምሽት እንጂ ከማለዳ አዲስ ነው፤ ታምነናል።",
    },
  },
];
