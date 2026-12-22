import { deptMeta, deptPage } from "@/lib/kb/route";

export const dynamic = "force-dynamic";
export const generateMetadata = deptMeta("accessories");
export default deptPage("accessories");
