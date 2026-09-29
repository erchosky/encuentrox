import { hash } from "bcryptjs";
import {
  ContactClickType,
  ImageModerationStatus,
  ProfileStatus,
  ReportStatus,
  ReviewStatus,
  UserRole,
} from "../lib/generated/prisma/enums";

try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables del entorno.
}

// Imports dinámicos: el cliente de Prisma debe crearse después de cargar .env.
const { prisma } = await import("../lib/db/prisma");
const { recomputeProfileReviewMetrics } = await import("../lib/profiles/metrics");
const { slugify } = await import("../lib/utils");

/** Credenciales solo para desarrollo local (documentadas en el README). */
const DEMO_PASSWORDS = {
  admin: "admin1234",
  advertiser: "demo1234",
  user: "user1234",
} as const;

const APPROVED_PROFILES = 50;
const PENDING_PROFILES = 10;
const REJECTED_PROFILES = 5;

const IMAGE_POOL = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1200&q=80",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1200&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1200&q=80",
  "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=1200&q=80",
  "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=1200&q=80",
];

const CATEGORY_SEEDS = [
  {
    slug: "creadores-adultos",
    name: "Creadores/as +18",
    description: "Presencia digital adulta con revisión editorial y contacto seguro.",
  },
  {
    slug: "masajes-bienestar",
    name: "Masajes y bienestar",
    description: "Profesionales de bienestar no sexual con información pública moderada.",
  },
  {
    slug: "eventos-adultos",
    name: "Eventos +18",
    description: "Eventos y agendas +18 revisados antes de publicarse.",
  },
  {
    slug: "clubs-locales",
    name: "Clubs y locales",
    description: "Clubs y locales +18 con ubicación aproximada y normas visibles.",
  },
  {
    slug: "perfiles-verificados",
    name: "Perfiles verificados",
    description: "Perfiles con validación editorial reforzada, imágenes seguras y reviews moderadas.",
  },
] as const;

const CITY_NEIGHBORHOODS = {
  Madrid: ["Salamanca", "Chamberí", "Centro", "Chamartín", "Plaza Castilla", "Retiro", "Malasaña"],
  Barcelona: ["Eixample", "Gràcia", "Poblenou"],
  Valencia: ["Ruzafa", "El Carmen", "Benimaclet"],
  Sevilla: ["Triana", "Nervión", "Centro"],
  Bilbao: ["Indautxu", "Abando", "Casco Viejo"],
} as const;

const LOCATION_ROTATION = [
  ["Madrid", "Salamanca"],
  ["Madrid", "Chamberí"],
  ["Madrid", "Centro"],
  ["Madrid", "Chamartín"],
  ["Madrid", "Plaza Castilla"],
  ["Madrid", "Retiro"],
  ["Madrid", "Malasaña"],
  ["Barcelona", "Eixample"],
  ["Barcelona", "Gràcia"],
  ["Barcelona", "Poblenou"],
  ["Valencia", "Ruzafa"],
  ["Valencia", "El Carmen"],
  ["Valencia", "Benimaclet"],
  ["Sevilla", "Triana"],
  ["Sevilla", "Nervión"],
  ["Sevilla", "Centro"],
  ["Bilbao", "Indautxu"],
  ["Bilbao", "Abando"],
  ["Bilbao", "Casco Viejo"],
] as const;

const DISPLAY_NAMES = [
  "Alma",
  "Nora",
  "Vega",
  "Mara",
  "Iria",
  "Sira",
  "Lia",
  "Ayla",
  "Naia",
  "Cora",
  "Noa",
  "Dalia",
  "Olivia",
  "Mina",
  "Roma",
  "Eva",
  "Lena",
  "Gaia",
  "Bianca",
  "Clara",
  "Iris",
  "Mia",
  "Elsa",
  "Sofía",
  "Nina",
  "Aina",
  "Julia",
  "Marina",
  "Violeta",
  "Daniela",
  "Carla",
  "Lola",
  "Vera",
  "Amira",
  "Celia",
  "Ariadna",
  "Isabela",
  "Mila",
  "Helena",
  "Aurora",
  "Inés",
  "Greta",
  "Candela",
  "Elena",
  "Noelia",
  "Sara",
  "Aitana",
  "Paula",
  "Berta",
  "Emma",
];

