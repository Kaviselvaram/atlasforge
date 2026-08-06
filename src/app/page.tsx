import Hero from "@/components/sections/Hero";
import SiteIndex from "@/components/sections/SiteIndex";
import Enquire from "@/components/sections/Enquire";

/**
 * Home.
 *
 * Three screens, not thirteen. A visitor lands, sees the room, sees the five
 * places the site goes and what is in each, sees the numbers, and has one way
 * to get in touch. Everything else lives on the page it belongs to.
 */
export default function Page() {
  return (
    <>
      <Hero />
      <SiteIndex />
      <Enquire />
    </>
  );
}
