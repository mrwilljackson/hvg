import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const LocationSection = () => {
  return (
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-playfair text-center mb-6 text-foreground">
          Wedding Location
        </h2>
        
        <div className="section-divider" />
        
        <div className="text-center space-y-6">
          <p className="text-lg md:text-xl leading-relaxed text-foreground">
            We are looking forward to celebrating our wedding with you at <strong>SOUTH FARM</strong> in 
            the Hertfordshire / Cambridgeshire countryside. It is a beautiful estate in the middle of 
            nature with nice, relaxing, peaceful flowery gardens and a lively farm with its animals. 
            South Farm has its own vegetable garden so hopefully we will enjoy plenty of local produce.
          </p>
          
          <div className="gold-border rounded-lg p-6 bg-background/80 inline-block">
            <h3 className="text-2xl font-playfair mb-4 flex items-center justify-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              Address
            </h3>
            <p className="text-lg mb-2">South Farm, Shingay-cum-Wendy</p>
            <p className="text-lg mb-4">Royston, Hertfordshire SG8 0HR, United Kingdom</p>
            
            <Button 
              asChild
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              <a 
                href="https://maps.app.goo.gl/afGMCTAfKhv5aJy57" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationSection;
