import { CalendarDays, Star } from "lucide-react";
import { ReportForm } from "@/components/profile/report-form";
import type { ProfileReviewData } from "@/lib/profiles/types";

const reviewDateFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" });

export function ReviewList({ reviews }: { reviews: ProfileReviewData[] }) {
  if (reviews.length === 0) {
    return <p className="mt-5 text-sm text-white/60">Todavía no hay reviews públicas para este perfil.</p>;
  }

  return (
    <ul className="mt-5 space-y-4">
      {reviews.map((review) => (
        <li key={review.id} className="rounded-[1.6rem] border border-white/10 bg-white/[0.03] p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-sm font-semibold">
                  <Star className="h-4 w-4 fill-gold text-gold" aria-hidden />
                  <span className="sr-only">Puntuación: </span>
                  {review.rating}/5
                </span>
                {review.title ? <p className="font-semibold text-white/90">{review.title}</p> : null}
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/42">{review.authorName}</p>
            </div>
            <p className="flex items-center gap-2 text-xs text-white/45">
              <CalendarDays className="h-4 w-4" aria-hidden />
              <time dateTime={review.createdAt}>{reviewDateFormat.format(new Date(review.createdAt))}</time>
            </p>
          </div>

          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-white/72">{review.content}</p>

          {review.reply ? (
            <div className="mt-4 rounded-[1.3rem] border border-primary/20 bg-primary/10 p-4">
              <p className="text-sm font-semibold text-white">Respuesta del perfil</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-white/68">{review.reply.content}</p>
            </div>
          ) : null}

          <div className="mt-4">
            <ReportForm reviewId={review.id} buttonLabel="Reportar review" />
          </div>
        </li>
      ))}
    </ul>
  );
}
