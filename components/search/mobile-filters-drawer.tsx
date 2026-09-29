"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Filters } from "@/components/search/filters";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type SearchParams = Record<string, string | string[] | undefined>;

type MobileFiltersDrawerProps = {
  searchParams?: SearchParams;
  categories: Array<{
    slug: string;
    name: string;
  }>;
  cities: string[];
  neighborhoodsByCity: Record<string, string[]>;
  resultsCount: number;
};

export function MobileFiltersDrawer({
  searchParams,
  categories,
  cities,
  neighborhoodsByCity,
  resultsCount,
}: MobileFiltersDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" className="w-full justify-between lg:hidden" onClick={() => setIsOpen(true)}>
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
        </span>
        <span className="text-xs text-white/60">{resultsCount} resultados</span>
      </Button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 bg-black/70 lg:hidden" onClick={() => setIsOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] rounded-t-[2rem] border border-border bg-background p-4 shadow-premium" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">Filtros</p>
                <p className="text-xs text-white/55">{resultsCount} resultados con la selección actual</p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Card className="max-h-[calc(85vh-5rem)] overflow-y-auto p-4">
              <Filters
                searchParams={searchParams}
                categories={categories}
                cities={cities}
                neighborhoodsByCity={neighborhoodsByCity}
              />
            </Card>
          </div>
        </div>
      ) : null}
    </>
  );
}
