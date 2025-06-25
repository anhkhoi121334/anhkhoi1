import type { Metadata } from "next";
import "./globals.css";
import { APP_NAME, APP_URL } from "@/lib/config";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description: "Trang web xem phim trực tuyến miễn phí với nhiều thể loại phim đa dạng",
  keywords: "xem phim, phim lẻ, phim bộ, phim mới, phim hay, phim vietsub, phim thuyết minh, phim chiếu rạp",
  authors: [{ name: "My Phim Team" }],
  creator: "My Phim",
  publisher: "My Phim",
  metadataBase: new URL(APP_URL),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: APP_NAME,
    description: "Trang web xem phim trực tuyến miễn phí với nhiều thể loại phim đa dạng",
    url: APP_URL,
    siteName: APP_NAME,
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: APP_NAME,
    description: "Trang web xem phim trực tuyến miễn phí với nhiều thể loại phim đa dạng",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#4c1d95" />
      </head>
      <body className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
