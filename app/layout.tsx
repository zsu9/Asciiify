import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://asciiify.app"),
  title: "图片转 ASCII 字符画 | Turn images into ASCII art instantly.",
  description:
    "免费在线图片转 ASCII 工具，支持 JPG、PNG、WEBP，本地浏览器即时转换并可复制或下载文本结果。",
  keywords: [
    "图片转ASCII",
    "ASCII字符画生成器",
    "Turn images into ASCII art instantly",
    "image to ascii",
  ],
  openGraph: {
    title: "图片转 ASCII 字符画",
    description: "本地即时转换图片为 ASCII 文本，快速、私密、免费。",
    type: "website",
    url: "https://asciiify.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "图片转 ASCII 字符画",
    description: "上传图片后即时生成 ASCII 文本，支持复制和下载。",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}>{children}</body>
    </html>
  );
}
