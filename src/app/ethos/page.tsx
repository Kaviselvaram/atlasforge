import type { Metadata } from "next";
import About from "@/components/sections/About";
import Enquire from "@/components/sections/Enquire";

export const metadata: Metadata = {
  title: "Ethos",
  description:
    "We did not build a gym. We built a room where the equipment never fails you and the coaching never flatters you.",
};

export default function Page() {
  return (
    <>
      <About />
      <Enquire />
    </>
  );
}
