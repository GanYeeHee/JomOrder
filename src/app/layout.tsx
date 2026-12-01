import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JomOrder — Your Home Food Business, Organised",
  description:
    "AI-powered order management for Malaysian home-based food sellers. Own storefront, WhatsApp-ready orders, loyalty points and daily production summary.",
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('jomorder_theme');
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      // default light unless user explicitly chose dark, matching TAPAU POS
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${playfair.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col selection:bg-violet-200 selection:text-violet-950 dark:selection:bg-violet-900 dark:selection:text-violet-100">
        {children}
      </body>
    </html>
  );
}
