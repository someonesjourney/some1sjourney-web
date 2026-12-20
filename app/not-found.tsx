import { NotFoundContent } from "@/components/pages/NotFoundContent";
import "./globals.css";

export default function NotFound() {
  return (
    <html lang="en">
      <body className="journey-native-body min-h-full bg-background text-foreground antialiased">
        <NotFoundContent />
      </body>
    </html>
  );
}
