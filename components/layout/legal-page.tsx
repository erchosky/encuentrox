import { Card } from "@/components/ui/card";

export function LegalPage({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-10">
      <Card className="mx-auto max-w-3xl p-6 md:p-10">
        <p className="text-sm text-muted">Legal</p>
        <h1 className="mt-2 text-3xl font-black md:text-5xl">{title}</h1>
        <div className="prose prose-invert mt-8 max-w-none space-y-4 text-muted">
          {children}
        </div>
      </Card>
    </div>
  );
}