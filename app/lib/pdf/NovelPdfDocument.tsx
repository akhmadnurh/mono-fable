import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { NovelJSON, PdfPrefs } from "~/lib/schemas/novel";
import { PAGE_SIZES, PDF_FONTS } from "./fonts";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#ffffff",
  },
  textPage: {
    paddingTop: 56,
    paddingBottom: 64,
    paddingHorizontal: 52,
    color: "#1c1c1c",
  },
  chapterNumber: {
    fontSize: 9,
    letterSpacing: 2,
    color: "#8a8a8a",
    marginBottom: 10,
    textAlign: "center",
  },
  chapterTitle: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 26,
  },
  synopsisTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  synopsis: {
    fontSize: 11,
    lineHeight: 1.7,
    textAlign: "justify",
  },
  tocTitle: {
    fontSize: 18,
    marginBottom: 20,
  },
  tocRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  tocNumber: {
    width: 24,
    fontSize: 11,
    color: "#8a8a8a",
  },
  tocLabel: {
    flex: 1,
    fontSize: 11,
  },
  body: {
    flexGrow: 1,
  },
  paragraph: {
    fontSize: 11,
    lineHeight: 1.7,
    textAlign: "justify",
    marginBottom: 10,
    textIndent: 18,
  },
  paragraphFirst: {
    textIndent: 0,
  },
  pageNumber: {
    position: "absolute",
    bottom: 28,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 9,
    color: "#999999",
  },
});

type NovelPdfDocumentProps = {
  novel: NovelJSON;
  prefs: PdfPrefs;
  coverPng: string;
};

export function NovelPdfDocument({
  novel,
  prefs,
  coverPng,
}: NovelPdfDocumentProps) {
  const size = PAGE_SIZES[prefs.pageSize];
  const fontFamily = PDF_FONTS[prefs.font].normal;
  const chapters = [...novel.chapters]
    .filter((chapter) => chapter.status === "done")
    .sort((a, b) => a.number - b.number);

  return (
    <Document
      title={novel.title}
      author={novel.cover.authorName?.trim() || "MonoFable"}
    >
      <Page size={size} style={styles.page}>
        <Image
          src={coverPng}
          style={{ width: size.width, height: size.height, objectFit: "cover" }}
        />
      </Page>

      {prefs.includeSynopsis ? (
        <Page size={size} style={[styles.textPage, { fontFamily }]}>
          <Text style={styles.chapterTitle}>{novel.title}</Text>
          <Text style={styles.synopsis}>{novel.synopsis}</Text>
          <Text
            style={styles.pageNumber}
            fixed
            render={({ pageNumber }) => `${pageNumber}`}
          />
        </Page>
      ) : null}

      {prefs.includeToc ? (
        <Page size={size} style={[styles.textPage, { fontFamily }]}>
          <Text style={styles.tocTitle}>Daftar Isi</Text>
          {chapters.map((chapter) => (
            <View key={chapter.number} style={styles.tocRow}>
              <Text style={styles.tocNumber}>{chapter.number}.</Text>
              <Text style={styles.tocLabel}>{chapter.title}</Text>
            </View>
          ))}
          <Text
            style={styles.pageNumber}
            fixed
            render={({ pageNumber }) => `${pageNumber}`}
          />
        </Page>
      ) : null}

      {chapters.map((chapter) => (
        <Page
          key={chapter.number}
          size={size}
          style={[styles.textPage, { fontFamily }]}
        >
          <Text style={styles.chapterNumber}>BAB {chapter.number}</Text>
          <Text style={styles.chapterTitle}>{chapter.title}</Text>
          <View style={styles.body}>
            {chapter.paragraphs.map((paragraph, index) => (
              <Text
                key={index}
                style={[
                  styles.paragraph,
                  index === 0 ? styles.paragraphFirst : {},
                ]}
              >
                {paragraph}
              </Text>
            ))}
          </View>
          <Text
            style={styles.pageNumber}
            fixed
            render={({ pageNumber }) => `${pageNumber}`}
          />
        </Page>
      ))}
    </Document>
  );
}
