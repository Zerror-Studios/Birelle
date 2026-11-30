import { LoadingLabel, Skeleton, SkeletonText } from "@/components/ui/skeleton";

// Account tab — inside the dashboard frame (which stays put): the tab heading, then two panels
const AccountSkeleton = () => (
  <>
    <LoadingLabel>Loading your account</LoadingLabel>
    <Skeleton className="block h-7 w-48 md:h-9" />
    <Skeleton className="mt-3 block h-3 w-full max-w-md" />
    {[0, 1].map((i) => (
      <span key={i} aria-hidden="true" className="mt-8 block border border-line p-6 md:p-8">
        <Skeleton className="block h-4 w-36" />
        <SkeletonText lines={3} className="mt-5 max-w-lg" />
      </span>
    ))}
  </>
);

export default AccountSkeleton;
