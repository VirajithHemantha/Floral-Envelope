import "../index.css";

export const metadata = { icons: { icon: "/favicon.svg" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
