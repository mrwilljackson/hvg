import { Hotel } from "lucide-react";
import { Button } from "@/components/ui/button";

const AccommodationSection = () => {
  const accommodations = [
    { name: "Fullers hill cottage", url: "https://cambridgeholidaycottages.com/" },
    { 
      name: "College Farm", 
      url: "https://www.tripadvisor.co.uk/Hotel_Review-g1375077-d2704067-Reviews-College_Farm_Bed_Breakfast-Whaddon_Cambridgeshire_England.html" 
    },
    { name: "Manor Farm", url: "mailto:juliaajayi@yahoo.com", label: "Email: juliaajayi@yahoo.com" },
    { 
      name: "Holbeins Farm Apartment", 
      url: "https://www.airbnb.co.uk/rooms/12781912" 
    },
    { name: "The little hope house", url: "https://www.airbnb.co.uk/rooms/37907289" },
    { name: "The Hutch", url: "https://www.thehutchbnb.co.uk/" },
    { name: "The Manor Dairy", url: "https://themanordairy.co.uk/" },
    { name: "Guilden Gate", url: "https://www.guildengate.co.uk/guided-tours/" },
    { name: "Graduate Cambridge", url: "https://www.hilton.com/en/hotels/stngagu-graduate-cambridge/" },
    { name: "The Coach House in Potton", url: "https://www.coachhousepotton.co.uk/" },
    { name: "Clopton Courtyard", url: "https://www.cloptoncourtyard.com/" },
    { 
      name: "Holiday Inn, Cambourne", 
      url: "https://www.ihg.com/holidayinnexpress/hotels/gb/en/cambourne/cbgcm/hoteldetail" 
    },
    { name: "Eastgate Farm Camping", url: "https://nkfarms.co.uk/" },
  ];

  return (
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-4xl mx-auto">
        <Hotel className="w-16 h-16 text-primary mx-auto mb-6" />
        
        <h2 className="text-4xl md:text-5xl font-playfair text-center mb-6 text-foreground">
          Accommodation
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg text-center mb-8 text-muted-foreground">
          Here's a list of options (in no particular order and certainly not exhaustive) that will 
          hopefully help you to enjoy the Cambridgeshire countryside! There are hotels, holiday 
          cottages, Airbnbs, bed and breakfast, camp sites…
        </p>
        
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {accommodations.map((acc, index) => (
            <Button 
              key={index}
              asChild 
              variant="outline" 
              className="h-auto py-3 justify-start text-left"
            >
              <a href={acc.url} target="_blank" rel="noopener noreferrer">
                <span className="truncate">{acc.label || acc.name}</span>
              </a>
            </Button>
          ))}
        </div>
        
        <div className="gold-border rounded-lg p-6 bg-background/80">
          <p className="text-lg text-center">
            If you are coming with your <strong>caravan or Campervan</strong> (or even your tent!) 
            there are some dedicated spaces available at South Farm. Please get in touch with us 
            and we can help you to organise this.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AccommodationSection;
