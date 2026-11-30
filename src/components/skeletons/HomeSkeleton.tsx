import { LoadingLabel, ProductCardSkeleton, Skeleton } from "@/components/ui/skeleton";

// Home — the full-screen hero film, then the curated row of product cards
const HomeSkeleton = () => (
  <>
    <LoadingLabel>Loading</LoadingLabel>
    <Skeleton className="block h-svh w-full" />
    <section className="section bg-white">
      <div className="container">
        <Skeleton className="mx-auto block h-8 w-56 md:h-12 md:w-80" />
        <ul className="mt-stack grid grid-cols-2 gap-x-4 gap-y-12 md:mt-16 md:grid-cols-4 md:gap-x-8">
          {Array.from({ length: 4 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </ul>
      </div>
    </section>
  </>
);

export default HomeSkeleton;
