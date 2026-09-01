import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Moon, Sun, Eye, Music, X, Trash, Plus, Linkedin, MessageCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { getGallery, saveGallery, getEnquiries, saveEnquiry, deleteEnquiry, GalleryImage, Enquiry } from "@/lib/store";
import { ambientMusic } from "@/lib/audio";

import logoPath from "@assets/Chef_Gurvinder_-_Logo_1779540364040.jpg";
import chefPhotoPath from "@assets/chef-gurvinder-new-photo.png";

// Schema for Enquiry Form
const enquirySchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Valid phone required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function App() {
  const { toast } = useToast();
  
  // States
  const [preloaderActive, setPreloaderActive] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [readingMode, setReadingMode] = useState(false);
  const [musicActive, setMusicActive] = useState(false);
  
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [activeFilter, setActiveFilter] = useState("All");
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  
  const [lightboxImg, setLightboxImg] = useState<GalleryImage | null>(null);

  // Initialize Theme & Gallery
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    } else {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }

    setGallery(getGallery());
    
    if (sessionStorage.getItem("cg_admin") === "true") {
      setIsAdmin(true);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const toggleMusic = () => {
    if (musicActive) {
      ambientMusic.stop();
    } else {
      ambientMusic.start();
    }
    setMusicActive(!musicActive);
  };

  const filteredGallery = gallery.filter((img) => 
    activeFilter === "All" ? true : img.tags.includes(activeFilter)
  );

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === "Jaiguruji@7786") {
      setIsAdmin(true);
      sessionStorage.setItem("cg_admin", "true");
      setShowAdminLogin(false);
      setAdminPassword("");
      toast({ title: "Admin mode enabled" });
    } else {
      toast({ title: "Incorrect password", variant: "destructive" });
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-primary-foreground">
      <AnimatePresence>
        {preloaderActive && (
          <motion.div
            key="preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50"
          >
            <EntranceHero logoPath={logoPath} chefPhotoPath={chefPhotoPath} onEnter={() => setPreloaderActive(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      {!preloaderActive && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          
          {/* Navigation */}
          <nav className={`fixed top-0 left-0 right-0 z-40 px-6 py-4 flex items-center justify-between transition-all duration-500 backdrop-blur-md bg-background/80 border-b ${readingMode ? 'border-transparent opacity-0 pointer-events-none' : 'border-primary/20 opacity-100'}`}>
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-3 group">
              <img src={logoPath} alt="Logo" className="h-8 w-8 rounded-full group-hover:scale-110 transition-transform" />
              <span className="font-serif text-lg tracking-wider uppercase hidden sm:block">Chef Gurvinder</span>
            </button>
            <div className="flex items-center gap-4">
              <button onClick={toggleMusic} className={`p-2 rounded-full transition-colors ${musicActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`} title="Ambient Music">
                <Music size={18} className={musicActive ? "animate-pulse" : ""} />
              </button>
              <button onClick={() => setReadingMode(true)} className="p-2 rounded-full text-muted-foreground hover:text-foreground transition-colors" title="Reading Mode">
                <Eye size={18} />
              </button>
              <button onClick={toggleTheme} className="p-2 rounded-full text-muted-foreground hover:text-foreground transition-colors" title="Toggle Theme">
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </nav>

          {/* Reading Mode Exit Button */}
          <AnimatePresence>
            {readingMode && (
              <motion.button
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                onClick={() => setReadingMode(false)}
                className="fixed top-6 right-6 z-50 p-3 bg-card border border-border rounded-full shadow-lg text-foreground hover:text-primary transition-colors flex items-center gap-2"
              >
                <X size={18} /> <span className="text-xs uppercase tracking-widest font-semibold">Exit Gallery Mode</span>
              </motion.button>
            )}
          </AnimatePresence>

          <main className={`pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto ${readingMode ? 'pt-8' : ''}`}>
            
            {/* Gallery Section */}
            <section className="mb-32 min-h-screen">
              {!readingMode && (
                <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-12">
                  {["All", "Plating Style", "Textures", "Vibrant Hues"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={`text-sm uppercase tracking-widest pb-1 transition-all duration-300 border-b-2 ${activeFilter === filter ? "text-primary border-primary font-medium" : "text-muted-foreground border-transparent hover:text-foreground"}`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              )}

              {isAdmin && !readingMode && (
                <AdminGalleryManager gallery={gallery} setGallery={setGallery} />
              )}

              <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                <AnimatePresence>
                  {filteredGallery.map((img, i) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      key={img.id}
                      className="relative group overflow-hidden rounded-md cursor-pointer break-inside-avoid"
                      onClick={() => setLightboxImg(img)}
                    >
                      <img src={img.src} alt={img.tags.join(", ")} className="w-full h-auto object-cover transform group-hover:scale-[1.03] transition-transform duration-700 brightness-90 group-hover:brightness-110" loading="lazy" />
                      <div className="absolute inset-0 ring-1 ring-inset ring-white/10 group-hover:ring-primary/50 transition-all duration-500 rounded-md pointer-events-none"></div>
                      
                      {isAdmin && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const newG = gallery.filter(g => g.id !== img.id);
                            setGallery(newG);
                            saveGallery(newG);
                          }}
                          className="absolute top-3 right-3 bg-destructive/80 text-destructive-foreground p-2 rounded-full hover:bg-destructive transition-colors opacity-0 group-hover:opacity-100 z-10"
                        >
                          <Trash size={14} />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>

            {/* About Section */}
            {!readingMode && (
              <section className="mb-32 pt-16 border-t border-border/50">
                <h2 className="font-serif text-4xl md:text-6xl mb-12 text-center tracking-wide uppercase text-foreground/90">About</h2>
                <div className="grid md:grid-cols-2 gap-12 lg:gap-24 items-center">
                  <div className="relative group">
                    <div className="absolute -inset-4 border border-primary/20 rotate-[-2deg] transition-transform group-hover:rotate-0 duration-500"></div>
                    <img src={chefPhotoPath} alt="Chef Gurvinder" className="relative w-full aspect-[3/4] object-cover object-top grayscale hover:grayscale-0 transition-all duration-700 shadow-2xl" />
                  </div>
                  <div className="space-y-8">
                    <p className="text-lg md:text-xl leading-relaxed text-muted-foreground font-light">
                      <span className="text-primary font-serif text-3xl">C</span>hef Gurvinder is an elite Executive Chef and Nutritionist with over 20 years of high-tier culinary artistry. 
                    </p>
                    <p className="text-lg md:text-xl leading-relaxed text-muted-foreground font-light">
                      Specialising in Precision Nutritional Logistics and plant-forward <span className="italic text-foreground">"Vegetable Steakhouse"</span> concepts, he brings unparalleled craftsmanship to every plate — where science meets artistry, and vegetables become the hero of fine dining.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-border">
                      <a href="https://wa.me/918288062636" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm tracking-wide hover:text-primary transition-colors">
                        <MessageCircle size={18} /> +91 82880 62636
                      </a>
                      <a href="https://wa.me/919810642310" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm tracking-wide hover:text-primary transition-colors">
                        <MessageCircle size={18} /> +91 9810642310
                      </a>
                      <a href="https://www.linkedin.com/in/chefgurvinder/" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm tracking-wide hover:text-primary transition-colors">
                        <Linkedin size={18} /> LinkedIn
                      </a>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Enquiry Form */}
            {!readingMode && (
              <section className="mb-24 max-w-2xl mx-auto">
                <div className="p-8 md:p-12 bg-card border border-border shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full"></div>
                  <h2 className="font-serif text-3xl md:text-4xl mb-8 text-center tracking-wide uppercase relative">Place an Enquiry</h2>
                  <EnquiryForm />
                </div>
              </section>
            )}

            {/* Admin Enquiries Panel */}
            {isAdmin && !readingMode && (
              <section className="mb-24 max-w-4xl mx-auto">
                <AdminEnquiriesList />
              </section>
            )}

          </main>

          {/* Footer */}
          {!readingMode && (
            <footer className="border-t border-border py-12 px-6 flex flex-col items-center gap-4 bg-card/30">
              <p className="font-serif text-xl tracking-wider">CHEF GURVINDER</p>
              <p className="text-xs text-muted-foreground tracking-widest uppercase">Passion, Experience & Artistry</p>
              <p className="text-xs text-muted-foreground/50 mt-4">© 2026 All Rights Reserved.</p>
              
              <button 
                onClick={() => setShowAdminLogin(true)} 
                className="mt-8 text-[10px] text-muted-foreground/30 hover:text-muted-foreground transition-colors uppercase tracking-widest"
              >
                Admin
              </button>
            </footer>
          )}

          {/* Lightbox */}
          <AnimatePresence>
            {lightboxImg && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setLightboxImg(null)}
              >
                <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors" onClick={() => setLightboxImg(null)}>
                  <X size={32} />
                </button>
                <motion.img
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  src={lightboxImg.src}
                  alt="Gallery full view"
                  className="max-w-full max-h-full object-contain shadow-2xl ring-1 ring-white/10"
                  onClick={(e) => e.stopPropagation()}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Admin Login Modal */}
          {showAdminLogin && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-card border border-border p-8 rounded-sm w-full max-w-sm relative">
                <button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground" onClick={() => setShowAdminLogin(false)}>
                  <X size={20} />
                </button>
                <h3 className="font-serif text-2xl mb-6">Admin Access</h3>
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <Input 
                    type="password" 
                    placeholder="Enter password" 
                    value={adminPassword} 
                    onChange={(e) => setAdminPassword(e.target.value)} 
                    className="bg-background border-border focus-visible:ring-primary"
                    autoFocus
                  />
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-none uppercase tracking-widest">
                    Enter
                  </Button>
                </form>
              </div>
            </div>
          )}

        </motion.div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// Sub-Components
// -----------------------------------------------------------------------------

function EntranceHero({
  logoPath,
  chefPhotoPath,
  onEnter,
}: {
  logoPath: string;
  chefPhotoPath: string;
  onEnter: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 80, damping: 22, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 80, damping: 22, mass: 0.6 });
  const portraitX = useTransform(smoothX, (value) => value * 0.8);
  const portraitY = useTransform(smoothY, (value) => value * 0.8);
  const logoX = useTransform(smoothX, (value) => value * -0.35);
  const logoY = useTransform(smoothY, (value) => value * -0.35);
  const orbitX = useTransform(smoothX, (value) => value * 0.35);
  const orbitY = useTransform(smoothY, (value) => value * 0.35);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 28);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 22);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      className="hero-entrance relative flex min-h-[100dvh] w-full items-center overflow-hidden px-6 py-10 md:px-12 lg:px-20"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      data-testid="hero-entrance"
    >
      <div className="absolute left-6 top-7 z-10 flex items-center gap-3 md:left-12 md:top-10">
        <span className="h-px w-8 bg-[hsl(var(--hero-copper))]" />
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.28em] text-[hsl(var(--hero-paper)/.6)] sm:inline md:text-xs">A culinary portfolio</span>
      </div>

      <div className="absolute right-6 top-7 z-10 text-right md:right-12 md:top-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.46)]">New Delhi / India</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--hero-copper))]">Est. 2004</p>
      </div>

      <motion.div
        aria-hidden="true"
        className="hero-orbit absolute left-[8%] top-[18%] h-[19rem] w-[29rem] md:left-[15%] md:top-[13%] md:h-[30rem] md:w-[46rem]"
        style={reduceMotion ? undefined : { x: orbitX, y: orbitY }}
        animate={reduceMotion ? undefined : { rotate: [-24, -20, -24] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-[14%] right-[6%] h-24 w-24 rounded-full border border-[hsl(var(--hero-rust)/.35)] md:bottom-[18%] md:right-[15%] md:h-40 md:w-40"
        style={reduceMotion ? undefined : { x: logoX, y: logoY }}
        animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 pt-10 md:grid-cols-[1.02fr_.98fr] md:gap-6 md:pt-0">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.32em] text-[hsl(var(--hero-copper))] md:text-xs">The table is set</p>
          <h1 className="max-w-[10ch] font-serif text-[clamp(4.5rem,11vw,9.7rem)] font-light leading-[.76] tracking-[-.055em] text-[hsl(var(--hero-paper))]">
            Cooked
            <em className="block pl-[.7em] text-[hsl(var(--hero-copper))]">with purpose.</em>
          </h1>
          <p className="mt-8 max-w-md text-sm font-light leading-7 text-[hsl(var(--hero-paper)/.66)] md:mt-10 md:text-base">
            Twenty years of fire, precision, and plant-forward imagination — served from Chef Gurvinder&apos;s kitchen to your table.
          </p>
          <motion.button
            type="button"
            onClick={onEnter}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="hero-enter-button group mt-9 inline-flex min-h-14 items-center gap-6 rounded-full border border-[hsl(var(--hero-copper)/.7)] bg-[hsl(var(--hero-copper))] px-6 py-3 text-left text-[hsl(var(--hero-ink))] transition-colors hover:bg-[hsl(var(--hero-paper))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hero-copper))] focus-visible:ring-offset-4 focus-visible:ring-offset-[hsl(var(--hero-ink))] md:mt-11"
            data-testid="button-enter-gallery"
          >
            <span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.22em] opacity-70">Enter the gallery</span>
              <span className="mt-0.5 block font-serif text-xl leading-none">See the craft</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--hero-ink)/.22)] transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight size={17} strokeWidth={1.5} />
            </span>
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto h-[21rem] w-[min(78vw,22rem)] md:h-[34rem] md:w-[min(36vw,27rem)]"
          style={reduceMotion ? undefined : { x: portraitX, y: portraitY }}
        >
          <div className="absolute -inset-5 border border-[hsl(var(--hero-paper)/.12)] md:-inset-8" />
          <div className="absolute -bottom-5 -left-5 h-28 w-28 border-b border-l border-[hsl(var(--hero-copper)/.7)] md:-bottom-8 md:-left-8 md:h-40 md:w-40" />
          <img
            src={chefPhotoPath}
            alt="Chef Gurvinder in his kitchen"
            className="hero-portrait relative h-full w-full object-cover object-top saturate-[.78]"
            data-testid="img-chef-portrait"
          />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between border-t border-[hsl(var(--hero-paper)/.28)] pt-3 md:inset-x-6 md:bottom-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.8)]">Gurvinder / 01</p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-copper))]">Chef · Nutritionist</p>
          </div>
          <motion.div
            className="absolute -right-8 top-[18%] hidden border border-[hsl(var(--hero-paper)/.18)] bg-[hsl(var(--hero-ink)/.65)] px-3 py-2 backdrop-blur-sm md:block"
            animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[hsl(var(--hero-paper)/.55)]">Signature</p>
            <p className="mt-1 font-serif text-lg text-[hsl(var(--hero-copper))]">Vegetable steakhouse</p>
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-7 left-6 z-10 flex items-center gap-3 md:bottom-10 md:left-12">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.45)]">Move to explore</span>
        <span className="h-px w-12 bg-[hsl(var(--hero-paper)/.32)]" />
      </div>
      <p className="absolute bottom-7 right-6 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.4)] md:bottom-10 md:right-12">Scroll / discover</p>
    </div>
  );
}

