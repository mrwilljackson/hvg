import { Shirt } from "lucide-react";

const DressCodeSection = () => {
  return (
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-3xl mx-auto text-center">
        <Shirt className="w-16 h-16 text-primary mx-auto mb-6" />
        
        <h2 className="text-4xl md:text-5xl font-playfair mb-6 text-foreground">
          Dress Code
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg md:text-xl leading-relaxed">
          We'd love to see you in <strong>colourful outfits</strong> - if ladies wish to wear hats, 
          feel free and gentlemen too, why not!!!
        </p>
      </div>
    </section>
  );
};

export default DressCodeSection;
