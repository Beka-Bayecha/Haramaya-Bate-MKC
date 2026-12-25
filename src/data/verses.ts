/**
 * Scripture verses shown in the welcome pop-up.
 *
 * Exactly 20 verse references; one is picked at random on every app open.
 * The verse TEXT is never hand-typed here. It is fetched verbatim at runtime
 * by src/lib/scripture.functions.ts / scripture.server.ts from the exact
 * translations the church selected:
 *   - Afaan Oromoo: bible.com version 3202 — MacQul, Macaafa Qulqulluu
 *       https://www.bible.com/versions/3202-macqul-macaafa-qulqulluu-afaan-oromoo
 *   - Amharic: bible.com version 3198 — አማ05, አዲሱ መደበኛ ትርጉም (NASV)
 *       https://www.bible.com/versions/3198
 *   - English: bible-api.com King James Version (public domain)
 */
export interface ScriptureRef {
  /** YouVersion USFM book code used to build the bible.com verse URL. */
  usfm: string;
  bookEn: string;
  bookAm: string;
  chapter: number;
  verseFrom: number;
  /** Inclusive end verse for a range; equals verseFrom for a single verse. */
  verseTo: number;
}

export const POPUP_REFS: ScriptureRef[] = [
  { usfm: "JHN", bookEn: "John", bookAm: "የዮሐንስ ወንጌል", chapter: 3, verseFrom: 16, verseTo: 16 },
  { usfm: "PSA", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 23, verseFrom: 1, verseTo: 1 },
  { usfm: "PRO", bookEn: "Proverbs", bookAm: "መጽሐፈ ምሳሌ", chapter: 3, verseFrom: 5, verseTo: 6 },
  { usfm: "ISA", bookEn: "Isaiah", bookAm: "ትንቢተ ኢሳይያስ", chapter: 41, verseFrom: 10, verseTo: 10 },
  { usfm: "PHP", bookEn: "Philippians", bookAm: "ፊልጵስዩስ", chapter: 4, verseFrom: 13, verseTo: 13 },
  { usfm: "ROM", bookEn: "Romans", bookAm: "ሮሜ", chapter: 8, verseFrom: 28, verseTo: 28 },
  { usfm: "JOS", bookEn: "Joshua", bookAm: "ኢያሱ", chapter: 1, verseFrom: 9, verseTo: 9 },
  { usfm: "MAT", bookEn: "Matthew", bookAm: "የማቴዎስ ወንጌል", chapter: 11, verseFrom: 28, verseTo: 28 },
  { usfm: "PSA", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 46, verseFrom: 1, verseTo: 1 },
  { usfm: "JER", bookEn: "Jeremiah", bookAm: "ትንቢተ ኤርምያስ", chapter: 29, verseFrom: 11, verseTo: 11 },
  { usfm: "PHP", bookEn: "Philippians", bookAm: "ፊልጵስዩስ", chapter: 4, verseFrom: 6, verseTo: 7 },
  { usfm: "PSA", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 119, verseFrom: 105, verseTo: 105 },
  { usfm: "ISA", bookEn: "Isaiah", bookAm: "ትንቢተ ኢሳይያስ", chapter: 40, verseFrom: 31, verseTo: 31 },
  { usfm: "2CO", bookEn: "2 Corinthians", bookAm: "2ኛ ወደ ቆሮንቶስ ሰዎች", chapter: 5, verseFrom: 17, verseTo: 17 },
  { usfm: "GAL", bookEn: "Galatians", bookAm: "ወደ ገላትያ ሰዎች", chapter: 2, verseFrom: 20, verseTo: 20 },
  { usfm: "PSA", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 27, verseFrom: 1, verseTo: 1 },
  { usfm: "HEB", bookEn: "Hebrews", bookAm: "ወደ ዕብራውያን", chapter: 11, verseFrom: 1, verseTo: 1 },
  { usfm: "ROM", bookEn: "Romans", bookAm: "ሮሜ", chapter: 12, verseFrom: 2, verseTo: 2 },
  { usfm: "MAT", bookEn: "Matthew", bookAm: "የማቴዎስ ወንጌል", chapter: 6, verseFrom: 33, verseTo: 33 },
  { usfm: "LAM", bookEn: "Lamentations", bookAm: "ሰቆቃው ኤርምያስ", chapter: 3, verseFrom: 22, verseTo: 23 },
];
