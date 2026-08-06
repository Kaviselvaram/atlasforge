import type { Metadata } from "next";
import ArsenalGrid from "@/components/sections/ArsenalGrid";
import Enquire from "@/components/sections/Enquire";

export const metadata: Metadata = {
  title: "Arsenal",
  description:
    "Calibrated plates, competition bars, forged dumbbells and monolith racks — what is actually on the floor.",
};

export default function Page() {
  return (
    <>
      <ArsenalGrid />
      <Enquire />
    </>
  );
}
