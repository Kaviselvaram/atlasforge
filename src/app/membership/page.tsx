import type { Metadata } from "next";
import Membership from "@/components/sections/Membership";
import Testimonials from "@/components/sections/Testimonials";
import Enquire from "@/components/sections/Enquire";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Three ways in, from $89 a month. No joining fee, no contract, and a fourteen-day trial with no card held.",
};

export default function Page() {
  return (
    <>
      <Membership />
      <Testimonials />
      <Enquire />
    </>
  );
}
