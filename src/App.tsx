import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Move3d } from 'lucide-react';
import {
  CONTACT_INFO,
  PROCESS_STAGES,
  SERVICES,
  WHY_CHOOSE_US,
} from './data/content';
import type { SceneControlState, SectionId } from './types/site';
import { GlobalThreeCanvas } from './components/GlobalThreeCanvas';
import { Header } from './components/Header';
import { DepthCard } from './components/DepthCard';
import { ThreeControlDock } from './components/ThreeControlDock';
import { ContactSection } from './components/ContactSection';

const SECTION_IDS: SectionId[] = [
  'hero',
  'about',
  'services',
  'why-us',
  'process',
  'contact',
];

export default function App() {
  const [sceneState, setSceneState] = useState<SceneControlState>({
    enabled3D: true,
    exploreMode: false,
    formation: 'core',
    explode: 0,
    wireframe: false,
    activeSection: 'hero',
  });

  // Start dock collapsed on narrow mobile screens to stay well under the 15% sticky height cap
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  const updateScene = useCallback((patch: Partial<SceneControlState>) => {
    setSceneState((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleDock = useCallback(() => {
    setDockCollapsed((prev) => !prev);
  }, []);

  const navigateTo = useCallback((section: SectionId) => {
    setSceneState((prev) => ({ ...prev, exploreMode: false, activeSection: section }));
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Sync active section on scroll so the cute 3D robot & camera choreography follow smoothly across every section
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setSceneState((prev) =>
                prev.activeSection === id ? prev : { ...prev, activeSection: id },
              );
            }
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.01 },
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <div className="relative min-h-screen bg-white text-[#0B0B0D] overflow-x-clip">
      {/* Persistent full-site interactive 3D WebGL stage with cute waving assistant robot */}
      <GlobalThreeCanvas state={sceneState} />

      {/* Top Navigation Bar (Strict 3-zone contract) */}
      <Header activeSection={sceneState.activeSection} onNavigate={navigateTo} />

      {/* Subtle hint banner ONLY during full-screen interactive 3D orbit mode */}
      {sceneState.exploreMode && (
        <div className="fixed top-20 left-1/2 z-40 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 text-center pointer-events-none">
          <div className="inline-block rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-medium text-[#0B0B0D] shadow-sm">
            Drag to orbit · Pinch or scroll to zoom
            <span className="hidden sm:inline"> · Esc to return</span>
          </div>
        </div>
      )}

      {/* Scrollable single-page site content (fades smoothly out when exploring full-screen 3D) */}
      <main
        className={`relative z-10 transition-opacity duration-300 ${sceneState.exploreMode ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
      >
        {/* 1. HERO SECTION */}
        <section
          id="hero"
          aria-labelledby="hero-heading"
          className="relative flex min-h-[100dvh] flex-col justify-center pt-20 pb-14 sm:pt-28 sm:pb-20 lg:pt-32"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Mobile/tablet open viewport stage so the cute waving 3D robot shines clearly above the headline */}
              {sceneState.enabled3D && (
                <div
                  className="h-[225px] sm:h-[290px] w-full lg:hidden"
                  aria-hidden="true"
                />
              )}

              <div className="rounded-xl bg-white/90 p-5 sm:bg-white/82 sm:p-6 lg:col-span-6 lg:bg-transparent lg:p-0">
                <p className="text-xs sm:text-sm font-medium text-[#DC2626]">
                  Your Digital Solutions Partner
                </p>
                <h1
                  id="hero-heading"
                  className="mt-3 sm:mt-4 font-display text-[clamp(2.1rem,5vw,4.15rem)] font-bold leading-[1.07] tracking-[-0.03em] text-[#0B0B0D]"
                >
                  Turning Ideas Into Digital Solutions
                </h1>
                <p className="mt-4 sm:mt-6 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-lg">
                  We help businesses, entrepreneurs, and individuals bring their ideas
                  to life through innovative technology, creative design, and reliable
                  digital solutions.
                </p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base">
                  From custom websites and mobile applications to business systems and
                  technical services, we deliver solutions that help you grow and succeed.
                </p>

                <div className="mt-7 sm:mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <button
                    type="button"
                    onClick={() => navigateTo('contact')}
                    className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#DC2626] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#B91C1C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
                  >
                    <span>Get a Free Quote</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo('services')}
                    className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-5 py-3 text-sm font-medium text-[#0B0B0D] transition-colors duration-150 hover:border-[#0B0B0D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
                  >
                    <span>Explore Our Services</span>
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B]">
                  <span>Web Development</span>
                  <span className="text-[#D4D4D8]" aria-hidden="true">|</span>
                  <span>Mobile Applications</span>
                  <span className="text-[#D4D4D8]" aria-hidden="true">|</span>
                  <span>Digital Solutions</span>
                  <span className="text-[#D4D4D8]" aria-hidden="true">|</span>
                  <span>Technical Services</span>
                </div>
              </div>

              {/* Right 6 columns kept open on desktop so the cute waving 3D robot takes center stage */}
              <div className="hidden lg:block lg:col-span-6 min-h-[440px]" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* 2. ABOUT US SECTION */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="relative border-t border-[#E4E4E7] bg-white/92 sm:bg-white/88 py-16 sm:py-24 lg:py-32"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#DC2626]">
                  About SmartWhizz Solutions
                </p>
                <h2
                  id="about-heading"
                  className="mt-3 text-2xl font-semibold tracking-tight text-[#0B0B0D] sm:text-4xl"
                >
                  Empowering Ideas Through Technology
                </h2>
                <div className="mt-6 border-t border-[#E4E4E7] pt-6 text-sm text-[#52525B]">
                  <p className="font-medium text-[#0B0B0D]">{CONTACT_INFO.location}</p>
                  <p className="mt-1">
                    IT Consulting · Software Development · Digital &amp; Technical Services
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateScene({ enabled3D: true, exploreMode: true })}
                  className="mt-6 inline-flex items-center gap-2 border-b border-[#0B0B0D] pb-1 text-sm font-medium text-[#0B0B0D] transition-colors hover:border-[#DC2626] hover:text-[#DC2626] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Move3d className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                  <span>Explore 3D Assistant</span>
                </button>
              </div>

              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#52525B] lg:col-span-7">
                <p>
                  SmartWhizz Solutions is an IT consulting and digital services provider
                  based in Sri Lanka, dedicated to delivering innovative, reliable, and
                  affordable technology solutions.
                </p>
                <p>
                  We specialize in developing modern websites, e-commerce platforms,
                  mobile applications, and customized software solutions tailored to meet
                  our clients&apos; unique requirements.
                </p>
                <p>
                  Beyond software development, we also provide academic technical
                  assistance, travel and hospitality solutions, and creative digital
                  services.
                </p>
                <p className="font-medium text-[#0B0B0D]">
                  Our goal is simple: to transform your ideas into practical digital
                  solutions while maintaining quality, creativity, and customer
                  satisfaction.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUR SERVICES SECTION (01–05) */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="relative border-t border-[#E4E4E7] bg-white/94 sm:bg-white/90 py-16 sm:py-24 lg:py-32"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#DC2626]">Our Services</p>
                <h2
                  id="services-heading"
                  className="mt-3 text-2xl font-semibold tracking-tight text-[#0B0B0D] sm:text-4xl"
                >
                  What We Do
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#52525B]">
                  We offer a wide range of digital and technical services to support your
                  business, education, and professional projects.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateScene({ enabled3D: true, formation: 'layers', explode: 0.45 })
                }
                className="inline-flex w-fit items-center gap-2 border-b border-[#0B0B0D] pb-1 text-sm font-medium text-[#0B0B0D] transition-colors hover:border-[#DC2626] hover:text-[#DC2626] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Expand 3D stack view</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service) => (
                <DepthCard
                  key={service.index}
                  enabled3D={sceneState.enabled3D}
                  className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-5 sm:p-7 transition-colors hover:border-[#0B0B0D]"
                >
                  <div>
                    <p className="font-mono text-xs font-medium text-[#DC2626] tabular-nums">
                      {service.index}.
                    </p>
                    <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-[#0B0B0D] sm:text-xl">
                      {service.title}
                    </h3>
                    <ul className="mt-4 space-y-2 text-sm text-[#52525B]">
                      {service.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-[1.5px] w-2.5 shrink-0 bg-[#DC2626]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {service.note && (
                    <p className="mt-5 border-t border-[#F5F5F7] pt-4 text-xs text-[#71717A]">
                      {service.note}
                    </p>
                  )}
                </DepthCard>
              ))}
            </div>
          </div>
        </section>

        {/* 4. WHY CHOOSE US SECTION */}
        <section
          id="why-us"
          aria-labelledby="why-us-heading"
          className="relative border-t border-[#E4E4E7] bg-white/92 sm:bg-white/88 py-16 sm:py-24 lg:py-32"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#DC2626]">Why Choose Us?</p>
              <h2
                id="why-us-heading"
                className="mt-3 text-2xl font-semibold tracking-tight text-[#0B0B0D] sm:text-4xl"
              >
                Why Work With SmartWhizz Solutions?
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#52525B]">
                We focus on delivering solutions that create real value for our clients.
              </p>
            </div>

            <div className="mt-10 sm:mt-14 grid grid-cols-1 border-t border-[#E4E4E7] sm:grid-cols-2 lg:grid-cols-3">
              {WHY_CHOOSE_US.map((reason) => (
                <div
                  key={reason.index}
                  className="border-b border-[#E4E4E7] py-6 sm:pr-8 sm:py-8"
                >
                  <p className="font-mono text-xs text-[#DC2626] tabular-nums">
                    {reason.index}.
                  </p>
                  <h3 className="mt-2.5 text-base font-semibold text-[#0B0B0D] sm:text-lg">
                    {reason.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                    {reason.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. OUR WORKING PROCESS SECTION (01–05) */}
        <section
          id="process"
          aria-labelledby="process-heading"
          className="relative border-t border-[#E4E4E7] bg-white/88 sm:bg-white/82 py-16 sm:py-24 lg:py-32"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="rounded-xl bg-[#0B0B0D]/95 p-6 text-white sm:p-10 lg:p-14">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-[#DC2626]">Our Working Process</p>
                  <h2
                    id="process-heading"
                    className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-4xl"
                  >
                    How We Work
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateScene({
                      enabled3D: true,
                      formation: 'network',
                      wireframe: !sceneState.wireframe,
                      exploreMode: true,
                    })
                  }
                  className="inline-flex min-h-[44px] w-full sm:w-fit items-center justify-center gap-2 rounded-md border border-white/25 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#DC2626] hover:bg-[#DC2626] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Move3d className="h-4 w-4" aria-hidden="true" />
                  <span>View 3D Network Mesh</span>
                </button>
              </div>

              <div className="mt-10 sm:mt-12 divide-y divide-white/12 border-y border-white/12">
                {PROCESS_STAGES.map((stage) => (
                  <div
                    key={stage.number}
                    className="grid grid-cols-1 gap-2 py-6 sm:gap-4 sm:py-7 md:grid-cols-12 md:items-baseline md:gap-8"
                  >
                    <div className="md:col-span-1 font-mono text-xs sm:text-sm text-[#DC2626] tabular-nums">
                      {stage.number}.
                    </div>
                    <div className="md:col-span-4">
                      <h3 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                        {stage.title}
                      </h3>
                    </div>
                    <div className="md:col-span-7">
                      <p className="text-sm leading-relaxed text-white/78">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. CALL TO ACTION SECTION */}
        <section
          aria-labelledby="cta-heading"
          className="relative border-t border-[#E4E4E7] bg-white/92 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-[#E4E4E7] bg-[#F5F5F7]/90 p-6 sm:p-10 lg:flex-row lg:items-center lg:p-12">
              <div className="max-w-2xl">
                <h2
                  id="cta-heading"
                  className="text-2xl font-semibold tracking-tight text-[#0B0B0D] sm:text-4xl"
                >
                  Have an Idea? Let&apos;s Make It Happen!
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#52525B]">
                  Whether you need a professional website, a mobile application, a custom
                  software solution, or technical assistance, SmartWhizz Solutions is
                  ready to help.
                </p>
                <p className="mt-2 text-sm sm:text-base font-medium text-[#0B0B0D]">
                  Let&apos;s discuss your project and find the right solution for your needs.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#DC2626] px-7 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#B91C1C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 7. CONTACT US SECTION */}
        <ContactSection />

        {/* 8. FOOTER */}
        <footer className="relative z-10 border-t border-[#E4E4E7] bg-white pt-12 pb-28 sm:pt-14 sm:pb-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-md">
                <div className="inline-flex h-9 w-[124px] items-center justify-center overflow-hidden rounded-md bg-[#E11B22]">
                  <img
                    src="/assets/aistudio/Logo_2aa3ef94.jpg"
                    alt="SmartWhizz Solutions logo"
                    width={124}
                    height={36}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#0B0B0D]">
                  SmartWhizz Solutions
                </p>
                <p className="mt-1 text-xs font-medium text-[#DC2626]">
                  Innovating Ideas. Building Digital Futures.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#71717A]">
                  Providing reliable web, mobile, software, and technical solutions to
                  help individuals and businesses move forward.
                </p>
              </div>

              <nav
                aria-label="Footer navigation"
                className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#52525B]"
              >
                {SECTION_IDS.filter((s) => s !== 'hero').map((id) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(id);
                    }}
                    className="transition-colors hover:text-[#0B0B0D]"
                  >
                    {id === 'why-us'
                      ? 'Why Us'
                      : id.charAt(0).toUpperCase() + id.slice(1)}
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-10 flex flex-col gap-2 border-t border-[#F5F5F7] pt-6 text-xs text-[#71717A] sm:flex-row sm:items-center sm:justify-between">
              <span>© 2026 SmartWhizz Solutions. All Rights Reserved.</span>
              <span>
                Colombo, Sri Lanka
              </span>
            </div>
          </div>
        </footer>
      </main>

      {/* Collapsible Unified 3D Control Dock */}
      <ThreeControlDock
        state={sceneState}
        collapsed={dockCollapsed}
        onToggleCollapse={toggleDock}
        onUpdate={updateScene}
      />
    </div>
  );
}
