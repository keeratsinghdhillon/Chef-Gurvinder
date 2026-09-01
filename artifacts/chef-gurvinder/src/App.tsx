import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Eye, Music, X, Trash, Plus, Linkedin, Mail, MessageCircle } from "lucide-react";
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
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black"
          >
            <motion.button
              onClick={() => setPreloaderActive(false)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              className="group flex flex-col items-center gap-6 cursor-pointer focus:outline-none"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full group-hover:bg-primary/40 transition-colors duration-700 animate-pulse"></div>
                <img src={logoPath} alt="Chef Gurvinder Logo" className="relative w-32 h-32 md:w-48 md:h-48 rounded-full border border-primary/30 object-cover" />
              </div>
              <div className="text-center space-y-2">
                <h1 className="text-white font-serif text-3xl md:text-5xl tracking-widest uppercase glow-text">Chef Gurvinder</h1>
                <p className="text-white/60 font-sans tracking-[0.2em] text-xs md:text-sm uppercase">Passion, Experience & Artistry</p>
                <p className="text-primary font-sans tracking-[0.3em] text-xs uppercase animate-pulse">Click Me</p>
              </div>
            </motion.button>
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
