import { PublicPortal } from "@/components/portal/PublicPortal";
import { notFound } from "next/navigation";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale }=await params;
  if (locale !== "ar" && locale !== "en") notFound();
  return <PublicPortal locale={locale} page="accessories" />;
}
