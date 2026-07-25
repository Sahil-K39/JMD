import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { menuQuery, settingsQuery } from "@/lib/queries";
import { formatMoney } from "@/lib/format";
import { resolveItemImage } from "@/lib/fallbackData";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(settingsQuery());
    context.queryClient.ensureQueryData(menuQuery());
  },
  component: Home,
});

function Home() {
  const { data: menu } = useSuspenseQuery(menuQuery());
  // Take top 3 featured items
  const featured = menu.items.filter((i) => i.is_featured && i.is_available).slice(0, 3);

  // Intersection Observer & Interactive Effects
  useEffect(() => {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-up-reveal').forEach(el => {
        revealObserver.observe(el);
    });

    // Hero Content Sequential Entrance
    setTimeout(() => document.getElementById('hero-title')?.classList.add('visible'), 200);
    setTimeout(() => document.getElementById('hero-sub')?.classList.add('visible'), 400);
    setTimeout(() => document.getElementById('hero-btns')?.classList.add('visible'), 600);

    // Magnetic Button Effect
    const handleMouseMove = (e: MouseEvent) => {
        const btn = e.currentTarget as HTMLElement;
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    };
    const handleMouseLeave = (e: MouseEvent) => {
        const btn = e.currentTarget as HTMLElement;
        btn.style.transform = 'translate(0px, 0px)';
    };

    document.querySelectorAll('.magnetic-btn').forEach(btn => {
        const element = btn as HTMLElement;
        element.addEventListener('mousemove', handleMouseMove);
        element.addEventListener('mouseleave', handleMouseLeave);
    });

    // 3D Tilt Effect for Cards
    const handleTiltMove = (e: MouseEvent) => {
        const card = e.currentTarget as HTMLElement;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };
    const handleTiltLeave = (e: MouseEvent) => {
        const card = e.currentTarget as HTMLElement;
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    };

    document.querySelectorAll('[data-tilt]').forEach(card => {
        const element = card as HTMLElement;
        element.addEventListener('mousemove', handleTiltMove);
        element.addEventListener('mouseleave', handleTiltLeave);
    });

    return () => {
      revealObserver.disconnect();
    }
  }, []);

  return (
    <SiteLayout>
      {/* Cinematic Hero Section */}
      <section className="relative h-[95vh] w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <div 
            className="w-full h-full bg-cover bg-center ken-burns" 
            style={{backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCHolqG4ZuJnJ6IShmaZfRBcfZoVUUyvBcdltfAjH3hxhAwc4x02LDsB_zkTDliwdHtfjE3gRCmzbotTR6SS5tYz1vlZVwzDLit1KeIcPaMIIwU14S52wQOPt6Mj4gg9MN_eu8OYuqG1XIrA3PoDQ1qJmh5MdiMA1IizHZ6lccAUNQDgXswCbsvuBL-298luRPn8psIvvuqLNXPiMeHVwe5ND38eMM044vionwW_3-kl0ORN7Mdn5MMTyqJ5aQ3PPjsbxjqjztWSFI')`}}
          />
          <div className="absolute inset-0 bg-black/30 dark:bg-black/50" />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl pt-16">
          <h1 id="hero-title" className="font-display-lg text-[64px] md:text-[84px] leading-[1.1] font-bold text-white mb-6 drop-shadow-2xl fade-up-reveal">
            The Art of Exquisite <br/> Daytime Dining.
          </h1>
          <p id="hero-sub" className="font-body-lg text-lg text-white/95 mb-10 max-w-2xl mx-auto fade-up-reveal text-shadow">
            Indulge in a sensory journey where culinary precision meets contemporary minimalist luxury. Crafted for those who appreciate the finer details.
          </p>
          <div id="hero-btns" className="flex flex-col sm:flex-row gap-6 justify-center items-center fade-up-reveal">
            <Link to="/menu" className="magnetic-btn bg-primary-container text-on-primary-container px-10 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl flex items-center gap-2 transition-all">
              Order Now
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
            <Link to="/reservations" className="magnetic-btn bg-transparent border-2 border-white text-white px-10 py-4 rounded-full font-bold text-lg backdrop-blur-md hover:bg-white/10 transition-all">
              Book a Table
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Signature Dishes Section */}
      <section className="py-[120px] px-6 md:px-16 bg-surface text-on-surface">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
            <div>
              <span className="text-secondary font-bold tracking-[0.1em] text-xs block mb-2 uppercase">Signature Collection</span>
              <h2 className="font-display-md text-4xl md:text-5xl font-bold text-primary tracking-tight">Masterpieces from our Kitchen</h2>
            </div>
            <Link to="/menu" className="text-primary font-bold border-b border-primary/40 hover:border-primary transition-all pb-1 flex items-center gap-2">
              View Full Menu <span className="material-symbols-outlined">east</span>
            </Link>
          </div>
          
          {featured.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant p-10 text-center text-on-surface-variant">
              No featured items available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.map((it, idx) => (
                <Link key={it.id} to="/menu" className={`glass-card rounded-xl overflow-hidden group fade-up-reveal block ${idx === 1 ? 'md:mt-12' : ''}`} data-tilt="">
                  <div className="h-80 overflow-hidden relative">
                    <div 
                      className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                      style={{backgroundImage: `url(${resolveItemImage(it)})`}}
                    />
                    {idx === 0 && <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-primary font-bold text-sm">Chef's Choice</div>}
                  </div>
                  <div className="p-8">
                    <h3 className="font-display text-2xl font-semibold text-on-surface mb-2">{it.name}</h3>
                    {it.description && <p className="font-body-md text-on-surface-variant mb-6 line-clamp-2">{it.description}</p>}
                    <div className="flex justify-between items-center mt-auto">
                      <span className="text-2xl font-medium text-secondary">{formatMoney(it.price_cents)}</span>
                      <button className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                        <span className="material-symbols-outlined">add</span>
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Parallax Visual Interlude */}
      <section 
        className="parallax-section h-[600px] w-full bg-cover bg-center flex items-center justify-center relative" 
        style={{backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBLTtuuso3MsYlBi1x_kdLK-kTMyjhr2X0SbsFtxvOL1GD4l6Vy53H4VmLlS0bgomhg1xpkq_3Jz_yPD-yH43xGDMgy5obpLn0jt77ePyP0kPQzu3TtHEVHggAxxFLtH5G8tyGdhFJLDuApXYgUnm8_ZROw7ksOLwlMSR3Edp5INC805guIIj-2Uy6DDkjr5Ch9fduVMZ-apSMSM9U4ZnJxpWxiMffOzOBhtGU2cGrnyBflg1BLrL4Bh-6u9K1QnGIwaQgJOJTk7QI')`}}
      >
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative glass-card p-12 max-w-2xl text-center rounded-2xl fade-up-reveal mx-4">
          <h3 className="font-display-md text-4xl md:text-5xl font-bold text-primary mb-4">A Sanctuary of Senses</h3>
          <p className="font-body-lg text-lg text-on-surface-variant mb-8">Designed to evoke a sense of physical depth and exclusivity. Every corner at JMD is a celebration of architectural and culinary harmony.</p>
          <Link to="/about" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform inline-block">Explore The Space</Link>
        </div>
      </section>

      {/* Experience Section (Bento Style) */}
      <section className="py-[120px] px-6 md:px-16 bg-surface-bright text-on-surface">
        <div className="max-w-[1280px] mx-auto">
          <div className="mb-16">
            <span className="text-secondary font-bold tracking-[0.1em] text-xs block mb-2 uppercase">Beyond the Plate</span>
            <h2 className="font-display-md text-4xl md:text-5xl font-bold text-primary tracking-tight">The JMD Experience</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-6 h-auto md:h-[700px]">
            <div className="md:col-span-2 md:row-span-2 glass-card rounded-2xl p-10 flex flex-col justify-end relative overflow-hidden group fade-up-reveal">
              <div 
                className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
                style={{backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCtNOuqZhT5HlUdxbWISv9aT66vgHSWyWLaY0kHo1gl7YO45fL4XA4Y2_lbBySYrsfEl99xvS03FRL0XAunJVO-wPcyAocYPrnihADHawIT1zTFCMK2m2YWwU6IFwj6weh2au6iLc7lTyrgqXmn4bNiiInmETmtJ5OHwkqk6bomNMPO8Fl5uL7RRAgmC01cqDusel2p-Iy3OAMLno7tWNvKWNee_F-g9Zn42xS8cmfF4dstnFB0Gpws7uQDRwysUTWC8axsQ_Ymp7I')`}}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
              <div className="relative z-20 text-white">
                <h4 className="font-display text-3xl font-semibold mb-2">Artisanal Coffee Lab</h4>
                <p className="font-body-md text-white/80 max-w-sm">Every bean is sourced from single-origin estates and roasted with scientific precision for a perfect morning ritual.</p>
              </div>
            </div>
            <Link to="/reservations" className="md:col-span-2 glass-card rounded-2xl p-10 flex flex-col justify-center fade-up-reveal hover:border-primary/50 transition-colors">
              <span className="material-symbols-outlined text-primary text-5xl mb-4">event_seat</span>
              <h4 className="font-display text-3xl font-semibold text-primary mb-2">Exclusive Reservations</h4>
              <p className="font-body-md text-on-surface-variant max-w-md">Priority booking for our premium window booths and private dining chambers for intimate gatherings.</p>
            </Link>
            <div className="md:col-span-1 glass-card rounded-2xl p-8 flex flex-col justify-center items-center text-center fade-up-reveal">
              <span className="material-symbols-outlined text-secondary text-4xl mb-3">auto_awesome</span>
              <h5 className="font-body-lg text-xl font-semibold text-on-surface">Curated Events</h5>
            </div>
            <div className="md:col-span-1 glass-card rounded-2xl p-8 flex flex-col justify-center items-center text-center fade-up-reveal">
              <span className="material-symbols-outlined text-secondary text-4xl mb-3">menu_book</span>
              <h5 className="font-body-lg text-xl font-semibold text-on-surface">Chef's Table</h5>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
