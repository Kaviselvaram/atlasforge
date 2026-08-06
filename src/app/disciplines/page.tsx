import type { Metadata } from "next";
import Programs from "@/components/sections/Programs";
import Enquire from "@/components/sections/Enquire";

export const metadata: Metadata = {
  title: "Disciplines",
  description:
    "Six disciplines — strength, CrossFit, HIIT, powerlifting, yoga and bodybuilding — each on its own periodised block.",
};

export default function Page() {
  return (
    <>
      <Programs />
      <Enquire />
    </>
  );
}
