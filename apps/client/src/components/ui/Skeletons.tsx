import { Skeleton } from './Primitives';

export function PageHeroSkeleton() {
  return (
    <section className="border-b border-sand bg-cream/80 py-14 sm:py-20" aria-busy="true">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6 space-y-4">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-11 w-4/5" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
        <div className="lg:col-span-6">
          <Skeleton className="aspect-[16/10] w-full rounded-md" />
        </div>
      </div>
    </section>
  );
}

export function AboutPageSkeleton() {
  return (
    <div aria-busy="true">
      <PageHeroSkeleton />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4 space-y-5">
          <Skeleton className="h-64 w-full rounded-md" />
          <Skeleton className="h-44 w-full rounded-md" />
        </div>
        <div className="lg:col-span-8 space-y-4">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-36 w-full rounded-md mt-6" />
        </div>
      </div>
    </div>
  );
}

export function SevaPageSkeleton() {
  return (
    <div aria-busy="true">
      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-3 px-4 text-center">
          <Skeleton className="mx-auto h-3.5 w-28" />
          <Skeleton className="mx-auto h-11 w-2/3" />
          <Skeleton className="mx-auto h-5 w-4/5" />
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="grid items-center gap-8 lg:grid-cols-12">
            <Skeleton className="aspect-[16/10] w-full rounded-md lg:col-span-6" />
            <div className="space-y-3 lg:col-span-6">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeamGridSkeleton() {
  return (
    <div className="space-y-12" aria-busy="true">
      <div>
        <Skeleton className="mb-6 h-8 w-64" />
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-md border border-sand bg-white">
              <Skeleton className="aspect-[4/5] w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GalleryGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-md border border-sand bg-white">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-14" />
            </div>
            <Skeleton className="h-3 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BlogListSkeleton() {
  return (
    <div className="space-y-10" aria-busy="true">
      {/* Featured card skeleton */}
      <div className="grid overflow-hidden rounded-md border border-sand bg-white lg:grid-cols-12">
        <Skeleton className="aspect-[16/10] w-full rounded-none lg:col-span-7" />
        <div className="space-y-3.5 p-6 sm:p-8 lg:col-span-5">
          <div className="flex gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-28" />
          </div>
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-24 mt-3" />
        </div>
      </div>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-md border border-sand bg-white">
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-2.5 p-6">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-6 w-5/6" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BlogDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8" aria-busy="true">
      <Skeleton className="h-4 w-36" />
      <div className="space-y-3 border-b border-sand pb-6">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-10 w-5/6" />
      </div>
      <Skeleton className="aspect-[16/10] w-full rounded-md" />
      <div className="space-y-3 rounded-md border border-sand bg-white p-8">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

export function DonatePageSkeleton() {
  return (
    <div aria-busy="true">
      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-3 px-4 text-center">
          <Skeleton className="mx-auto h-3.5 w-32" />
          <Skeleton className="mx-auto h-11 w-2/3" />
          <Skeleton className="mx-auto h-5 w-4/5" />
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        <Skeleton className="h-16 w-full rounded-md" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Skeleton className="h-72 w-full rounded-md" />
            <Skeleton className="h-44 w-full rounded-md" />
          </div>
          <div className="space-y-6 lg:col-span-5">
            <Skeleton className="h-80 w-full rounded-md" />
            <Skeleton className="h-48 w-full rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-md border border-admin-border bg-white" aria-busy="true">
      <div className="border-b border-admin-border bg-admin-bg/60 px-4 py-3">
        <Skeleton className="h-3.5 w-48" />
      </div>
      <div className="divide-y divide-admin-border/70">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div className="flex items-center gap-3 flex-1">
              <Skeleton className="h-10 w-10 shrink-0 rounded" />
              <div className="space-y-1.5 flex-1 max-w-sm">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="flex items-center justify-between border-b border-admin-border pb-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-3.5 w-60" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-md border border-admin-border bg-white p-5 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-7 rounded" />
            </div>
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-md lg:col-span-5" />
        <Skeleton className="h-72 rounded-md lg:col-span-7" />
      </div>
    </div>
  );
}

export function ContentEditorSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="flex justify-between border-b border-admin-border pb-4">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24" />
        ))}
      </div>
      <div className="space-y-5 rounded-md border border-admin-border bg-white p-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-admin-bg" aria-busy="true">
      <div className="hidden w-64 shrink-0 bg-admin-sidebar p-5 lg:block space-y-4">
        <Skeleton className="h-10 w-full bg-white/10" />
        <Skeleton className="h-8 w-4/5 bg-white/10" />
        <Skeleton className="h-8 w-3/4 bg-white/10" />
        <Skeleton className="h-8 w-5/6 bg-white/10" />
      </div>
      <div className="flex-1 p-6 sm:p-8">
        <div className="mx-auto max-w-6xl">
          <DashboardSkeleton />
        </div>
      </div>
    </div>
  );
}