function EnquiryForm() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof enquirySchema>>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", email: "", phone: "", message: "" },
  });

  const onSubmit = (values: z.infer<typeof enquirySchema>) => {
    saveEnquiry(values);
    toast({
      title: "Enquiry Submitted",
      description: "Chef Gurvinder's team will contact you shortly.",
    });
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs tracking-widest text-muted-foreground">Name</FormLabel>
                <FormControl>
                  <Input placeholder="John Doe" {...field} className="rounded-none border-b-border border-x-0 border-t-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary shadow-none" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs tracking-widest text-muted-foreground">Contact Number</FormLabel>
                <FormControl>
                  <Input placeholder="+1 234 567 890" {...field} className="rounded-none border-b-border border-x-0 border-t-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary shadow-none" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="uppercase text-xs tracking-widest text-muted-foreground">Email</FormLabel>
              <FormControl>
                <Input placeholder="john@example.com" {...field} className="rounded-none border-b-border border-x-0 border-t-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary shadow-none" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="uppercase text-xs tracking-widest text-muted-foreground">Bespoke Message</FormLabel>
              <FormControl>
                <Textarea placeholder="Tell us about your culinary requirements..." {...field} className="rounded-none border-border bg-transparent focus-visible:ring-0 focus-visible:border-primary resize-none min-h-[120px]" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full md:w-auto bg-foreground text-background hover:bg-primary hover:text-primary-foreground rounded-none px-8 py-6 uppercase tracking-widest text-sm transition-all duration-300">
          Send Enquiry
        </Button>
      </form>
    </Form>
  );
}

