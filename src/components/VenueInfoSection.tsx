import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const VenueInfoSection = () => {
  return (
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-playfair text-center mb-6 text-foreground">
          Important Information
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg text-center mb-8 text-muted-foreground">
          Because SOUTH FARM is a working farm there are some rules to be aware about.
        </p>
        
        <div className="space-y-6">
          <Alert className="gold-border">
            <AlertCircle className="h-5 w-5 text-primary" />
            <AlertTitle className="text-xl font-playfair">After Hours Noise</AlertTitle>
            <AlertDescription className="text-base mt-2">
              We have to respect the party ending at midnight!!! Residents staying on site are 
              requested to behave in a quiet and orderly manner after the end of the celebrations. 
              In particular please do not make excessive noise out of respect to those of us living 
              and staying here, our neighbours and the environment in general.
            </AlertDescription>
          </Alert>
          
          <Alert className="gold-border">
            <AlertCircle className="h-5 w-5 text-primary" />
            <AlertTitle className="text-xl font-playfair">Bringing Your Own Alcohol</AlertTitle>
            <AlertDescription className="text-base mt-2">
              No personal alcohol may be brought to South Farm for consumption on site. South Farm 
              is a licensed venue and only drink provided by South Farm is permitted to be drunk 
              whilst our bars are serving. A substantial corkage charge will be enforced if this 
              condition is broken.
            </AlertDescription>
          </Alert>
          
          <Alert className="gold-border">
            <AlertCircle className="h-5 w-5 text-primary" />
            <AlertTitle className="text-xl font-playfair">Information for Children</AlertTitle>
            <AlertDescription className="text-base mt-2">
              Children must be under the direct supervision of their parents or carers at all times. 
              There are known hazards here for children, including three fairly open ponds, animals, 
              uneven surfaces, numerous barriers, gates, farm machinery and a general rural environment. 
              Please be aware of the risks and issues.
            </AlertDescription>
          </Alert>
          
          <Alert className="gold-border">
            <AlertCircle className="h-5 w-5 text-primary" />
            <AlertTitle className="text-xl font-playfair">Farm Animals Safety</AlertTitle>
            <AlertDescription className="text-base mt-2">
              SOUTH FARM does not allow guests to bring pets to site.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </section>
  );
};

export default VenueInfoSection;
