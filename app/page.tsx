import type { Metadata } from "next";
import HomeScreen from "@/components/home/HomeScreen";
import JsonLd from "@/components/seo/JsonLd";
import { siteGraph } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd graph={siteGraph()} />
      <HomeScreen />
    </>
  );
}
