export type ProfileCardData = {
  id: string;
  slug: string;
  displayName: string;
  age: number;
  title: string;
  description: string;
  city: string;
  neighborhood: string;
  category: string;
  categorySlug: string;
  image: string;
  isVerified: boolean;
  isFeatured: boolean;
  rating: number;
  reviewsCount: number;
  viewCount: number;
  contactClickCount: number;
  hasImages: boolean;
  hasReviews: boolean;
  respondsToReviews: boolean;
  galleryComplete: boolean;
  isNew: boolean;
  tags: string[];
  createdAt: string;
  publishedAt: string | null;
  lastActiveAt: string | null;
};

export type ProfileReviewData = {
  id: string;
  rating: number;
  title: string | null;
  content: string;
  authorName: string;
  createdAt: string;
  reply: {
    content: string;
    createdAt: string;
  } | null;
};

export type ProfileDetailData = ProfileCardData & {
  images: Array<{ url: string; alt: string }>;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  latitude: number | null;
  longitude: number | null;
  reviews: ProfileReviewData[];
};

export type CategoryCount = { slug: string; name: string; count: number };
export type CityCount = { city: string; count: number };
export type NeighborhoodCount = { city: string; neighborhood: string; count: number };

export type SearchMetadata = {
  categories: Array<{ slug: string; name: string }>;
  cities: string[];
  neighborhoodsByCity: Record<string, string[]>;
  popularCategories: CategoryCount[];
  popularCities: CityCount[];
  popularNeighborhoods: NeighborhoodCount[];
};

export type HomePageSections = {
  featuredMadrid: ProfileCardData[];
  bestRated: ProfileCardData[];
  newThisWeek: ProfileCardData[];
  verified: ProfileCardData[];
  withReviews: ProfileCardData[];
  byNeighborhood: Array<{ city: string; neighborhood: string; profiles: ProfileCardData[] }>;
  byCategory: CategoryCount[];
};
