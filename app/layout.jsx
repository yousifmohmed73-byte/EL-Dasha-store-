
import "./globals.css";

export const metadata = {
  title: "EL BASHA STORE | متجر الباشا",
  description: "متجر شحن الألعاب - EL BASHA STORE",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
