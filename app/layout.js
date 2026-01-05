import "./globals.css";
import AppProvider from "./providers/AppProvider";

export const metadata = {
  title: "QR App",
  description: "QR Manager System",
  icons: {
    icon: [
      { url: "/hanuman-logo.jpg", type: "image/jpeg" },
    ],
    shortcut: "/hanuman-logo.jpg",
    apple: "/hanuman-logo.jpg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
