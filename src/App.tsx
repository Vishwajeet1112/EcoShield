import { useEffect } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Footer, Header } from "./components";
import { services } from "./data";
import {
  AboutPage,
  CertificatePage,
  ContactPage,
  HomePage,
  NotFoundPage,
  ServiceDetailPage,
  ServicesPage,
} from "./pages";

function ScrollRestoration() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function SiteRoutes() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about-2/" element={<AboutPage />} />
          <Route path="/services-2/" element={<ServicesPage />} />
          <Route path="/certificate/" element={<CertificatePage />} />
          <Route path="/contact-2/" element={<ContactPage />} />
          {services.map((service) => (
            <Route
              key={service.slug}
              path={`/${service.slug}/`}
              element={<ServiceDetailPage />}
            />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollRestoration />
      <SiteRoutes />
    </BrowserRouter>
  );
}