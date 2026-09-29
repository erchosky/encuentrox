import { Card } from "@/components/ui/card";

export default function ProfileLoading() {
  return (
    <div className="container-page pb-24 pt-8">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="aspect-4/5 animate-pulse md:aspect-[16/11]" />
        <div className="space-y-5">
          <div className="space-y-3">
            <div className="h-8 w-32 animate-pulse rounded-full bg-white/8" />
            <div className="h-14 w-3/4 animate-pulse rounded-full bg-white/8" />
            <div className="h-5 w-1/2 animate-pulse rounded-full bg-white/8" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Card className="h-12 animate-pulse" />
            <Card className="h-12 animate-pulse" />
          </div>
          <Card className="h-72 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