function AdminGalleryManager({ gallery, setGallery }: { gallery: GalleryImage[], setGallery: any }) {
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const { toast } = useToast();

  const handleAdd = () => {
    if (!url) return;
    const newImg: GalleryImage = {
      id: Math.random().toString(36).slice(2),
      src: url,
      tags: tags.length ? tags : ["All"],
      addedAt: Date.now()
    };
    const newG = [newImg, ...gallery];
    setGallery(newG);
    saveGallery(newG);
    setUrl("");
    setTags([]);
    toast({ title: "Image added to gallery" });
  };

  const toggleTag = (t: string) => {
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  };

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-12 p-6 bg-card border border-primary/30 rounded-sm">
      <h3 className="font-serif text-xl mb-4 text-primary">Admin: Add to Gallery</h3>
      <div className="flex flex-col md:flex-row gap-4">
        <Input placeholder="Image URL (https://...)" value={url} onChange={e => setUrl(e.target.value)} className="flex-1 border-border focus-visible:ring-primary bg-background" />
        <div className="flex items-center gap-4 flex-wrap">
          {["Plating Style", "Textures", "Vibrant Hues"].map(t => (
            <label key={t} className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox checked={tags.includes(t)} onCheckedChange={() => toggleTag(t)} />
              {t}
            </label>
          ))}
        </div>
        <Button onClick={handleAdd} className="bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap">
          <Plus size={16} className="mr-2" /> Add Image
        </Button>
      </div>
    </motion.div>
  );
}

function AdminEnquiriesList() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  useEffect(() => {
    setEnquiries(getEnquiries());
  }, []);

  const handleDelete = (id: string) => {
    deleteEnquiry(id);
    setEnquiries(getEnquiries());
  };

  if (enquiries.length === 0) return null;

  return (
    <div className="p-8 bg-card border border-border shadow-lg">
      <h3 className="font-serif text-2xl mb-6 text-primary">Client Enquiries ({enquiries.length})</h3>
      <div className="space-y-6">
        {enquiries.map((enq) => (
          <div key={enq.id} className="pb-6 border-b border-border last:border-0 last:pb-0 relative group">
            <button onClick={() => handleDelete(enq.id)} className="absolute top-0 right-0 text-muted-foreground hover:text-destructive transition-colors">
              <Trash size={18} />
            </button>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mb-3">
              <p className="font-bold text-lg">{enq.name}</p>
              <p className="text-muted-foreground">{enq.email}</p>
              <p className="text-muted-foreground">{enq.phone}</p>
              <p className="text-xs text-muted-foreground/60 w-full">{new Date(enq.submittedAt).toLocaleString()}</p>
            </div>
            <p className="text-sm bg-background p-4 rounded-sm border border-border/50 text-foreground/80">{enq.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
