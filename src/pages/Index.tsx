import HeroSection from "@/components/HeroSection";
import LocationSection from "@/components/LocationSection";
import ScheduleSection from "@/components/ScheduleSection";
import DressCodeSection from "@/components/DressCodeSection";
import TransportSection from "@/components/TransportSection";
import AccommodationSection from "@/components/AccommodationSection";
import GiftsSection from "@/components/GiftsSection";
import VenueInfoSection from "@/components/VenueInfoSection";
import CambridgeSection from "@/components/CambridgeSection";
import ContactSection from "@/components/ContactSection";

const Index = () => {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <LocationSection />
      <ScheduleSection />
      <DressCodeSection />
      <TransportSection />
      <AccommodationSection />
      <GiftsSection />
      <VenueInfoSection />
      <CambridgeSection />
      <ContactSection />
    </main>
  );
};

export default Index;
