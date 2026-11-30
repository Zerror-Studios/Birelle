import { HomeSkeleton } from "@/components/skeletons";

// The home page (and any route without its own loading.tsx) shows this while it loads
export default function Loading() {
  return <HomeSkeleton />;
}
