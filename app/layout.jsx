import "./globals.css";

export const metadata = {
  title: "LoveReality® — SS26",
  description:
    "LoveReality® — editorial Mediterranean clothing. Clothing for people who romanticise the ordinary. Made slow, worn often, near the sea.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
