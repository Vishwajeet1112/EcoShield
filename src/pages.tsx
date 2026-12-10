import {
  ArrowRight,
  ChevronRight,
  Leaf,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  business,
  serviceAssets,
  serviceImageSrcSet,
  services,
  WordPressRecord,
} from "./data";
import {
  ContentLoading,
  Reveal,
  SafeContent,
  SectionHeading,
  ServiceCard,
  useContentRecord,
} from "./components";

interface ImageItem {
  src: string;
  alt: string;
  title?: string;
  fullSrc?: string;
  srcSet?: string;
  sizes?: string;
}

function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

function markupOf(element: Element | null): string {
  return element?.outerHTML || "";
}

function plainText(element: Element | null): string {
  return element?.textContent?.replace(/\s+/g, " ").trim() || "";
}

function imagesIn(html: string): ImageItem[] {
  return Array.from(parseHtml(html).querySelectorAll("img")).map((image) => ({
    src: image.getAttribute("src") || "",
    alt: image.getAttribute("alt") || "",
    title: image.getAttribute("title") || undefined,
    fullSrc: image.closest("a")?.getAttribute("href") || undefined,
    srcSet: image.getAttribute("srcset") || undefined,
    sizes: image.getAttribute("sizes") || undefined,
  }));
}

function afterHeading(
  document: Document,
  headingText: string,
  selector: string,
): Element[] {
  const heading = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).find(
    (item) => plainText(item) === headingText,
  );
  if (!heading) return [];
  return Array.from(document.querySelectorAll(selector)).filter(
    (item) =>
      Boolean(
        heading.compareDocumentPosition(item) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
  );
}

