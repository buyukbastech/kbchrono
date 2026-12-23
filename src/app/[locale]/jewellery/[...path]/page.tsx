import { deptMeta, deptSubPage } from "@/lib/kb/route";

export const revalidate = 60;
export const generateMetadata = deptMeta("jewellery");
export default deptSubPage("jewellery");

// built on first visit, then served instantly from the cache (refreshed every minute)
export function generateStaticParams() {
  return [];
}