type CategorySlug = (typeof CATEGORY_SEEDS)[number]["slug"];

const CATEGORY_ROTATION: CategorySlug[] = [
  "perfiles-verificados",
  "creadores-adultos",
  "masajes-bienestar",
  "clubs-locales",
  "eventos-adultos",
];

function daysAgo(days: number, hour = 12) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

function profileCopy(categorySlug: CategorySlug, city: string, neighborhood: string) {
  const categoryName = CATEGORY_SEEDS.find((category) => category.slug === categorySlug)?.name ?? "Perfiles";

  switch (categorySlug) {
    case "creadores-adultos":
      return {
        title: `Perfil creativo +18 con agenda digital cuidada en ${neighborhood}`,
        description:
          `Presencia digital para adultos con información editorial clara, contacto seguro y ubicación aproximada en ${neighborhood}, ${city}. ` +
          `La ficha prioriza disponibilidad pública, tags útiles y navegación moderada.`,
        tags: ["creador", "digital", slugify(city), slugify(neighborhood)],
      };
    case "masajes-bienestar":
      return {
        title: `Bienestar con reserva previa y enfoque sereno en ${neighborhood}`,
        description:
          `Perfil de bienestar no sexual con agenda organizada, comunicación respetuosa y datos públicos revisados para ${neighborhood}, ${city}. ` +
          `Se mantiene una presentación clara orientada a confianza y contexto.`,
        tags: ["bienestar", "relax", slugify(city), slugify(neighborhood)],
      };
    case "eventos-adultos":
      return {
        title: `Agenda +18 curada para planes privados en ${neighborhood}`,
        description:
          `Ficha centrada en eventos +18 con acceso moderado, normas visibles y ubicación aproximada en ${neighborhood}, ${city}. ` +
          `La información pública evita detalles sensibles y facilita descubrimiento seguro.`,
        tags: ["eventos", "agenda", slugify(city), slugify(neighborhood)],
      };
    case "clubs-locales":
      return {
        title: `Local +18 con ambiente cuidado y acceso informado en ${neighborhood}`,
        description:
          `Perfil de club o local con identidad visual sólida, contacto público limitado y referencia aproximada en ${neighborhood}, ${city}. ` +
          `La ficha está moderada para ofrecer contexto útil sin exponer direcciones exactas.`,
        tags: ["club", "local", slugify(city), slugify(neighborhood)],
      };
    case "perfiles-verificados":
    default:
      return {
        title: `Perfil verificado con comunicación clara y contexto premium en ${neighborhood}`,
        description:
          `Ficha validada editorialmente dentro de ${categoryName.toLowerCase()} con reviews moderadas, imágenes seguras y ubicación aproximada en ${neighborhood}, ${city}. ` +
          `Se prioriza consistencia visual, datos públicos útiles y una presencia cuidada.`,
        tags: ["verificada", "premium", slugify(city), slugify(neighborhood)],
      };
  }
}

