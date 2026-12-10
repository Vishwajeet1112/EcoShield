import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Leaf,
  Menu,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  createElement,
  Fragment,
  FormEvent,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  business,
  footerNavigation,
  logoUrl,
  primaryNavigation,
  services,
  socialLinks,
  loadContent,
  WordPressRecord,
} from "./data";

function localHref(href: string): string {
  try {
    const url = new URL(href, window.location.origin);
    if (
      url.hostname === "ecoshieldpestcontrol.net" &&
      !url.pathname.startsWith("/wp-content/")
    ) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    return href;
  }
  return href;
}

function elementProps(element: Element, onSubmit: () => void): Record<string, unknown> {
  const tag = element.tagName.toLowerCase();
  const props: Record<string, unknown> = {};

  if (tag === "a") {
    const href = element.getAttribute("href");
    if (href) props.href = localHref(href);
    if (element.getAttribute("target") === "_blank") {
      props.target = "_blank";
      props.rel = "noreferrer";
    }
    const title = element.getAttribute("title");
    if (title) props.title = title;
    return props;
  }

  if (tag === "img") {
    props.src = element.getAttribute("src") || "";
    props.alt = element.getAttribute("alt") || "";
    props.loading = "lazy";
    props.decoding = "async";
    props.srcSet = element.getAttribute("srcset") || undefined;
    props.sizes = element.getAttribute("sizes") || undefined;
    props.width = element.getAttribute("width") || undefined;
    props.height = element.getAttribute("height") || undefined;
    const title = element.getAttribute("title");
    if (title) props.title = title;
    return props;
  }

  if (tag === "iframe") {
    props.src = element.getAttribute("src") || "";
    props.title = element.getAttribute("title") || "Map";
    props.loading = "lazy";
    props.referrerPolicy = "no-referrer-when-downgrade";
    return props;
  }

  if (tag === "input") {
    const type = element.getAttribute("type") || "text";
    props.type = type;
    props.name = element.getAttribute("name") || undefined;
    props.placeholder = element.getAttribute("placeholder") || undefined;
    props.maxLength = element.getAttribute("maxlength")
      ? Number(element.getAttribute("maxlength"))
      : undefined;
    props.required =
      element.getAttribute("data-required") === "true" ||
      element.hasAttribute("required");
    props.defaultValue = element.getAttribute("value") || undefined;
    if (type !== "hidden") props.className = "form-input";
    return props;
  }

  if (tag === "textarea") {
    props.name = element.getAttribute("name") || undefined;
    props.placeholder = element.getAttribute("placeholder") || undefined;
    props.rows = Number(element.getAttribute("rows") || 4);
    props.required =
      element.getAttribute("data-required") === "true" ||
      element.hasAttribute("required");
    props.className = "form-input form-textarea";
    return props;
  }

  if (tag === "form") {
    props.onSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSubmit();
    };
    props.className = "original-contact-form";
    return props;
  }

  if (tag === "label") {
    const htmlFor = element.getAttribute("for");
    if (htmlFor) props.htmlFor = htmlFor;
    return props;
  }

  if (tag === "button") {
    props.type = "submit";
    props.className = "form-submit";
    return props;
  }

  if (tag === "svg") {
    props.width = element.getAttribute("width") || undefined;
    props.height = element.getAttribute("height") || undefined;
    props.viewBox = element.getAttribute("viewBox") || undefined;
    props.fill = element.getAttribute("fill") || "none";
    props.stroke = element.getAttribute("stroke") || undefined;
    props.strokeWidth = element.getAttribute("stroke-width") || undefined;
    props.ariaHidden = element.getAttribute("aria-hidden") === "true";
    return props;
  }

  if (tag === "path") {
    props.d = element.getAttribute("d") || undefined;
    props.fill = element.getAttribute("fill") || undefined;
    props.stroke = element.getAttribute("stroke") || undefined;
    props.strokeWidth = element.getAttribute("stroke-width") || undefined;
    props.strokeLinecap = element.getAttribute("stroke-linecap") || undefined;
    props.strokeLinejoin = element.getAttribute("stroke-linejoin") || undefined;
    return props;
  }

  if (tag === "th" || tag === "td") {
    const colSpan = element.getAttribute("colspan");
    if (colSpan) props.colSpan = Number(colSpan);
  }

  if (element.hasAttribute("hidden")) props.hidden = true;
  if (element.getAttribute("aria-hidden") === "true") props.ariaHidden = true;
  if (tag === "figure") props.className = "wp-figure";
  if (/^h[1-6]$/.test(tag)) props.className = "wp-heading";
  return props;
}

