import { useEffect, useState, useCallback } from "react";
import { Routes, Route } from "react-router";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import NeuralCanvas from "./components/NeuralCanvas";
import BookingModal from "./components/BookingModal";
import Navigation from "./sections/Navigation";
import Hero from "./sections/Hero";
import Services from "./sections/Services";
import Booking from "./sections/Booking";
import About from "./sections/About";
import Process from "./sections/Process";
import Rehab from "./sections/Rehab";
import Testimonials from "./sections/Testimonials";
import Pricing from "./sections/Pricing";
import Programs from "./sections/Programs";
import Blog from "./sections/Blog";
import FAQ from "./sections/FAQ";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

gsap.registerPlugin(ScrollTrigger);

function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false);

  const openBooking = useCallback(() => setBookingOpen(true), []);
  const closeBooking = useCallback(() => setBookingOpen(false), []);
  const scrollToServices = useCallback(() => {
    document.querySelector("#services")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <>
      <NeuralCanvas />
      <div className="relative z-10">
        <Navigation onBookClick={openBooking} />
        <Hero onBookClick={openBooking} onExploreClick={scrollToServices} />
        <Services />
        <Booking />
        <About onBookClick={openBooking} />
        <Process />
        <Rehab />
        <Testimonials />
        <Pricing onBookClick={openBooking} />
        <Programs />
        <Blog />
        <FAQ />
        <Contact />
        <Footer />
      </div>
      <BookingModal isOpen={bookingOpen} onClose={closeBooking} />
    </>
  );
}

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    return () => { lenis.destroy(); };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