function serviceDescription(
  directoryRecord: WordPressRecord,
  serviceSlug: string,
  serviceTitle: string,
): string {
  const directory = parseHtml(directoryRecord.content.rendered);
  const heading = Array.from(
    directory.querySelectorAll("h1,h2,h3,h4,h5,h6"),
  ).find((item) => {
    const text = plainText(item);
    return text === serviceTitle || text === services.find((s) => s.slug === serviceSlug)?.cardTitle;
  });
  if (heading) {
    const paragraph = Array.from(directory.querySelectorAll("p")).find(
      (item) =>
        Boolean(
          heading.compareDocumentPosition(item) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
    );
    if (paragraph) return paragraph.outerHTML;
  }

  const asset = serviceAssets.find((item) => item.slug === serviceSlug);
  return asset?.introHtml || "";
}

function serviceImage(serviceSlug: string): string {
  return (
    serviceAssets.find((item) => item.slug === serviceSlug)?.thumb || ""
  );
}

function SiteMapCards() {
  return (
    <div className="location-grid">
      {business.branches.map((branch) => (
        <div className="location-card" key={branch.name}>
          <div className="location-title">
            <span className="location-icon">
              <MapPin size={18} aria-hidden="true" />
            </span>
            <div>
              <span className="eyebrow">{branch.name}</span>
              <p>{branch.address}</p>
            </div>
          </div>
          <iframe
            src={branch.map}
            title={branch.name}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ))}
    </div>
  );
}

const testimonials = [
  {
    rating: "4",
    quote:
      "Your sevice is amazing now my house is bug free and my children feel more comfortable.",
    name: "Subham Kumar",
  },
  {
    rating: "5",
    quote: "Best pest services it was easy highly reccomandate",
    name: "Ajay Thakur",
  },
  {
    rating: "4.5",
    quote: "Nice and easy services also budget-friendly.",
    name: "Tarun",
  },
];

export function HomePage() {
  const content = useContentRecord("home");
  const homeDocument = useMemo(
    () => (content.record ? parseHtml(content.record.content.rendered) : null),
    [content.record],
  );
  const homeImages = useMemo(
    () => (content.record ? imagesIn(content.record.content.rendered) : []),
    [content.record],
  );
  if (!content.record || !homeDocument) {
    return <ContentLoading error={content.error} onRetry={content.retry} />;
  }
  const heroHeading = homeDocument.querySelector("h1");
  const heroParagraphs = Array.from(homeDocument.querySelectorAll("p")).slice(0, 3);
  const heroImage = homeImages[0];
  const serviceHeading = "Our Services";
  const serviceIntro = afterHeading(homeDocument, serviceHeading, "p").slice(0, 2);
  const serviceTitles = Array.from(homeDocument.querySelectorAll("h5")).slice(0, 8);
  const aboutImage =
    homeImages.find((image) => image.alt.toLowerCase().includes("s2vo")) ||
    homeImages[9];
  const aboutList = afterHeading(homeDocument, "About Us", "ul")[0];
  const workImages = afterHeading(homeDocument, "See Our Work!", "img")
    .slice(0, 4)
    .map((image) => ({
      src: image.getAttribute("src") || "",
      alt: image.getAttribute("alt") || "",
      title: image.getAttribute("title") || "",
      fullSrc: image.closest("a")?.getAttribute("href") || undefined,
      srcSet: image.getAttribute("srcset") || undefined,
      sizes: image.getAttribute("sizes") || undefined,
    }));

  return (
    <>
      <section className="hero-section" id="top">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-mark">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>EcoShield Pest Control</span>
            </div>
            {heroHeading && (
              <SafeContent html={markupOf(heroHeading)} />
            )}
            <div className="hero-paragraphs">
              {heroParagraphs.map((paragraph, index) => (
                <SafeContent html={paragraph.outerHTML} key={index} />
              ))}
            </div>
            <div className="hero-actions">
              <a className="button button-primary" href={`tel:${business.phone}`}>
                <Phone size={17} aria-hidden="true" />
                <span>CALL US ON 7000082396</span>
              </a>
              <a className="text-link" href="#home-services">
                Our Services <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="hero-visual">
            {heroImage && (
              <img
                src={heroImage.src}
                srcSet={heroImage.srcSet}
                sizes={heroImage.sizes}
                alt={heroImage.alt}
                loading="eager"
                decoding="async"
              />
            )}
            <div className="hero-image-note">
              <span className="hero-note-icon">
                <Leaf size={17} aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>Residential</span>
          <i />
          <span>Commercial</span>
          <i />
          <span>Industrial</span>
          <i />
          <span>Institutional</span>
        </div>
      </section>

      <section className="section services-section" id="home-services">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="Our Services"
              title={serviceHeading}
              centered
            />
            <div className="section-intro">
              {serviceIntro.map((paragraph, index) => (
                <SafeContent html={paragraph.outerHTML} key={index} />
              ))}
            </div>
          </Reveal>
          <div className="service-grid home-service-grid">
            {serviceTitles.map((heading, index) => {
              const service = services.find(
                (item) =>
                  item.title === plainText(heading) ||
                  item.cardTitle === plainText(heading),
              );
              if (!service) return null;
              const cardImage = homeImages[index + 1];
              return (
                <ServiceCard
                  key={service.slug}
                  title={plainText(heading)}
                  image={cardImage?.src || serviceImage(service.slug)}
                  imageSrcSet={
                    cardImage?.srcSet || serviceImageSrcSet(service.slug)
                  }
                  to={`/${service.slug}/`}
                  index={index}
                />
              );
            })}
          </div>
          <div className="section-action">
            <Link className="button button-outline" to="/services-2/">
              <span>Our Services</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section about-section">
        <div className="container about-grid">
          <Reveal className="about-visual">
            {aboutImage && (
              <img
                src={aboutImage.src}
                srcSet={aboutImage.srcSet}
                sizes={aboutImage.sizes}
                alt={aboutImage.alt}
                loading="lazy"
                decoding="async"
              />
            )}
            <div className="about-image-badge">
              <ShieldCheck size={20} aria-hidden="true" />
            </div>
          </Reveal>
          <Reveal className="about-copy">
            <span className="eyebrow">
              <Leaf size={14} aria-hidden="true" />
              About Us
            </span>
            <h2>About Us</h2>
            <p className="about-lead">Why Choose EcoShield Pest Control?</p>
            {aboutList && (
              <SafeContent html={aboutList.outerHTML} />
            )}
            <Link className="button button-primary" to="/contact-2/">
              <span>Book Appointmnet</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section gallery-section">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="See Our Work!"
              title="See Our Work!"
              centered
            />
          </Reveal>
          <ImageGallery images={workImages} />
        </div>
      </section>

      <section className="section testimonials-section">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="Our Clients Speak!"
              title="Our Clients Speak!"
              description="Take a look at what our clients have to say about our work and dedication that keeps them coming back for more."
              centered
            />
          </Reveal>
          <div className="testimonial-grid">
            {testimonials.map((testimonial, index) => (
              <Reveal
                className="testimonial-wrap"
                key={testimonial.name}
                delay={index * 0.06}
              >
                <article className="testimonial-card">
                  <div className="testimonial-topline">
                    <span className="quote-mark">“</span>
                    <span
                      className="stars"
                      aria-label={`Rated ${testimonial.rating} out of 5`}
                    >
                      {Array.from({ length: 5 }, (_, starIndex) => (
                        <span
                          className={`testimonial-star ${
                            starIndex + 1 <= Number(testimonial.rating)
                              ? "testimonial-star-filled"
                              : starIndex < Number(testimonial.rating)
                                ? "testimonial-star-half"
                                : ""
                          }`}
                          key={starIndex}
                          aria-hidden="true"
                        >
                          <Star size={15} />
                        </span>
                      ))}
                    </span>
                  </div>
                  <p>{testimonial.quote}</p>
                  <div className="testimonial-person">
                    <span className="avatar">{testimonial.name[0]}</span>
                    <div>
                      <strong>{testimonial.name}</strong>
                      <span>Rated {testimonial.rating} out of 5</span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-banner">
        <div className="container contact-banner-inner">
          <div className="contact-banner-icon">
            <Phone size={24} aria-hidden="true" />
          </div>
          <div>
            <span className="eyebrow">Call For Bookings and Appointments</span>
            <h2>Call For Bookings and Appointments</h2>
            <p>Give us a call for all the details and book your appointment for email us.</p>
          </div>
          <a className="button button-light" href={`tel:${business.phone}`}>
            <span>{business.displayedPhone}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="section locations-section">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="Address"
              title="Address"
              centered
            />
          </Reveal>
          <SiteMapCards />
        </div>
      </section>
    </>
  );
}

function ImageGallery({ images }: { images: ImageItem[] }) {
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);

  useEffect(() => {
    if (!selectedImage) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedImage(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedImage]);

  return (
    <div className="gallery-shell">
      <div className="image-gallery">
        {images.map((image, index) => (
          <Reveal
            className={`gallery-item gallery-item-${index + 1}`}
            key={image.src}
            delay={index * 0.04}
          >
            <button
              className="gallery-image-button"
              type="button"
              onClick={() => setSelectedImage(image)}
              aria-label={image.alt || "Open image"}
            >
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.sizes}
                alt={image.alt}
                loading="lazy"
                decoding="async"
              />
              <span className="gallery-image-overlay">
                <span>{image.title || image.alt}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </span>
            </button>
          </Reveal>
        ))}
      </div>
      {selectedImage && (
            <div
            className="lightbox"
            onClick={() => setSelectedImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.alt || "Image preview"}
          >
            <button
              type="button"
              className="lightbox-close"
              aria-label="Close image preview"
              onClick={() => setSelectedImage(null)}
            >
              <X size={24} />
            </button>
            <img
              src={selectedImage.fullSrc || selectedImage.src}
              alt={selectedImage.alt}
              onClick={(event) => event.stopPropagation()}
            />
          </div>
      )}
    </div>
  );
}

export function AboutPage() {
  const content = useContentRecord("about");
  if (!content.record) {
    return <ContentLoading error={content.error} onRetry={content.retry} />;
  }
  const about = content.record;
  return (
    <PageFrame title={about.title.rendered} className="about-page">
      <div className="container about-page-grid">
        <div className="about-page-image">
          <img
            src="https://ecoshieldpestcontrol.net/wp-content/uploads/2026/10/Gemini_Generated_Image_s2vof4s2vof4s2vo.png"
            alt="gemini generated image s2vof4s2vof4s2vo"
            loading="lazy"
            decoding="async"
          />
        </div>
        <article className="article-content">
          <SafeContent
            html={about.content.rendered}
            titleToRemove={about.title.rendered}
          />
        </article>
      </div>
    </PageFrame>
  );
}

export function ServicesPage() {
  const content = useContentRecord("services");
  if (!content.record) {
    return <ContentLoading error={content.error} onRetry={content.retry} />;
  }
  const page = content.record;
  return (
    <PageFrame title={page.title.rendered} className="services-page">
      <div className="container services-page-content">
        <div className="services-page-intro">
          <SectionHeading
            eyebrow="Our Services"
            title="Our Services"
            centered
          />
        </div>
        <div className="service-grid service-directory-grid">
          {services.map((service, index) => {
            const description = serviceDescription(
              page,
              service.slug,
              service.title,
            );
            return (
              <ServiceCard
                key={service.slug}
                title={service.cardTitle || service.title}
                description={<SafeContent html={description} />}
                image={serviceImage(service.slug)}
                imageSrcSet={serviceImageSrcSet(service.slug)}
                to={`/${service.slug}/`}
                index={index}
              />
            );
          })}
        </div>
        <div className="query-panel">
          <div className="query-panel-icon">
            <ShieldCheck size={23} aria-hidden="true" />
          </div>
          <div>
            <h2>Have Other Queries?</h2>
            <p>Is there anything else you need help with? Just get in touch with us.</p>
          </div>
          <Link className="button button-light" to="/contact-2/">
            <span>Book Now</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="services-booking">
          <h2>Call For Bookings and Appointments</h2>
          <a className="button button-primary" href={`tel:${business.phone}`}>
            +91(7000082396)
          </a>
        </div>
      </div>
    </PageFrame>
  );
}

export function ContactPage() {
  const content = useContentRecord("contact");
  if (!content.record) {
    return <ContentLoading error={content.error} onRetry={content.retry} />;
  }
  const page = content.record;
  return (
    <PageFrame title={page.title.rendered} className="contact-page">
      <div className="container contact-page-layout">
        <div className="contact-intro">
          <div className="contact-intro-heading">
            <span className="eyebrow">
              <MapPin size={14} aria-hidden="true" />
              Contact Us
            </span>
            <h2>Contact Us For More</h2>
          </div>
          <div className="contact-original">
            <SafeContent
              html={page.content.rendered}
              titleToRemove={page.title.rendered}
              omitIframes
            />
          </div>
          <div className="contact-direct-links">
            <a href={`tel:${business.phone}`}>
              <Phone size={17} aria-hidden="true" />
              <span>{business.displayedPhone}</span>
            </a>
            <a href={`mailto:${business.email}`}>
              <span>{business.email}</span>
            </a>
          </div>
        </div>
        <div className="contact-map-panel">
          <div className="contact-map-heading">
            <span className="eyebrow">Address</span>
            <h2>Address</h2>
          </div>
          <SiteMapCards />
        </div>
      </div>
    </PageFrame>
  );
}

export function CertificatePage() {
  const content = useContentRecord("certificate");
  const images = useMemo(
    () => (content.record ? imagesIn(content.record.content.rendered) : []),
    [content.record],
  );
  if (!content.record) {
    return <ContentLoading error={content.error} onRetry={content.retry} />;
  }
  const page = content.record;
  return (
    <PageFrame title={page.title.rendered} className="certificate-page">
      <div className="container certificate-content">
        <ImageGallery images={images} />
      </div>
    </PageFrame>
  );
}

export function ServiceDetailPage() {
  const { slug = "" } = useParams();
  const content = useContentRecord(slug);
  if (!services.some((service) => service.slug === slug)) {
    return <NotFoundPage />;
  }
  if (!content.record) {
    return <ContentLoading error={content.error} onRetry={content.retry} />;
  }
  const post = content.record;

  const heroImage =
    serviceAssets.find((asset) => asset.slug === slug)?.large ||
    serviceImage(slug);
  return (
    <article className="service-detail-page">
      <section className="detail-hero">
        <div className="container detail-hero-grid">
          <div className="detail-hero-copy">
            <Link className="back-link" to="/services-2/">
              <ChevronRight size={15} aria-hidden="true" />
              Services
            </Link>
            <h1>{post.title.rendered}</h1>
            <div className="post-meta">
              <a href={`/${post.slug}/#respond`}>Leave a Comment</a>
              <span>/</span>
              <a href="https://ecoshieldpestcontrol.net/category/uncategorized/">
                Uncategorized
              </a>
              <span>/</span>
              <span>By admin</span>
            </div>
            <a className="button button-primary" href={`tel:${business.phone}`}>
              <Phone size={16} aria-hidden="true" />
              <span>CALL US ON 7000082396</span>
            </a>
          </div>
          {heroImage && (
            <div className="detail-hero-image">
              <img
                src={heroImage}
                alt={
                  serviceAssets.find((asset) => asset.slug === slug)?.alt ||
                  post.title.rendered
                }
                loading="eager"
                decoding="async"
              />
            </div>
          )}
        </div>
      </section>
      <div className="container detail-layout">
        <article className="article-content service-article">
          <SafeContent html={post.content.rendered} />
        </article>
        <aside className="article-aside">
          <div className="aside-card">
            <span className="aside-icon">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <h2>Call For Bookings and Appointments</h2>
            <a className="button button-primary" href={`tel:${business.phone}`}>
              <Phone size={15} aria-hidden="true" />
              <span>{business.displayedPhone}</span>
            </a>
          </div>
          <div className="aside-card aside-services">
            <h2>Services</h2>
            {services.map((service) => (
              <Link key={service.slug} to={`/${service.slug}/`}>
                {service.title}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </article>
  );
}

export function PageFrame({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`interior-page ${className}`}>
      <section className="page-title-band">
        <div className="container page-title-inner">
          <span className="eyebrow">
            <Leaf size={14} aria-hidden="true" />
            EcoShield Pest Control
          </span>
          <h1>{title}</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>{title}</span>
          </div>
        </div>
      </section>
      {children}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="container">
        <span className="eyebrow">EcoShield Pest Control</span>
        <h1>Page not found</h1>
        <Link className="button button-primary" to="/">
          Home <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}