import { Car, Train, Plane, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const TransportSection = () => {
  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-playfair text-center mb-6 text-foreground">
          Transport
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg text-center mb-12 text-muted-foreground">
          SOUTH FARM is located in a small village in the countryside. The nearest major city is 
          Cambridge and the nearest small town is Royston.
        </p>
        
        <Accordion type="single" collapsible className="space-y-4">
          <AccordionItem value="car" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-xl font-playfair hover:no-underline">
              <div className="flex items-center gap-3">
                <Car className="w-6 h-6 text-primary" />
                By Car
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-lg pt-4">
              <p>
                If you're coming by car to South Farm, there is space for parking on site. However 
                if you choose to leave your car overnight please ensure you take your car away by 
                11am the next morning.
              </p>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="train" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-xl font-playfair hover:no-underline">
              <div className="flex items-center gap-3">
                <Train className="w-6 h-6 text-primary" />
                By Train
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-lg pt-4 space-y-3">
              <p>
                If you're coming by train, <strong>Royston Railway Station</strong> is about 5 miles 
                away or 12 minutes by car from SOUTH FARM.
              </p>
              <p>
                <strong>Cambridge Railway Station</strong> is 14 miles away and takes 30 minutes by car.
              </p>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="abroad" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-xl font-playfair hover:no-underline">
              <div className="flex items-center gap-3">
                <Plane className="w-6 h-6 text-primary" />
                From Abroad
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-lg pt-4 space-y-4">
              <p>
                If you're travelling into the UK on a foreign passport, please do ensure you apply 
                for your ETA ahead of time. From experience it is better to download the app on your phone:
              </p>
              
              <div className="space-y-2">
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href="https://play.google.com/store/apps/details?id=uk.gov.HomeOffice.ho3" 
                     target="_blank" rel="noopener noreferrer">
                    Android App
                  </a>
                </Button>
                
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href="https://apps.apple.com/us/app/uk-eta/id6444912481" 
                     target="_blank" rel="noopener noreferrer">
                    iPhone App
                  </a>
                </Button>
              </div>
              
              <div className="mt-6">
                <h4 className="font-playfair text-xl mb-3">Travel Options:</h4>
                <ul className="space-y-2 list-disc list-inside">
                  <li>Fly to <strong>Stansted Airport</strong> and take regular trains to Cambridge</li>
                  <li>Fly to <strong>Heathrow</strong>, take the tube to Kings Cross / St Pancras and then 
                      the train to Cambridge or Royston</li>
                  <li><strong>Eurostar</strong> to St Pancras, then train to Royston or Cambridge</li>
                  <li><strong>Le Shuttle</strong> with your car in the train under the Channel from 
                      Calais to Folkestone</li>
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="taxis" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-xl font-playfair hover:no-underline">
              <div className="flex items-center gap-3">
                <Phone className="w-6 h-6 text-primary" />
                Local Taxis
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-lg pt-4 space-y-3">
              <p>
                You may want to book a taxi for our Big Day - better to fully enjoy the party and 
                get back safely to your overnight accommodation 😉
              </p>
              
              <div className="space-y-2 mt-4">
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href="https://royston-taxis.ueniweb.com/" target="_blank" rel="noopener noreferrer">
                    Royston Taxis
                  </a>
                </Button>
                
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href="https://www.panthertaxis.co.uk/" target="_blank" rel="noopener noreferrer">
                    Panther Taxis
                  </a>
                </Button>
                
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href="https://camcab.co.uk/" target="_blank" rel="noopener noreferrer">
                    Cambridge Cab
                  </a>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
};

export default TransportSection;
