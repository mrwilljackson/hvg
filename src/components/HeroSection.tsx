import floralScatter from "@/assets/floral-scatter.png";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center py-20 px-4 overflow-hidden">
      {/* Floral background decoration */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `url(${floralScatter})`,
          backgroundSize: '600px',
          backgroundRepeat: 'repeat',
        }}
      />
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <div className="gold-border rounded-lg p-8 md:p-16 bg-card/80 backdrop-blur-sm shadow-2xl">
          {/* Names */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-playfair italic mb-8 text-foreground">
            Mr & Mrs Kevin Gilbin
          </h1>
          
          <p className="text-lg md:text-xl mb-4 uppercase tracking-widest text-muted-foreground">
            Request the honour of your presence
          </p>
          
          <p className="text-lg md:text-xl mb-6 uppercase tracking-widest text-muted-foreground">
            At the marriage of their daughter
          </p>
          
          {/* Bride's name */}
          <h2 className="text-3xl md:text-5xl font-playfair italic mb-4 text-foreground">
            Hannah Victoria
          </h2>
          
          <p className="text-xl md:text-2xl mb-4 uppercase tracking-wider text-muted-foreground">
            to
          </p>
          
          {/* Groom's name */}
          <h2 className="text-3xl md:text-5xl font-playfair italic mb-8 text-foreground">
            Damiano Belhame
          </h2>
          
          <div className="section-divider my-8" />
          
          {/* Date and location */}
          <p className="text-lg md:text-xl mb-2 uppercase tracking-wider text-foreground">
            On Friday 3rd July, 3 o'clock
          </p>
          
          <p className="text-lg md:text-xl uppercase tracking-wider text-foreground">
            At South Farm, Shingay-cum-Wendy,
          </p>
          
          <p className="text-lg md:text-xl uppercase tracking-wider text-foreground">
            Hertfordshire, SG8 0HR
          </p>
        </div>
        
        {/* Welcome message */}
        <div className="mt-16 text-center">
          <h3 className="text-3xl md:text-4xl font-playfair mb-4 text-foreground">
            Welcome to the start of our new adventure
          </h3>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            We're so excited that you'll be joining us to celebrate our marriage. 
            We hope these pages will help you get ready for our 'Big Day'!
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
