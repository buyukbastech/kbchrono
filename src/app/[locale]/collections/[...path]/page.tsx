import { deptMeta, deptSubPage } from "@/lib/kb/route";

export const dynamic = "force-dynamic";
export const generateMetadata = deptMeta("collections");
export default deptSubPage("collections");
