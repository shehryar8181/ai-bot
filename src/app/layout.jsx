import "./globals.css";
import localFont from "next/font/local";
import Preloader from "@/components/Preloader";

const inter = localFont({
  src: [
    {
      path: "../../public/fonts/Inter-VariableFont_opsz,wght.ttf",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  fallback: ['system-ui', 'arial'],
});

export const metadata = {
  title: "Olivia — AI Bot for NCLEX Prep",
  description: "Olivia — your AI tutor for NCLEX prep. Adaptive learning, practice tests, and clinical insights.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} antialiased`}
        suppressHydrationWarning
      >
        <Preloader />
        {children}
      </body>
    </html>
  );
}
