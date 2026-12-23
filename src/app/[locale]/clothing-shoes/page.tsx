import { deptMeta, deptPage } from "@/lib/kb/route";

export const revalidate = 60;
export const generateMetadata = deptMeta("clothing-shoes");
export default deptPage("clothing-shoes");
