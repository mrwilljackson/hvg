import { Clock, Heart, Sparkles } from "lucide-react";

const ScheduleSection = () => {
  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-playfair text-center mb-6 text-foreground">
          Our Big Day
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg md:text-xl text-center mb-12 text-muted-foreground">
          We're looking forward to friends and family joining us from around the world. 
          This will be quite an international affair! Here's what you can expect from our Big Day:
        </p>
        
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="gold-border rounded-lg p-6 bg-card text-center">
            <Clock className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-2xl font-playfair mb-2">2:30 - 3pm</h3>
            <p className="text-lg">Arrival of all our guests at South Farm</p>
          </div>
          
          <div className="gold-border rounded-lg p-6 bg-card text-center">
            <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-2xl font-playfair mb-2">3pm sharp</h3>
            <p className="text-lg">We'll say 'I do'</p>
          </div>
        </div>
        
        <div className="space-y-6 text-center">
          <p className="text-lg md:text-xl leading-relaxed">
            After we become 'Mr & Mrs' we'll raise a toast - with our <em>vin d'honneur</em> and 
            hopefully enjoy the British summer weather.
          </p>
          
          <p className="text-lg md:text-xl leading-relaxed">
            Then we'll feast on our 'wedding breakfast' before dancing the night away.
          </p>
          
          <div className="gold-border rounded-lg p-6 bg-card/80 inline-block">
            <Sparkles className="w-10 h-10 text-primary mx-auto mb-3" />
            <p className="text-xl font-playfair">
              Midnight prompt 'Carriages' to take you back to your beds
            </p>
            <p className="text-sm text-muted-foreground mt-2">(the Cinderella danger zone!!)</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ScheduleSection;
