import { AccountSkeleton } from "@/components/skeletons";

// Switching account tabs keeps the dashboard frame and shows this in the content area
export default function Loading() {
  return <AccountSkeleton />;
}