const renderedTags = new Set([
  "a",
  "b",
  "blockquote",
  "br",
  "button",
  "caption",
  "dd",
  "details",
  "dl",
  "dt",
  "em",
  "figcaption",
  "figure",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "i",
  "iframe",
  "img",
  "input",
  "label",
  "li",
  "ol",
  "p",
  "path",
  "section",
  "small",
  "span",
  "strong",
  "svg",
  "table",
  "tbody",
  "td",
  "textarea",
  "th",
  "thead",
  "tr",
  "ul",
]);

function renderNode(
  node: Node,
  key: string,
  onSubmit: () => void,
): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (!(node instanceof Element)) return null;

  const tag = node.tagName.toLowerCase();
  if (tag === "script" || tag === "style" || tag === "noscript") return null;
  if (node.classList.contains("srfm-error-message")) return null;
  if (tag === "i" && /fa[sbr]?\s|fa-/.test(node.className)) return null;

  const children = Array.from(node.childNodes).map((child, index) =>
    renderNode(child, `${key}-${index}`, onSubmit),
  );
  if (!renderedTags.has(tag)) {
    return createElement(Fragment, { key }, children);
  }

  return createElement(
    tag,
    { ...elementProps(node, onSubmit), key },
    tag === "img" || tag === "input" || tag === "br" || tag === "hr"
      ? undefined
      : children,
  );
}

function contentDocument(
  html: string,
  titleToRemove?: string,
  omitIframes = false,
): Document {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  if (titleToRemove) {
    const firstHeading = parsed.querySelector("h1");
    if (firstHeading?.textContent?.trim() === titleToRemove) firstHeading.remove();
  }
  if (omitIframes) {
    parsed.querySelectorAll("iframe").forEach((frame) => frame.remove());
  }
  return parsed;
}

export function SafeContent({
  html,
  titleToRemove,
  omitIframes = false,
}: {
  html: string;
  titleToRemove?: string;
  omitIframes?: boolean;
}) {
  const [submitted, setSubmitted] = useState(false);
  const content = useMemo(() => {
    const parsed = contentDocument(html, titleToRemove, omitIframes);
    return Array.from(parsed.body.childNodes).map((node, index) =>
      renderNode(node, `content-${index}`, () => setSubmitted(true)),
    );
  }, [html, titleToRemove, omitIframes]);

  return (
    <div className="wp-rich-content">
      {content}
      {submitted && (
        <p className="form-preview-note" role="status">
          The contact form submission endpoint is not connected in this local preview.
        </p>
      )}
    </div>
  );
}

export function useContentRecord(key: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    key: string;
    record?: WordPressRecord;
    error?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    let timedOut = false;
    setState({ key });
    const timeout = window.setTimeout(() => {
      timedOut = true;
      if (active) {
        setState({
          key,
          error: "Content took too long to load. Please try again.",
        });
      }
    }, 8000);

    loadContent(key)
      .then((record) => {
        if (active && !timedOut) setState({ key, record });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            error:
              error instanceof Error
                ? error.message
                : "Content could not be loaded.",
          });
        }
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [key, attempt]);

  return {
    record: state?.key === key ? state.record : undefined,
    error: state?.key === key ? state.error : undefined,
    loading: state?.key !== key || (!state.record && !state.error),
    retry: () => setAttempt((value) => value + 1),
  };
}

