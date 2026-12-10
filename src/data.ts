import serviceAssetData from "./content/service-assets.json";

export interface WordPressRecord {
  id: number;
  slug: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string };
  featured_media?: number;
  featuredImage?: {
    source_url: string;
    alt_text: string;
    media_details?: { width?: number; height?: number };
  };
}

export interface ServiceAsset {
  slug: string;
  title: string;
  alt: string;
  thumb: string;
  medium: string;
  large: string;
  introHtml: string;
  srcSet?: string;
}

export const serviceAssets = serviceAssetData as ServiceAsset[];

export interface ServiceLink {
  slug: string;
  title: string;
  cardTitle?: string;
}

export const services: ServiceLink[] = [
  { slug: "general-pest-control", title: "General Pest Control" },
  { slug: "rodent-control", title: "Rodent Control" },
  { slug: "wood-borer-treatment", title: "Wood Borer Treatment" },
  { slug: "ant-control-services", title: "Ant Control" },
  { slug: "cockroach-control-services", title: "Cockroach Control" },
  { slug: "fly-control-services", title: "Fly Control" },
  { slug: "lizard-control-services", title: "Lizard Control" },
  {
    slug: "fumigation-pest-control-services",
    title: "Fumigation Pest Control Services",
    cardTitle: "Fumigation Control",
  },
  { slug: "mosquito-control-services", title: "Mosquito Control Services" },
  { slug: "termite-control", title: "Termite Control" },
];

export const primaryNavigation = [
  { label: "Home", to: "/" },
  { label: "Certificate", to: "/certificate/" },
  { label: "About Us", to: "/about-2/" },
  { label: "Contact Us", to: "/contact-2/" },
];

export const footerNavigation = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services-2/" },
  { label: "Contact Us", to: "/contact-2/" },
  { label: "About Us", to: "/about-2/" },
];

export const business = {
  email: "ecoshieldpestcontrol009@gmail.com",
  phone: "+917000082396",
  displayedPhone: "(+91)7000082396",
  branches: [
    {
      name: "INDORE BRANCH (MAIN BRANCH)",
      address: "Block No. A09/ 302, Palash Parisar-1 Rau Indore 453331 MP",
      map: "https://maps.google.com/maps?q=INDORE%20BRANCH%20%28MAIN%20BRANCH%29%20Block%20No.%20A09%2F%20302%2C%20Palash%20Parisar-1%20Rau%20Indore%20453331%20MP&t=m&z=9&output=embed&iwloc=near",
    },
    {
      name: "BHOPAL BRANCH",
      address: "D-3/349, Danish Nagar, Bagh Mugaliya, Bhopal 462026 MP",
      map: "https://maps.google.com/maps?q=BHOPAL%20BRANCH%20D-3%2F349%2C%20Danish%20Nagar%2C%20Bagh%20Mugaliya%2C%20Bhopal%20462026%20MP&t=m&z=10&output=embed&iwloc=near",
    },
  ],
  businessHours: [
    "Monday – 11.00 – 09.00",
    "Tuesday : 11.00 – 09.00",
    "Wednesday : 11.00 – 09.00",
    "Thursday : 11.00 – 09.00",
    "Friday : 11.00 – 09.00",
    "Saturday : 11.00 – 09.00",
    "Sunday : Closed",
  ],
};

export const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/14wmfBEdtH6/",
  },
  {
    label: "WhatsApp",
    href: `https://api.whatsapp.com/send?phone=${business.phone.slice(1)}`,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ecoshield_pestcontrol009?utm_source=qr&dlrf=MTZtaDU2NmZ3MW1oaw==",
  },
];

const articleLoaders: Record<string, () => Promise<WordPressRecord>> = {
  "general-pest-control": () =>
    import("./content/articles/general-pest-control.json").then(
      (module) => module.default,
    ),
  "termite-control": () =>
    import("./content/articles/termite-control.json").then(
      (module) => module.default,
    ),
  "mosquito-control-services": () =>
    import("./content/articles/mosquito-control-services.json").then(
      (module) => module.default,
    ),
  "lizard-control-services": () =>
    import("./content/articles/lizard-control-services.json").then(
      (module) => module.default,
    ),
  "fumigation-pest-control-services": () =>
    import("./content/articles/fumigation-pest-control-services.json").then(
      (module) => module.default,
    ),
  "fly-control-services": () =>
    import("./content/articles/fly-control-services.json").then(
      (module) => module.default,
    ),
  "cockroach-control-services": () =>
    import("./content/articles/cockroach-control-services.json").then(
      (module) => module.default,
    ),
  "ant-control-services": () =>
    import("./content/articles/ant-control-services.json").then(
      (module) => module.default,
    ),
  "wood-borer-treatment": () =>
    import("./content/articles/wood-borer-treatment.json").then(
      (module) => module.default,
    ),
  "rodent-control": () =>
    import("./content/articles/rodent-control.json").then(
      (module) => module.default,
    ),
};

const pageLoaders: Record<string, () => Promise<WordPressRecord>> = {
  home: () =>
    import("./content/home.json").then((module) => module.default),
  about: () =>
    import("./content/about.json").then((module) => module.default),
  services: () =>
    import("./content/services.json").then((module) => module.default),
  certificate: () =>
    import("./content/certificate.json").then((module) => module.default),
  contact: () =>
    import("./content/contact.json").then((module) => module.default),
};

export function loadContent(key: string): Promise<WordPressRecord> {
  const loader = pageLoaders[key] || articleLoaders[key];
  if (!loader) {
    return Promise.reject(new Error(`Unknown content key: ${key}`));
  }
  return loader();
}

export function serviceImageSrcSet(slug: string): string {
  const asset = serviceAssets.find((item) => item.slug === slug);
  if (!asset) return "";
  return Array.from(new Set([asset.thumb, asset.medium, asset.large]))
    .map((url) => {
      const width = url.match(/-(\d+)x\d+\.[a-z0-9]+(?:\?.*)?$/i)?.[1];
      return width ? `${url} ${width}w` : "";
    })
    .filter(Boolean)
    .join(", ");
}

export const logoUrl =
  "https://ecoshieldpestcontrol.net/wp-content/uploads/2026/10/cropped-EcoShield-Pest-Control-Horizontal-Logo-300x93.png";
