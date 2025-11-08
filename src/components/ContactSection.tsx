import { Mail, Phone } from "lucide-react";
import floralScatter from "@/assets/floral-scatter.png";

const ContactSection = () => {
  return (
    <section className="relative py-20 px-4 bg-card/50 overflow-hidden">
      {/* Floral background decoration */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `url(${floralScatter})`,
          backgroundSize: '800px',
          backgroundRepeat: 'repeat',
          backgroundPosition: 'center',
        }}
      />
      
      <div className="max-w-3xl mx-auto text-center relative z-10">
        <h2 className="text-4xl md:text-5xl font-script mb-6 text-foreground">
          Contact Us
        </h2>
        
        <div className="section-divider" />
        
        <p className="text-lg mb-8 text-muted-foreground">
          If you have any questions or need assistance, please don't hesitate to reach out to us.
        </p>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="gold-border rounded-lg p-6 bg-background/90">
            <Mail className="w-10 h-10 text-primary mx-auto mb-3" />
            <h3 className="text-xl font-serif mb-2">Email</h3>
            <p className="text-muted-foreground">
              Contact us for any questions about the big day
            </p>
          </div>
          
          <div className="gold-border rounded-lg p-6 bg-background/90">
            <Phone className="w-10 h-10 text-primary mx-auto mb-3" />
            <h3 className="text-xl font-serif mb-2">Phone</h3>
            <p className="text-muted-foreground">
              Feel free to call us if you need immediate assistance
            </p>
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-2xl md:text-3xl font-script text-foreground">
            We can't wait to celebrate with you!
          </p>
          <p className="text-xl mt-4 text-muted-foreground">
            Hannah & Damiano
          </p>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
