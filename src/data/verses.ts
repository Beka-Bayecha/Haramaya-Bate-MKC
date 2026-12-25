/**
 * Scripture verses shown in the welcome (Daily Verse) pop-up.
 *
 * Exactly 20 verses stored locally so the pop-up works fully offline; one is
 * picked at random on every app open. Each entry carries its reference in
 * Afaan Oromoo (localized headings from the MacQul pages) and in Amharic,
 * plus the exact verse text in both languages:
 *   - Afaan Oromoo: bible.com version 3202 — MacQul, Macaafa Qulqulluu
 *       https://www.bible.com/versions/3202-macqul-macaafa-qulqulluu-afaan-oromoo
 *   - Amharic: bible.com version 3198 — አማ05, አዲሱ መደበኛ ትርጉም (NASV)
 *       https://www.bible.com/versions/3198
 * The English text/reference is kept for completeness but the pop-up displays
 * only the two local languages. To change a verse, edit its entry below.
 */
export interface PopupVerse {
  ref: { en: string; ao: string; am: string };
  text: { en: string; ao: string; am: string };
}
export const POPUP_VERSES: PopupVerse[] = [
    {
        "ref":  {
                    "en":  "John 3:16",
                    "ao":  "WANGEELA YOHANNIS 3:16",
                    "am":  "á‹¨á‹®áˆáŠ•áˆµ á‹ˆáŠ•áŒŒáˆ 3:16"
                },
        "text":  {
                     "en":  "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
                     "ao":  "Waaqayyo, akkasitti tokkicha ilma isaa hamma kennuufitti biyya lafaa jaallate; kun immoo isatti kan amanu hundinuu jireenya bara baraa haa qabaatuuf malee, haa baduuf miti",
                     "am":  "በእርሱ የሚያምን ሁሉ የዘለዓለም ሕይወት እንዲኖረው እንጂ እንዳይጠፋ እግዚአብሔር ዓለምን እጅግ ስለ ወደደው አንድያ ልጁን ሰጠ።"
                 }
    },
    {
        "ref":  {
                    "en":  "Psalms 23:1",
                    "ao":  "MACAAFA FAARFANNAA 23:1",
                    "am":  "áˆ˜á‹áˆ™áˆ¨ á‹³á‹Šá‰µ 23:1"
                },
        "text":  {
                     "en":  "The LORD is my shepherd; I shall not want.",
                     "ao":  "Waaqayyo tiksee koo ti, ani homaa hin dhabu",
                     "am":  "እግዚአብሔር እረኛዬ ስለ ሆነ፥ የሚያስፈልገኝን ሁሉ አላጣም።"
                 }
    },
    {
        "ref":  {
                    "en":  "Proverbs 3:5-6",
                    "ao":  "Macaafa Fakkeenyaa 3:5-6",
                    "am":  "áˆ˜áŒ½áˆáˆ áˆáˆ³áˆŒ 3:5-6"
                },
        "text":  {
                     "en":  "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.",
                     "ao":  "Garaa kee guutuu Waaqayyoon amanadhu, hubannaa ofii keetiitti hin hirkatin! Karaa kee hundumaatti isa yaadi, innis daandii kee siif in qajeelcha.",
                     "am":  "በሙሉ ልብህ በእግዚአብሔር ታመን እንጂ በራስህ ዕውቀት አትመካ። በምታደርገው ሁሉ እግዚአብሔርን መሪ አድርገው፤ እርሱም በትክክለኛው መንገድ ይመራሃል።"
                 }
    },
    {
        "ref":  {
                    "en":  "Isaiah 41:10",
                    "ao":  "Macaafa Isaayaas Raajichaa 41:10",
                    "am":  "á‰µáŠ•á‰¢á‰° áŠ¢áˆ³á‹­á‹«áˆµ 41:10"
                },
        "text":  {
                     "en":  "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.",
                     "ao":  "Egaa ani sii wajjin waanan jiruuf hin sodaatin! Ani Waaqayyo kee ti hin na'in! Ani sin jabeessa, ani sin gargaaras; irree qajeelummaa koo isa mirgaatiin ol sin qaba.",
                     "am":  "እኔ ከአንተ ጋር ነኝና አትፍራ! እኔ አምላክህ ነኝ፥ ተስፋ አትቊረጥ! እኔ አበረታሃለሁ፥ እረዳህማለሁ፤ ድል ነሺ በሆነ ክንዴ እደግፍሃለሁ።"
                 }
    },
    {
        "ref":  {
                    "en":  "Philippians 4:13",
                    "ao":  "GARA WARRA FILIPHISIIYUS 4:13",
                    "am":  "áŠáˆáŒµáˆµá‹©áˆµ 4:13"
                },
        "text":  {
                     "en":  "I can do all things through Christ which strengtheneth me.",
                     "ao":  "Jabina gooftaan anaaf kennuun waan hundumaa gochuu nan danda'a.",
                     "am":  "ኀይልን በሚሰጠኝ በክርስቶስ ሁሉን ነገር ማድረግ እችላለሁ።"
                 }
    },
    {
        "ref":  {
                    "en":  "Romans 8:28",
                    "ao":  "GARA WARRA ROOMAA 8:28",
                    "am":  "áˆ®áˆœ 8:28"
                },
        "text":  {
                     "en":  "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.",
                     "ao":  "Waaqayyo warra isa jaallatan karaa hundumaa gargaaree gara gaariitti isaan in geessa; isaanoo warra akka akeeka isaatiitti waamamanii dha.",
                     "am":  "እግዚአብሔርን ለሚወዱና እንደ ፈቃዱም ለተጠሩት ሰዎች እግዚአብሔር ሁሉን ነገር ለበጎ እንደሚያደርግላቸው እናውቃለን።"
                 }
    },
    {
        "ref":  {
                    "en":  "Joshua 1:9",
                    "ao":  "Macaafa Iyaasuu 1:9",
                    "am":  "áŠ¢á‹«áˆ± 1:9"
                },
        "text":  {
                     "en":  "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.",
                     "ao":  "Ani Waaqayyo gooftaan kee,<<Iddoo ati dhaqxu hundumaatti sii wajjinan jiraatii ati cimi, ija jabaadhu, hin sodaatin, hin na'inis!>> jedhee si hin abboomnee ree?>> jedhe.",
                     "am":  "በምትሄድበት ሁሉ፥ እኔ አምላክህ እግዚአብሔር ከአንተ ጋር ስለምሆን አይዞህ! በርታ! አትፍራ! ብዬ አዝሃለሁ።"
                 }
    },
    {
        "ref":  {
                    "en":  "Matthew 11:28",
                    "ao":  "WANGEELA MAATEWOS 11:28",
                    "am":  "á‹¨áˆ›á‰´á‹Žáˆµ á‹ˆáŠ•áŒŒáˆ 11:28"
                },
        "text":  {
                     "en":  "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
                     "ao":  "Yesus itti fufee, ?Isin warri itti dhamaattanii dadhabdan, ba'aanis kan isinitti ulfaatu hundinuu gara koo kottaa; ani boqonnaa isiniifan kenna.",
                     "am":  "እናንተ በጉልበት ሥራ የደከማችሁ! ሸክምም የከበደባችሁ ሁሉ ወደ እኔ ኑ! እኔም ዕረፍት እሰጣችኋለሁ።"
                 }
    },
    {
        "ref":  {
                    "en":  "Psalms 46:1",
                    "ao":  "MACAAFA FAARFANNAA 46:1",
                    "am":  "áˆ˜á‹áˆ™áˆ¨ á‹³á‹Šá‰µ 46:1"
                },
        "text":  {
                     "en":  "God is our refuge and strength, a very present help in trouble.",
                     "ao":  "Waaqayyotti nuyi kooluu in galla, inni humna keenya, inni rakkina keessatti gargaaraa ta'uun isaa beekameera.",
                     "am":  "እግዚአብሔር መጠጊያችንና ኀይላችን ነው፤ ችግር በሚደርስብን ጊዜ ሁሉ ረዳታችን ነው።"
                 }
    },
    {
        "ref":  {
                    "en":  "Jeremiah 29:11",
                    "ao":  "Macaafa Ermiyaas Raajichaa 29:11",
                    "am":  "á‰µáŠ•á‰¢á‰° áŠ¤áˆ­áˆá‹«áˆµ 29:11"
                },
        "text":  {
                     "en":  "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
                     "ao":  "yaada ani isiniif yaade anuma duwwaatu beeka; innis yaada nagaa fi yaada wanta isin gara fuula duraatti eeggattan isiniif raawwachuutti malee, yaada isin balleessu miti.",
                     "am":  "ስለ እናንተ ያለኝን ዕቅድ የማውቅ እኔ ነኝ፤ ይህም ዕቅድ ክፋትን ሳይሆን ሰላምን በማስገኘት እናንተ በተስፋ የምትጠብቁት መልካም ነገር የሚፈጸምበት ነው፤"
                 }
    },
    {
        "ref":  {
                    "en":  "Philippians 4:6-7",
                    "ao":  "GARA WARRA FILIPHISIIYUS 4:6-7",
                    "am":  "áŠáˆáŒµáˆµá‹©áˆµ 4:6-7"
                },
        "text":  {
                     "en":  "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.",
                     "ao":  "Waan hundumaatti, kadhataa fi himataan galataa wajjin wanti isin barbaachisu Waaqayyo duratti akka beekamu godhaa malee, waanuma tokkotti yaaddoo hin qabaatinaa! Nagaan Waaqayyoo inni hubannaa namaa hundumaa irra caalus, karaa Kristos Yesus garaa keessanii fi yaada keessan in eega.",
                     "am":  "ስለዚህ ስለ ሁሉም ነገር በጸሎት፥ በልመናና በምስጋና ለእግዚአብሔር አቅርቡ እንጂ ስለምንም ነገር አትጨነቁ። ከሰው ማስተዋል ሁሉ በላይ የሆነው የእግዚአብሔር ሰላም ልባችሁንና አእምሮአችሁን በኢየሱስ ክርስቶስ ይጠብቃል።"
                 }
    },
    {
        "ref":  {
                    "en":  "Psalms 119:105",
                    "ao":  "MACAAFA FAARFANNAA 119:105",
                    "am":  "áˆ˜á‹áˆ™áˆ¨ á‹³á‹Šá‰µ 119:105"
                },
        "text":  {
                     "en":  "Thy word is a lamp unto my feet, and a light unto my path.",
                     "ao":  "Dubbiin kee miilla kootiif ibsaa dha, daandii koo irrattis in ifa.",
                     "am":  "ቃልህ እንደ መብራት ይመራኛል፤ ለመንገዴም ብርሃን ነው።"
                 }
    },
    {
        "ref":  {
                    "en":  "Isaiah 40:31",
                    "ao":  "Macaafa Isaayaas Raajichaa 40:31",
                    "am":  "á‰µáŠ•á‰¢á‰° áŠ¢áˆ³á‹­á‹«áˆµ 40:31"
                },
        "text":  {
                     "en":  "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
                     "ao":  "warri Waaqayyoon abdiidhaan eeggatan garuu humni isaanii in haareffama; akka joobiraas baalleedhaan ol in ka'u; in fiigu, garuu hin dadhaban, in adeemu, garuu hin mudhukan.",
                     "am":  "በእግዚአብሔር ተማምነው የሚኖሩ ግን ኀይላቸው ይታደስላቸዋል። እንደ ንሥር በክንፍ ይበራሉ፤ ይሮጣሉ አይታክቱም፤ ይሄዳሉ አይደክሙም።"
                 }
    },
    {
        "ref":  {
                    "en":  "2 Corinthians 5:17",
                    "ao":  "2 GARA WARRA QORONTOS 5:17",
                    "am":  "2áŠ› á‹ˆá‹° á‰†áˆ®áŠ•á‰¶áˆµ áˆ°á‹Žá‰½ 5:17"
                },
        "text":  {
                     "en":  "Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.",
                     "ao":  "Kanaafis namni kan Kristos yoo ta'e, uumama haaraa dha; inni moofaan darbe, kunoo inni haaraan dhufeera.",
                     "am":  "ስለዚህ ማንም ሰው የክርስቶስ ወገን ቢሆን አዲስ ፍጥረት ነው፤ አሮጌው ፍጥረት አልፎአል፤ በእርሱም ስፍራ አዲስ ፍጥረት ተተክቶአል።"
                 }
    },
    {
        "ref":  {
                    "en":  "Galatians 2:20",
                    "ao":  "Gara Warra Galaatiyaa 2:20",
                    "am":  "á‹ˆá‹° áŒˆáˆ‹á‰µá‹« áˆ°á‹Žá‰½ 2:20"
                },
        "text":  {
                     "en":  "I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me.",
                     "ao":  "Egaa si'achi Kristos isa ana keessaatu jiraata malee, anatu jiraata miti; jireenya ani amma fooniin jiraadhu immoo, ilma Waaqayyoo isa na jaallate, ofii isaas dabarsee isa anaaf kennetti amanuudhaan nan jiraadha.",
                     "am":  "እኔ ከክርስቶስ ጋር እንደ ተሰቀልኩ ያኽል ስለምቈጥር ከእንግዲህ ወዲህ ክርስቶስ በእኔ ውስጥ ይኖራል እንጂ እኔ ለራሴ ሕይወት የምኖር አይደለሁም፤ አሁንም በሥጋዊ አካሌ የምኖረው በወደደኝና ስለ እኔ ራሱን አሳልፎ በሰጠው በእግዚአብሔር ልጅ በማመን በተገኘው ሕይወት ነው።"
                 }
    },
    {
        "ref":  {
                    "en":  "Psalms 27:1",
                    "ao":  "MACAAFA FAARFANNAA 27:1",
                    "am":  "áˆ˜á‹áˆ™áˆ¨ á‹³á‹Šá‰µ 27:1"
                },
        "text":  {
                     "en":  "The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?",
                     "ao":  "Waaqayyo ifa koo ti, fayyina koo tis, yoos immoo eenyuunan sodaadha ree>> Waaqayyo da'oo jireenya kootii ti, eenyu durattan pherpherama ree>>",
                     "am":  "እግዚአብሔር ብርሃኔና ደኅንነቴ ስለ ሆነ ማንንም አልፈራም እግዚአብሔር የሕይወቴ ከለላ ስለ ሆነ የሚያስፈራኝ ማነው?"
                 }
    },
    {
        "ref":  {
                    "en":  "Hebrews 11:1",
                    "ao":  "GARA IBROOTAA 11:1",
                    "am":  "á‹ˆá‹° á‹•á‰¥áˆ«á‹á‹«áŠ• 11:1"
                },
        "text":  {
                     "en":  "Now faith is the substance of things hoped for, the evidence of things not seen.",
                     "ao":  "Amantiin waan abdatan ?Dhuguma in ta'a? jedhanii fudhachuu dha; waan ijaan hin argines akka waan arganiitti ?Jira? jedhanii lakkaa'uu dha.",
                     "am":  "እምነት ማለት በተስፋ የሚጠበቀውን ነገር “አዎን በእውነት ይሆናል” ብሎ መቀበል ነው፤ በዐይን የማይታየውንም ነገር እንደሚታይ አድርጎ መቊጠር ነው።"
                 }
    },
    {
        "ref":  {
                    "en":  "Romans 12:2",
                    "ao":  "GARA WARRA ROOMAA 12:2",
                    "am":  "áˆ®áˆœ 12:2"
                },
        "text":  {
                     "en":  "And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.",
                     "ao":  "Fakkeenya jireenya bara isa darbu kanaa duukaa hin bu'inaa! Jaalalli Waaqayyoo isa kam akka ta'e gargar baasuudhaaf, yaada garaa keessanii haareffachuudhaan of diddiiraa! Jaalalli Waaqayyoo immoo waan gaarii ta'e, waan isa duratti fudhatamaa ta'e, waan akeeka isaa fiixaan baasus hubachuu dha.",
                     "am":  "መልካሙንና ደስ የሚያሰኘውን ፍጹም የሆነውንም የእግዚአብሔርን ፈቃድ ማወቅ እንድትችሉ አእምሮአችሁን በማደስ ሕይወታችሁ ይለወጥ እንጂ ይህን ዓለም አትምሰሉት።"
                 }
    },
    {
        "ref":  {
                    "en":  "Matthew 6:33",
                    "ao":  "WANGEELA MAATEWOS 6:33",
                    "am":  "á‹¨áˆ›á‰´á‹Žáˆµ á‹ˆáŠ•áŒŒáˆ 6:33"
                },
        "text":  {
                     "en":  "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.",
                     "ao":  "Duraan dursitanii yaada keessan mootummaa Waaqayyoo fi qajeelummaa isaa barbaaduutti hidhaa! Kana malees kan barbaachisu hundinuu immoo isiniif in kennama.",
                     "am":  "እናንተ ግን፥ አስቀድማችሁ የእግዚአብሔርን መንግሥትና ጽድቁን ፈልጉ፤ የቀረው ነገር ሁሉ ይጨመርላችኋል፤"
                 }
    },
    {
        "ref":  {
                    "en":  "Lamentations 3:22-23",
                    "ao":  "Faaruu Ermiyaas 3:22-23",
                    "am":  "áˆ°á‰†á‰ƒá‹ áŠ¤áˆ­áˆá‹«áˆµ 3:22-23"
                },
        "text":  {
                     "en":  "It is of the LORD’S mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
                     "ao":  "Araarri Waaqayyoo dhuma waan hin qabneef, gaarummaa isaa irraa kan ka'e badiisa keessaa baraaramne. Araarri isaa ganama ganama in haareffama, amanamummaan isaas baay'ee dha",
                     "am":  "ይኸውም ሳንጠፋ የቀረነው የእግዚአብሔር ምሕረት ከቶ የማያቋርጥና ፍቅሩም ዘለዓለማዊ ስለ ሆነ ነው። እነርሱ በየማለዳው ይታደሳሉ፤ ስለዚህ የአንተ ታማኝነት ታላቅ ነው።"
                 }
    }
];
