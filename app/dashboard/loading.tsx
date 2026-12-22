import { Card } from "@/components/ui/card";

export default function DashboardLoading() {
  return (
    <div className="container-page py-8">
      <div className="mb-8 space-y-3">
        <div className="h-4 w-28 animate-pulse rounded-full bg-white/8" />
        <div className="h-12 w-64 animate-pulse rounded-full bg-white/8" />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="h-32 animate-pulse" />
        ))}
      </div>

      <div className="mt-8 grid gap-5">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="h-64 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
