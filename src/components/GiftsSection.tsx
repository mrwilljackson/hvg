import { Gift } from "lucide-react";

const GiftsSection = () => {
  return (
    <section className="py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <Gift className="w-16 h-16 text-primary mx-auto mb-6" />
        
        <h2 className="text-4xl md:text-5xl font-playfair mb-6 text-foreground">
          Gifts
        </h2>
        
        <div className="section-divider" />
        
        <div className="gold-border rounded-lg p-8 md:p-12 bg-card/80">
          <div className="space-y-4 text-lg md:text-xl leading-relaxed italic text-foreground">
            <p>Your presence is the truest gift,</p>
            <p>A joy that makes our spirits lift.</p>
            <p>To celebrate this day with you,</p>
            <p>Is more than any gift could do.</p>
            
            <div className="my-6">
              <div className="section-divider" />
            </div>
            
            <p>Yet if you insist to give some more,</p>
            <p>We dream of something to adore—</p>
            <p>A keepsake to remind us of this day,</p>
            <p>To celebrate you and us, in every way.</p>
            
            <div className="my-6">
              <div className="section-divider" />
            </div>
            
            <p>Help us build an African table, strong and fair,</p>
            <p>To gather family and friends from everywhere.</p>
            <p>A piece of wood, a piece of heart,</p>
            <p>A souvenir of where we start.</p>
            
            <div className="my-6">
              <div className="section-divider" />
            </div>
            
            <p>Or perhaps a book, with stories untold,</p>
            <p>Of art, of life, of adventures, of dreams bold.</p>
            <p>Whatever you choose, our hearts are full,</p>
            <p>For your love and kindness, always beautiful.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GiftsSection;
