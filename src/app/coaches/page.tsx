import type { Metadata } from "next";
import Trainers from "@/components/sections/Trainers";
import Enquire from "@/components/sections/Enquire";

export const metadata: Metadata = {
  title: "Coaches",
  description:
    "Forty-two coaches on staff, all salaried — paid to make you strong, not to make you stay.",
};

export default function Page() {
  return (
    <>
      <Trainers />
      <Enquire />
    </>
  );
}
