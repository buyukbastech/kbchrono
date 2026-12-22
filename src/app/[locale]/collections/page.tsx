import { deptMeta, deptPage } from "@/lib/kb/route";

export const dynamic = "force-dynamic";
export const generateMetadata = deptMeta("collections");
export default deptPage("collections");
