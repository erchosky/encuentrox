import { Card } from "@/components/ui/card";

export function ProfileGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="overflow-hidden">
          <div className="aspect-4/5 animate-pulse bg-white/6" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-white/8" />
            <div className="h-4 w-1/2 animate-pulse rounded-full bg-white/8" />
            <div className="h-4 w-full animate-pulse rounded-full bg-white/8" />
            <div className="flex gap-2">
              <div className="h-8 w-24 animate-pulse rounded-full bg-white/8" />
              <div className="h-8 w-20 animate-pulse rounded-full bg-white/8" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
