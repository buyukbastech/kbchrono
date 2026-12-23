import { deptMeta, deptSubPage } from "@/lib/kb/route";

export const revalidate = 60;
export const generateMetadata = deptMeta("rare-bags");
export default deptSubPage("rare-bags");

// built on first visit, then served instantly from the cache (refreshed every minute)
export function generateStaticParams() {
  return [];
}
