function SkeletonCard() {
  return (
    <div className="glass-card rounded-[30px] p-6 md:p-7">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-24 rounded-full bg-white/45 dark:bg-white/10" />
          <div className="h-9 w-4/5 rounded-2xl bg-white/55 dark:bg-white/10" />
        </div>
        <div className="h-10 w-10 rounded-full bg-white/45 dark:bg-white/10" />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full rounded-full bg-white/45 dark:bg-white/10" />
        <div className="h-4 w-2/3 rounded-full bg-white/35 dark:bg-white/10" />
      </div>
      <div className="mt-6 flex items-center gap-3 border-t border-surface-border pt-5">
        <div className="h-4 w-28 rounded-full bg-white/35 dark:bg-white/10" />
        <div className="h-4 w-20 rounded-full bg-white/35 dark:bg-white/10" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-6 md:py-10">
      <section className="section-frame mb-8 md:mb-10">
        <div className="mb-3 h-3 w-28 rounded-full bg-white/35 dark:bg-white/10" />
        <div className="h-12 w-2/3 rounded-[28px] bg-white/45 dark:bg-white/10 md:w-1/2" />
        <div className="mt-5 space-y-3">
          <div className="h-4 w-full rounded-full bg-white/35 dark:bg-white/10" />
          <div className="h-4 w-4/5 rounded-full bg-white/30 dark:bg-white/10" />
        </div>
      </section>

      <div className="grid gap-5">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}