function buildImages(name: string, index: number, status: ProfileStatus) {
  const moderationStatus =
    status === ProfileStatus.APPROVED
      ? ImageModerationStatus.APPROVED
      : status === ProfileStatus.REJECTED
      ? ImageModerationStatus.REJECTED
      : ImageModerationStatus.PENDING;

  const imageCount = status === ProfileStatus.APPROVED ? 2 + (index % 3) : 2;

  return Array.from({ length: imageCount }).map((_, imageIndex) => ({
    url: IMAGE_POOL[(index + imageIndex) % IMAGE_POOL.length],
    alt: `${name} imagen ${imageIndex + 1}`,
    order: imageIndex,
    isPrimary: imageIndex === 0,
    moderationStatus,
  }));
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("El seed demo está deshabilitado en NODE_ENV=production.");
  }

  if (process.env.ALLOW_DESTRUCTIVE_SEED !== "true") {
    throw new Error(
      "El seed reemplaza todos los datos. Repite con ALLOW_DESTRUCTIVE_SEED=true solo contra una base local o desechable."
    );
  }

  const [adminPasswordHash, advertiserPasswordHash, userPasswordHash] = await Promise.all([
    hash(DEMO_PASSWORDS.admin, 10),
    hash(DEMO_PASSWORDS.advertiser, 10),
    hash(DEMO_PASSWORDS.user, 10),
  ]);

  await prisma.featuredPlacement.deleteMany();
  await prisma.boostPackage.deleteMany();
  await prisma.contactClick.deleteMany();
  await prisma.profileView.deleteMany();
  await prisma.moderationLog.deleteMany();
  await prisma.reviewReply.deleteMany();
  await prisma.review.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.report.deleteMany();
  await prisma.profileImage.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.category.deleteMany();
  await prisma.location.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const [admin, advertiser, member, studioAdvertiser] = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@encuentrox.test",
        name: "Admin EncuentroX",
        role: UserRole.ADMIN,
        passwordHash: adminPasswordHash,
      },
    }),
    prisma.user.create({
      data: {
        email: "anunciante@encuentrox.test",
        name: "Cuenta anunciante",
        role: UserRole.ADVERTISER,
        passwordHash: advertiserPasswordHash,
      },
    }),
    prisma.user.create({
      data: {
        email: "usuario@encuentrox.test",
        name: "Usuario demo",
        role: UserRole.USER,
        passwordHash: userPasswordHash,
      },
    }),
    prisma.user.create({
      data: {
        email: "estudio@encuentrox.test",
        name: "Estudio editorial",
        role: UserRole.ADVERTISER,
        passwordHash: advertiserPasswordHash,
      },
    }),
  ]);

  const categories = await Promise.all(
    CATEGORY_SEEDS.map((category) =>
      prisma.category.create({
        data: category,
      })
    )
  );

  const categoryBySlug = Object.fromEntries(categories.map((category) => [category.slug, category]));

  const locationEntries = Object.entries(CITY_NEIGHBORHOODS).flatMap(([city, neighborhoods]) =>
    neighborhoods.map((zone, index) => ({
      country: "España",
      city,
      zone,
      latitude: 40.4 + index * 0.01,
      longitude: -3.7 + index * 0.01,
    }))
  );

  const locations = await Promise.all(
    locationEntries.map((location) =>
      prisma.location.create({
        data: location,
      })
    )
  );

  const locationByKey = Object.fromEntries(
    locations.map((location) => [`${location.city}::${location.zone}`, location])
  );

  const owners = [advertiser, studioAdvertiser, advertiser];
  const totalProfiles = APPROVED_PROFILES + PENDING_PROFILES + REJECTED_PROFILES;
  const createdProfiles = [];

  for (let index = 0; index < totalProfiles; index += 1) {
    const status =
      index < APPROVED_PROFILES
        ? ProfileStatus.APPROVED
        : index < APPROVED_PROFILES + PENDING_PROFILES
        ? ProfileStatus.PENDING
        : ProfileStatus.REJECTED;

    const [city, neighborhood] = LOCATION_ROTATION[index % LOCATION_ROTATION.length];
    const categorySlug = CATEGORY_ROTATION[index % CATEGORY_ROTATION.length];
    const category = categoryBySlug[categorySlug];
    const location = locationByKey[`${city}::${neighborhood}`];
    const name = DISPLAY_NAMES[index % DISPLAY_NAMES.length];
    const owner = owners[index % owners.length];
    const age = 24 + (index % 13);
    const { title, description, tags } = profileCopy(categorySlug, city, neighborhood);
    const slug = `${slugify(`${name}-${city}-${neighborhood}`)}-${index + 1}`;
    const isApproved = status === ProfileStatus.APPROVED;
    const isVerified = categorySlug === "perfiles-verificados" || index % 4 === 0;
    const isFeatured = isApproved && index % 5 === 0;
    const publishedAt = isApproved ? daysAgo(index % 12, 11 + (index % 6)) : null;
    const lastActiveAt = daysAgo(index % 5, 17);

    const profile = await prisma.profile.create({
      data: {
        ownerId: owner.id,
        slug,
        displayName: name,
        age,
        title,
        description,
        status,
        isVerified,
        isFeatured,
        ratingAverage: 0,
        reviewCount: 0,
        contactWhatsapp: `+3460000${String(index + 1).padStart(4, "0")}`,
        contactPhone: `+3491000${String(index + 1).padStart(4, "0")}`,
        contactEmail: `${slug}@encuentrox.test`,
        publishedAt,
        lastActiveAt,
        rejectedReason:
          status === ProfileStatus.REJECTED
            ? "La ficha necesita revisar el copy público y ajustar imágenes antes de un nuevo envío."
            : null,
        moderationNotes:
          status === ProfileStatus.PENDING
            ? "Pendiente de revisión editorial de imágenes y texto."
            : status === ProfileStatus.REJECTED
            ? "Requiere correcciones para volver a moderación."
            : null,
        categoryId: category.id,
        locationId: location.id,
        tags: [...new Set([...tags, index % 2 === 0 ? "agenda" : "reviews"])],
        images: {
          create: buildImages(name, index, status),
        },
      },
    });

    createdProfiles.push(profile);
  }

  const approvedProfiles = createdProfiles.filter((profile) => profile.status === ProfileStatus.APPROVED);
  const pendingProfiles = createdProfiles.filter((profile) => profile.status === ProfileStatus.PENDING);
  const rejectedProfiles = createdProfiles.filter((profile) => profile.status === ProfileStatus.REJECTED);

  const approvedReviews = [];
  const pendingReviews = [];

  for (let index = 0; index < approvedProfiles.length; index += 1) {
    const profile = approvedProfiles[index];
    const shouldHaveReviews = index < 36;
    const shouldHaveTwoReviews = index < 14;
    const reviewAuthors = [member.id, admin.id];

    if (!shouldHaveReviews) {
      continue;
    }

    for (let reviewIndex = 0; reviewIndex < (shouldHaveTwoReviews ? 2 : 1); reviewIndex += 1) {
      const rating = 4 + ((index + reviewIndex) % 2);
      const review = await prisma.review.create({
        data: {
          profileId: profile.id,
          authorId: reviewAuthors[reviewIndex % reviewAuthors.length],
          rating,
          title:
            reviewIndex === 0
              ? "Perfil bien presentado"
              : "Buena consistencia entre ficha y contexto",
          content:
            reviewIndex === 0
              ? "La ficha pública era clara, ordenada y fácil de revisar."
              : "La información visible estaba al día y transmitía confianza.",
          status: ReviewStatus.APPROVED,
          reply:
            reviewIndex === 0 && index % 3 !== 2
              ? {
                  create: {
                    profileOwnerId: profile.ownerId,
                    content: "Gracias. Mantengo el perfil actualizado con cambios reales y revisión editorial.",
                  },
                }
              : undefined,
        },
      });

      approvedReviews.push(review);
    }

    if (index < 18) {
      const pendingReview = await prisma.review.create({
        data: {
          profileId: profile.id,
          authorId: member.id,
          rating: 4,
          title: "Pendiente de moderación",
          content: "Comentario enviado para revisión antes de mostrarse en público.",
          status: ReviewStatus.PENDING,
        },
      });

      pendingReviews.push(pendingReview);
    }
  }

  for (const profile of approvedProfiles) {
    await recomputeProfileReviewMetrics(profile.id);
  }

  await prisma.profileView.createMany({
    data: approvedProfiles.flatMap((profile, index) =>
      Array.from({ length: 8 + (index % 9) }).map((_, viewIndex) => ({
        profileId: profile.id,
        ipHash: `seed-view-${index}-${viewIndex}`,
        userAgent: "seed-script",
        createdAt: daysAgo(index % 10, 10 + (viewIndex % 8)),
      }))
    ),
  });

  await prisma.contactClick.createMany({
    data: approvedProfiles.flatMap((profile, index) => {
      const clicks: Array<{
        profileId: string;
        type: ContactClickType;
        ipHash: string;
        createdAt: Date;
      }> = [
        {
          profileId: profile.id,
          type: ContactClickType.WHATSAPP,
          ipHash: `seed-wa-${index}`,
          createdAt: daysAgo(index % 7, 15),
        },
      ];

      if (index % 2 === 0) {
        clicks.push({
          profileId: profile.id,
          type: ContactClickType.PHONE,
          ipHash: `seed-ph-${index}`,
          createdAt: daysAgo(index % 6, 16),
        });
      }

      if (index % 3 === 0) {
        clicks.push({
          profileId: profile.id,
          type: ContactClickType.EMAIL,
          ipHash: `seed-em-${index}`,
          createdAt: daysAgo(index % 5, 18),
        });
      }

      return clicks;
    }),
  });

  await prisma.favorite.createMany({
    data: approvedProfiles.slice(0, 10).map((profile) => ({
      userId: member.id,
      profileId: profile.id,
    })),
    skipDuplicates: true,
  });

  const openProfileReport = await prisma.report.create({
    data: {
      profileId: approvedProfiles[4]?.id,
      reporterId: member.id,
      reason: "Información desactualizada",
      details: "La ficha necesita una revisión editorial de agenda y contacto público.",
      status: ReportStatus.OPEN,
    },
  });

  const openReviewReport = await prisma.report.create({
    data: {
      reviewId: approvedReviews[1]?.id,
      reporterId: member.id,
      reason: "Review poco clara",
      details: "Se solicita revisar el contexto y claridad de la review.",
      status: ReportStatus.OPEN,
    },
  });

  await prisma.report.create({
    data: {
      profileId: approvedProfiles[9]?.id,
      reporterId: admin.id,
      reason: "Cierre editorial",
      details: "Caso cerrado tras comprobar que la ficha cumple las normas actuales.",
      status: ReportStatus.RESOLVED,
    },
  });

  const moderationLogEntries = [
    ...approvedProfiles.slice(0, 8).map((profile) => ({
      profileId: profile.id,
      adminId: admin.id,
      action: "APPROVED",
      reason: "Perfil aprobado tras revisión editorial.",
    })),
    ...pendingProfiles.map((profile) => ({
      profileId: profile.id,
      adminId: admin.id,
      action: "PENDING_REVIEW",
      reason: "En cola de revisión de copy e imágenes.",
    })),
    ...rejectedProfiles.map((profile) => ({
      profileId: profile.id,
      adminId: admin.id,
      action: "REJECTED",
      reason: profile.rejectedReason ?? "Falta corregir datos públicos antes de reenviar.",
    })),
    ...approvedReviews.slice(0, 8).map((review) => ({
      reviewId: review.id,
      adminId: admin.id,
      action: "APPROVED_REVIEW",
      reason: "Review aprobada para confianza pública.",
    })),
    ...pendingReviews.slice(0, 6).map((review) => ({
      reviewId: review.id,
      adminId: admin.id,
      action: "PENDING_REVIEW",
      reason: "Pendiente de moderación editorial.",
    })),
    {
      reportId: openProfileReport.id,
      adminId: admin.id,
      action: "OPEN_REPORT",
      reason: "Reporte de perfil abierto para revisión.",
    },
    {
      reportId: openReviewReport.id,
      adminId: admin.id,
      action: "OPEN_REPORT",
      reason: "Reporte de review abierto para revisión.",
    },
    ...approvedProfiles.filter((profile) => profile.isFeatured).slice(0, 6).map((profile) => ({
      profileId: profile.id,
      adminId: admin.id,
      action: "FEATURED_ON",
      reason: "Visibilidad destacada activada por curación editorial.",
    })),
  ];

  await prisma.moderationLog.createMany({
    data: moderationLogEntries,
  });

  console.log(
    `Seed completado: ${approvedProfiles.length} aprobados, ${pendingProfiles.length} pendientes, ${rejectedProfiles.length} rechazados`
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
