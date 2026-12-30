import type { Metadata } from "next";
import { TryOn } from "./TryOn";

export const metadata: Metadata = { title: "Try on (test)", robots: { index: false, follow: false } };

export default function Page() {
  return <TryOn />;
}
