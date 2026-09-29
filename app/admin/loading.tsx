import { Card } from "@/components/ui/card";

export default function AdminLoading() {
  return (
    <div className="container-page py-8">
      <div className="mb-8 space-y-3">
        <div className="h-4 w-24 animate-pulse rounded-full bg-white/8" />
        <div className="h-12 w-56 animate-pulse rounded-full bg-white/8" />
      </div>

      <div className="grid gap-5 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} className="h-28 animate-pulse" />
        ))}
      </div>

      <div className="mt-8 grid gap-5">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-56 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
