import Link from "next/link";
import type { CategoryCount } from "@/lib/profiles/types";

export function CategoryGrid({ categories }: { categories: CategoryCount[] }) {
  return (
  <section className="container-page py-4 pb-10">
    <div className="mb-5">
      <h2 className="text-2xl font-black md:text-3xl">Explorar por categorías</h2>
      <p className="mt-1 text-sm text-muted">
        Enlaces internos para seguir navegando por los verticales con más perfiles aprobados.
      </p>
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={`/categorias/${category.slug}`}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.05]"
        >
          <p className="text-xs font-semibold  text-muted">Categoría</p>
          <h3 className="mt-2 text-xl font-bold">{category.name}</h3>
          <p className="mt-2 text-sm text-muted">{category.count} perfiles aprobados</p>
          <p className="mt-4 text-sm font-semibold text-secondary">Ver categoría</p>
        </Link>
      ))}
    </div>
  </section>
  );
}
