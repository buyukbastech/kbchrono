import { deptMeta, deptPage } from "@/lib/kb/route";

export const dynamic = "force-dynamic";
export const generateMetadata = deptMeta("clothing-shoes");
export default deptPage("clothing-shoes");
