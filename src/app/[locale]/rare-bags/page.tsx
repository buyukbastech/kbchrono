import { deptMeta, deptPage } from "@/lib/kb/route";

export const revalidate = 60;
export const generateMetadata = deptMeta("rare-bags");
export default deptPage("rare-bags");
