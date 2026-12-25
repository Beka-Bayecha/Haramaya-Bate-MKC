/**
 * Scripture verses shown in the welcome pop-up.
 *
 * Exactly 20 verse references; one is picked at random on every app open.
 * The verse TEXT is never hand-typed here. It is fetched verbatim at runtime
 * by src/lib/scripture.functions.ts from open scripture sources:
 *   - Amharic:  EOTCOpenSource/bible-dataset, translation `am2000`
 *   - Oromo:    EOTCOpenSource/bible-dataset, translation `oromiffa`
 *   - English:  bible-api.com, King James Version (public domain)
 * Book file ids and Amharic book names below come from the dataset's
 * books.json catalog.
 */
export interface ScriptureRef {
  /** Dataset raw file id, e.g. "2_Corinthians" for 2 Corinthians. */
  bookFile: string;
  bookEn: string;
  bookAm: string;
  chapter: number;
  verseFrom: number;
  /** Inclusive end verse for a range; equals verseFrom for a single verse. */
  verseTo: number;
}

export const POPUP_REFS: ScriptureRef[] = [
  { bookFile: "John", bookEn: "John", bookAm: "የዮሐንስ ወንጌል", chapter: 3, verseFrom: 16, verseTo: 16 },
  { bookFile: "Psalms", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 23, verseFrom: 1, verseTo: 1 },
  { bookFile: "Proverbs", bookEn: "Proverbs", bookAm: "ምሳሌ", chapter: 3, verseFrom: 5, verseTo: 6 },
  { bookFile: "Isaiah", bookEn: "Isaiah", bookAm: "ኢሳይያስ", chapter: 41, verseFrom: 10, verseTo: 10 },
  { bookFile: "Philippians", bookEn: "Philippians", bookAm: "ፊልጵስዩስ", chapter: 4, verseFrom: 13, verseTo: 13 },
  { bookFile: "Romans", bookEn: "Romans", bookAm: "ሮሜ", chapter: 8, verseFrom: 28, verseTo: 28 },
  { bookFile: "Joshua", bookEn: "Joshua", bookAm: "ኢያሱ", chapter: 1, verseFrom: 9, verseTo: 9 },
  { bookFile: "Matthew", bookEn: "Matthew", bookAm: "የማቴዎስ ወንጌል", chapter: 11, verseFrom: 28, verseTo: 28 },
  { bookFile: "Psalms", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 46, verseFrom: 1, verseTo: 1 },
  { bookFile: "Jeremiah", bookEn: "Jeremiah", bookAm: "ኤርምያስ", chapter: 29, verseFrom: 11, verseTo: 11 },
  { bookFile: "Philippians", bookEn: "Philippians", bookAm: "ፊልጵስዩስ", chapter: 4, verseFrom: 6, verseTo: 7 },
  { bookFile: "Psalms", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 119, verseFrom: 105, verseTo: 105 },
  { bookFile: "Isaiah", bookEn: "Isaiah", bookAm: "ኢሳይያስ", chapter: 40, verseFrom: 31, verseTo: 31 },
  { bookFile: "2_Corinthians", bookEn: "2 Corinthians", bookAm: "2 ቆሮንቶስ", chapter: 5, verseFrom: 17, verseTo: 17 },
  { bookFile: "Galatians", bookEn: "Galatians", bookAm: "ገላትያ", chapter: 2, verseFrom: 20, verseTo: 20 },
  { bookFile: "Psalms", bookEn: "Psalms", bookAm: "መዝሙረ ዳዊት", chapter: 27, verseFrom: 1, verseTo: 1 },
  { bookFile: "Hebrews", bookEn: "Hebrews", bookAm: "ዕብራውያን", chapter: 11, verseFrom: 1, verseTo: 1 },
  { bookFile: "Romans", bookEn: "Romans", bookAm: "ሮሜ", chapter: 12, verseFrom: 2, verseTo: 2 },
  { bookFile: "Matthew", bookEn: "Matthew", bookAm: "የማቴዎስ ወንጌል", chapter: 6, verseFrom: 33, verseTo: 33 },
  { bookFile: "Lamentations", bookEn: "Lamentations", bookAm: "ሰቆቃወ ኤርምያስ", chapter: 3, verseFrom: 22, verseTo: 23 },
];
