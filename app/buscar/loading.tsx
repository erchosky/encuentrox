import { ProfileGridSkeleton } from "@/components/search/profile-grid-skeleton";
import { Card } from "@/components/ui/card";

export default function SearchLoading() {
  return (
    <div className="container-page py-8">
      <div className="mb-6 space-y-3">
        <div className="h-4 w-24 animate-pulse rounded-full bg-white/8" />
        <div className="h-10 w-64 animate-pulse rounded-full bg-white/8" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="hidden h-[32rem] animate-pulse lg:block" />
        <ProfileGridSkeleton count={6} />
      </div>
    </div>
  );
}
