import { deptMeta, deptPage } from "@/lib/kb/route";

export const revalidate = 60;
export const generateMetadata = deptMeta("jewellery");
export default deptPage("jewellery");
