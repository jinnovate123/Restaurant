import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import FeatureBar from "../components/FeatureBar";
import AboutSection from "../components/AboutSection";
import MenuCarousel from "../components/MenuCarousel";
import OfferBanner from "../components/OfferBanner";
import ChefSection from "../components/ChefSection";
import Testimonials from "../components/Testimonials";
import Reservation from "../components/Reservation";
import ScrollToTop from "../components/ScrollToTop";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex flex-col">
        <Hero />
        <FeatureBar />
        <AboutSection />
        <MenuCarousel />
        <OfferBanner />
        <ChefSection />
        <Testimonials />
        <Reservation />
      </main>
      <ScrollToTop />
      <Footer />
    </>
  );
}