export function ContentLoading({
  error,
  onRetry,
}: {
  error?: string;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <div className="content-load-state content-load-error" role="alert">
        <h1>Unable to load this page</h1>
        <p>{error}</p>
        <button className="button button-primary" type="button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }
  return (
    <div className="content-load-state" aria-busy="true">
      <span className="sr-only">Loading content</span>
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line skeleton-line-short" />
      <div className="skeleton skeleton-image" />
    </div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`${className || ""} reveal-on-scroll${visible ? " reveal-visible" : ""}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={`section-heading${centered ? " section-heading-centered" : ""}`}>
      {eyebrow && (
        <span className="eyebrow">
          <Leaf size={14} aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export function BrandMark() {
  return (
    <Link className="brand" to="/" aria-label="EcoShield Pest Control">
      <img src={logoUrl} alt="ecoshield pest control horizontal logo" />
    </Link>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="header-shell">
        <BrandMark />
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
        <nav className={`primary-nav${menuOpen ? " primary-nav-open" : ""}`}>
          <div className="nav-links">
            {primaryNavigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                {item.label}
              </NavLink>
            ))}
            <div
              className="services-nav"
              onMouseEnter={() => {
                if (window.innerWidth > 800) setServicesOpen(true);
              }}
              onMouseLeave={() => {
                if (window.innerWidth > 800) setServicesOpen(false);
              }}
            >
              <Link className="nav-link" to="/services-2/">
                Services
                <ChevronDown size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="services-nav-toggle"
                aria-label="Toggle Services submenu"
                aria-expanded={servicesOpen}
                onClick={() =>
                  setServicesOpen((open) =>
                    window.innerWidth > 800 ? true : !open,
                  )
                }
              >
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {servicesOpen && (
                <div className="services-dropdown">
                  {services.map((service) => (
                    <Link
                      key={service.slug}
                      to={`/${service.slug}/`}
                      onClick={() => setServicesOpen(false)}
                    >
                      {service.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
          <a className="button button-call header-call" href={`tel:${business.phone}`}>
            <Phone size={15} aria-hidden="true" />
            <span>Call: (+91) 7000082396</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand-column">
          <BrandMark />
          <p>Social Media</p>
          <div className="social-links">
            {socialLinks.map((item) => (
              <a key={item.label} href={item.href} aria-label={item.label} target="_blank" rel="noreferrer">
                {item.label === "Facebook" ? (
                  <span className="social-letter">f</span>
                ) : item.label === "Instagram" ? (
                  <span className="social-letter social-instagram">◎</span>
                ) : (
                  <span className="social-letter social-whatsapp">◉</span>
                )}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-column">
          <h2>Services</h2>
          <ul>
            {footerNavigation.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-column">
          <h2>Email</h2>
          <a className="footer-email" href={`mailto:${business.email}`}>
            {business.email}
          </a>
          <h2 className="footer-subheading">Address</h2>
          {business.branches.map((branch) => (
            <p className="footer-address" key={branch.name}>
              <strong>{branch.name}</strong>
              <br />
              {branch.address}
            </p>
          ))}
          <p className="footer-address">
            <strong>CONTACT INFO BHOPAL</strong>
            <br />
            1. Vikram (Manager) 9516266272
            <br />
            2. Ajendra kumar (Asst. Manager) 8959018663
          </p>
        </div>
        <div className="footer-column">
          <h2>Business Hours</h2>
          <ul className="hours-list">
            {business.businessHours.map((hours) => (
              <li key={hours}>{hours}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>Copyright © 2026 Ecoshieldpestcontrol | Powered by Ecoshieldpestcontrol</span>
        <ShieldCheck size={18} aria-hidden="true" />
      </div>
    </footer>
  );
}

export function ServiceCard({
  title,
  description,
  image,
  imageSrcSet,
  to,
  index = 0,
}: {
  title: string;
  description?: ReactNode;
  image: string;
  imageSrcSet?: string;
  to: string;
  index?: number;
}) {
  return (
    <Reveal className="service-card-wrap" delay={(index % 3) * 0.05}>
      <Link to={to} className="service-card">
        <div className="service-card-image">
          <img
            src={image}
            srcSet={imageSrcSet}
            sizes="(max-width: 800px) 100vw, (max-width: 1100px) 50vw, 33vw"
            alt={title}
            loading="lazy"
            decoding="async"
          />
          <span className="service-card-arrow">
            <ArrowRight size={18} aria-hidden="true" />
          </span>
        </div>
        <div className="service-card-content">
          <span className="service-card-kicker">
            <Check size={13} aria-hidden="true" />
            EcoShield Pest Control
          </span>
          <h3>{title}</h3>
          {description && <div className="service-description">{description}</div>}
        </div>
      </Link>
    </Reveal>
  );
}

export function ScrollTopButton() {
  return (
    <a className="scroll-cue" href="#top" aria-label="Back to top">
      <ArrowDown size={16} aria-hidden="true" />
    </a>
  );
}