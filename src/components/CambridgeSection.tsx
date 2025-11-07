import { Compass } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const CambridgeSection = () => {
  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <Compass className="w-16 h-16 text-primary mx-auto mb-6" />
        
        <h2 className="text-4xl md:text-5xl font-playfair text-center mb-6 text-foreground">
          Exploring Cambridge
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg text-center mb-12 text-muted-foreground">
          In July 2025, Cambridge will be in full summer swing, with beautiful weather (hopefully!) 
          and a range of activities. Here's a tailored one-day itinerary for a summer visit.
        </p>
        
        <Accordion type="single" collapsible className="space-y-4">
          <AccordionItem value="morning" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-2xl font-playfair hover:no-underline">
              Morning
            </AccordionTrigger>
            <AccordionContent className="text-base pt-4 space-y-4">
              <div>
                <h4 className="font-semibold text-lg mb-2">King's College Chapel & King's College Gardens</h4>
                <p>
                  Start your day with the most iconic sight in Cambridge. The King's College Chapel 
                  is a must-see, known for its Gothic grandeur and famous fan-vaulted ceiling. In the 
                  summer, you can enjoy the lush King's College Gardens, which are often in full bloom.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-2">The Backs & Punting</h4>
                <p>
                  After visiting King's College, take a scenic walk along The Backs. This is the best 
                  place to see the college buildings from across the river. In July, the weather should 
                  be perfect for a punting tour, a quintessential Cambridge experience. Punting allows 
                  you to see the stunning colleges, gardens, and bridges from the River Cam.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="late-morning" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-2xl font-playfair hover:no-underline">
              Late Morning
            </AccordionTrigger>
            <AccordionContent className="text-base pt-4 space-y-4">
              <div>
                <h4 className="font-semibold text-lg mb-2">Fitzwilliam Museum</h4>
                <p>
                  Once you're off the river, head to the Fitzwilliam Museum, which is just a short 
                  walk from the city centre. The museum is home to a fantastic collection of art, 
                  antiquities, and manuscripts. Best of all, entry is free!
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-2">The University Botanic Garden</h4>
                <p>
                  If you enjoy nature, the University Botanic Garden is a lovely spot to visit next. 
                  The gardens are especially beautiful in July, with an explosion of colour from the 
                  wide variety of flowers and plants in bloom.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="lunch" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-2xl font-playfair hover:no-underline">
              Lunch
            </AccordionTrigger>
            <AccordionContent className="text-base pt-4 space-y-4">
              <div>
                <h4 className="font-semibold text-lg mb-2">The Eagle Pub</h4>
                <p>
                  For a classic Cambridge experience, head to The Eagle Pub, located near the city centre. 
                  This historic pub is where Watson and Crick famously announced their discovery of DNA. 
                  It serves up delicious British fare and is the perfect spot to enjoy lunch in a 
                  traditional, relaxed atmosphere.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-2">The Anchor Pub</h4>
                <p>
                  The Anchor Pub is one of Cambridge's most iconic pubs, set beside the beautiful River Cam. 
                  With views over the world-famous Mathematical Bridge and Queens' College, it serves fresh 
                  seasonal food, classic ales, and a slice of history. The riverside terrace offers one of 
                  the best dining spots in the city.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="afternoon" className="gold-border rounded-lg px-6 bg-card">
            <AccordionTrigger className="text-2xl font-playfair hover:no-underline">
              Afternoon
            </AccordionTrigger>
            <AccordionContent className="text-base pt-4 space-y-4">
              <div>
                <h4 className="font-semibold text-lg mb-2">Trinity College & The Wren Library</h4>
                <p>
                  After lunch, head to Trinity College, one of the most prestigious and famous colleges 
                  in Cambridge. You can explore its historic courtyards and take a quick tour of the 
                  Wren Library, a stunning space designed by Sir Christopher Wren.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-2">Market Square & Cambridge University Press Bookshop</h4>
                <p>
                  In the afternoon, stroll through Market Square to take in the lively atmosphere. There 
                  are often pop-up stalls and local vendors selling fresh produce, crafts, and other goodies. 
                  If you're a book lover, the Cambridge University Press Bookshop is a great stop for browsing 
                  books and picking up a unique souvenir.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
};

export default CambridgeSection;
