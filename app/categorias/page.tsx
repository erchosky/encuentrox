import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { getCategoriesIndexData } from "@/lib/profiles/catalog";

export const metadata: Metadata = {
  title: "Categorías | EncuentroX",
  description: "Explora perfiles aprobados por categoría.",
};

export default async function CategoriesPage() {
  const categories = await getCategoriesIndexData();

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <p className="text-sm text-muted">Navegación por categorías</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">Categorías</h1>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <Card key={category.slug} className="p-5">
            <h2 className="text-xl font-bold">{category.name}</h2>
            <p className="mt-1 text-sm text-white/60">{category.count} perfiles aprobados</p>
            <div className="mt-4">
              <Link href={`/categorias/${category.slug}`} className="text-sm font-semibold text-primary">
                Ver categoría
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
