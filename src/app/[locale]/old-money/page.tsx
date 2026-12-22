import { permanentRedirect } from "next/navigation";

export default async function OldMoney({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  permanentRedirect(`/${locale}/clothing-shoes`);
}
