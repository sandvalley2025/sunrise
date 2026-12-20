import { Suspense } from "react";
import { notFound } from "next/navigation";
import Tab from "@/components/dashboard/Tab";
import { TAB_NAMES } from "@/components/dashboard/tabs";

export function generateStaticParams() {
  return TAB_NAMES.map((tab) => ({ tab }));
}

async function TabContent({ params }) {
  const { tab } = await params;
  if (!TAB_NAMES.includes(tab)) notFound();
  return <Tab name={tab} />;
}

// The address is read inside Suspense so moving between tabs is instant. proxy.js answers 404 for unknown tabs.
export default function Page({ params }) {
  return (
    <Suspense fallback={<div className="h-16 animate-pulse rounded-2xl bg-white motion-reduce:animate-none" />}>
      <TabContent params={params} />
    </Suspense>
  );
}
