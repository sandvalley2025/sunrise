import { Suspense } from "react";
import Shell from "@/components/dashboard/Shell";

export default function PanelLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
