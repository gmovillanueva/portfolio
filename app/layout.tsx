import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "./style.css";
export const metadata = {
  title: "William Newton • Software Engineer",
  description:
    "Explore William Newton’s projects and experience in a graphical portfolio or interactive terminal.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
