import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import QueryProvider from "@/components/QueryProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileWarningBanner from "@/components/MobileWarningBanner";
import LayoutWithSidebar from "@/components/LayoutWithSidebar";

export const metadata = {
  metadataBase: new URL("https://finplan.live"),
  title: "FinPlan – תכנון פיננסי ביתי",
  description: "תכנן את הכספים הביתיים שלך",
  icons: {
    icon: [
      { url: "/favicon/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png?v=2",
  },
  manifest: "/favicon/site.webmanifest?v=2",
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <AuthProvider>
          <QueryProvider>
            <div className="appLayout">
            <Header />
            <MobileWarningBanner />
            <div className="appContent">
              <LayoutWithSidebar>{children}</LayoutWithSidebar>
            </div>
            <Footer />
          </div>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
