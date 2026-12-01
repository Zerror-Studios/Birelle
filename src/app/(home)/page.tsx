import { cookies } from "next/headers";
import {
  HomeHero,
  HomeLookbook,
  HomeCurated,
  HomeMaking,
  HomeCollection,
  HomeSeenOnYou,
  HomeNewIn,
} from "@/components/sections/home";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";
import { ACCESS_COOKIE, hasSiteAccess } from "@/lib/site-access";

// Pre-launch gate (PRD-055): without a live access cookie the page is the hero alone, asking for the password.
// The sections below are only rendered once the cookie is valid (the hero refreshes the page on unlock), so they
// never reach a locked visitor. Reading the cookie makes this page dynamic until the gate comes off at launch.
const isLocked = async () => !(await hasSiteAccess((await cookies()).get(ACCESS_COOKIE)?.value));

const HomePage = async () => {
  const locked = await isLocked();
  return (
    <>
      {/* The hero shows the wordmark as an image — this gives the page its text heading */}
      <h1 className="sr-only">
        {siteConfig.name} — {siteConfig.tagline}
      </h1>
      {/* Same place in the tree locked or not, so unlocking keeps the hero (and its playing film) as it is */}
      <HomeHero locked={locked} />
      {!locked && (
        <>
          <HomeCollection />
          <HomeCurated />
          <HomeNewIn />
          <HomeLookbook />
        </>
      )}
    </>
  );
};

export default HomePage;

export async function generateMetadata() {
  const metadata = createPageMetadata("/");
  // The locked hero is a password page: keep it out of search
  return (await isLocked()) ? { ...metadata, robots: { index: false, follow: false } } : metadata;
}
