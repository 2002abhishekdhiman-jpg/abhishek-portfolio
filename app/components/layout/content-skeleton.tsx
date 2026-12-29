import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading placeholder for a block of page content. */
export function ContentSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading content">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full max-w-md" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <Skeleton key={index} className="h-60 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

/** Full home page loading placeholder. */
export function HomeSkeleton() {
  return (
    <>
      <section className="border-b border-border">
        <Container className="grid items-center gap-14 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="flex flex-col gap-6">
            <Skeleton className="h-7 w-40 rounded-full" />
            <Skeleton className="h-16 w-80 max-w-full" />
            <Skeleton className="h-5 w-full max-w-lg" />
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-12 w-36 rounded-lg" />
              <Skeleton className="h-12 w-40 rounded-lg" />
              <Skeleton className="h-12 w-28 rounded-lg" />
            </div>
          </div>
          <Skeleton className="h-80 w-full max-w-sm rounded-2xl lg:justify-self-end" />
        </Container>
      </section>
      <Container className="py-20">
        <ContentSkeleton cards={3} />
      </Container>
    </>
  );
}

/** Loading placeholder for a detail page. */
export function DetailSkeleton() {
  return (
    <>
      <section className="border-b border-border">
        <Container className="flex flex-col gap-5 py-14 lg:py-16">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-full max-w-2xl" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </Container>
      </section>
      <Container className="grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-5">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="mt-4 h-56 w-full rounded-xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </Container>
    </>
  );
}
