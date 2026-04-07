"use client";
import { useState, useEffect } from "react";

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ─── DATA ────────────────────────────────────────────────────────────────── */

const SERVICES = [
  { num:"01", short:"Device Sales",  title:"Device Sales — Apple & Windows",      tag:"Supply",          body:"We supply brand-new and certified-refurbished Apple and Windows devices backed with full warranty and professional setup support. From MacBooks and iMacs to Windows laptops and desktops — sourced, delivered, and configured for you." },
  { num:"02", short:"Apple Repairs", title:"ACMT-Certified Apple Repairs",         tag:"Certified",       body:"Our Apple repairs are performed by ACMT-Certified Technicians — Apple Certified Macintosh Technicians — ensuring factory-level expertise and safe device handling. Screen replacements, logic board repairs, data recovery, and full diagnostics." },
  { num:"03", short:"ICT Support",   title:"ICT Support & Maintenance",            tag:"24/7 Support",    body:"Fast, reliable, and professional ICT services for individuals, offices, and institutions. System setup, troubleshooting, preventive maintenance, and ongoing technical advisory — available with 24/7 support to ensure your operations never miss a beat." },
  { num:"04", short:"Networking",    title:"Network & ICT Infrastructure",         tag:"Infrastructure",  body:"We design, supply, and deploy efficient, secure network setups that keep your office productive. LAN, Wi-Fi, structured cabling, and full ICT infrastructure for offices, schools, hotels, and institutions across Uganda." },
  { num:"05", short:"Power",         title:"Power & Backup Solutions",             tag:"Power",           body:"Stable power is essential for ICT systems. We supply and install UPS systems, surge protectors, and backup power solutions — protecting your devices and critical operations from Uganda's power instability." },
  { num:"06", short:"Software",      title:"Software Sales & Licensing",           tag:"Adobe · Microsoft", body:"We supply genuine, legally licensed software for professionals, students, and organisations. Adobe Creative Suite, Microsoft 365, Windows OS, antivirus, and productivity utilities — procured, installed, and activated." },
];

const PRODUCTS   = ["Laptops & Desktops","Apple Products","Tablets & iPads","Networking Equipment","Office Equipment","Power Solutions","Genuine Software Licenses","ICT Accessories"];
const BIDDING    = ["Preparing compliant RFQ / RFP / ITB responses","Technical & financial proposal preparation","Company profiles, policies & certifications","Timely delivery, installation & after-sales support"];
const WHY        = [["Genuine Products","Verified products with full manufacturer warranty and authentic provenance."],["ACMT-Supported","Apple Certified Macintosh Technician validation on every Apple repair."],["Transparent Pricing","Competitive, clearly structured pricing with no hidden costs."],["Professional Docs","Complete compliance documentation for institutional and tender procurement."],["Reliable Delivery","Coordinated delivery, installation, and after-sales support included."]];
const VALUES     = [{ title:"Customer Satisfaction & Reliability", body:"To consistently deliver reliable products and services that meet or exceed customer expectations through timely, dependable, and high-quality service delivery." },{ title:"Integrity & Ethical Practice", body:"To conduct all business operations with the highest level of integrity, transparency, and ethical standards while complying with legal, regulatory, and stakeholder requirements." },{ title:"Professional Excellence", body:"To maintain a highly competent and professional workforce through continuous training, certification, and adherence to defined quality standards and procedures." }];
const TEAM       = [{ name:"George Bwambale", role:"Director / CEO & Chief Technical Lead", bio:"Leading the company vision with technical expertise and innovative solutions.", img:"https://www.eagleinfosolutions.com/assets/images/team/george.png" },{ name:"Rest Mbambu", role:"Administrator & Accounts Assistant", bio:"Manages client communication, invoicing, and day-to-day office operations.", img:"https://www.eagleinfosolutions.com/assets/images/team/rest.png" },{ name:"Kakande Karim Kawooya", role:"Field Operations Lead", bio:"Handles deliveries, field operations, customer engagements, and on-site support.", img:"https://www.eagleinfosolutions.com/assets/images/team/kk.png" },{ name:"Pollar Brian", role:"Full-Stack Developer", bio:"Specialises in full-stack web development, server management, and scalable system architecture.", img:"https://www.eagleinfosolutions.com/assets/images/team/pb.jpg" }];
const PARTNERS: { name: string; desc: string }[]   = [];
const PROJECTS   = [{ tag:"Live", title:"Eagle Stays", body:"Stay Close To Nature In Uganda — A verified accommodation and booking platform digitising the hospitality sector in Kasese and the Rwenzori region.", href:"https://eaglestays.ug", live:true },{ tag:"Live", title:"MRMS", body:"A repair management system for device intake, diagnostics, client approvals, technician assignments, and end-to-end repair tracking with client-facing status updates.", href:"https://mrms-eight.vercel.app", live:true },{ tag:"Live", title:"Flowly", body:"Streamline your business operations with Flowly — automation, workflow management, and productivity tools.", href:"https://flowly.ug", live:true },{ tag:"Dev", title:"MaliYangu", body:"A comprehensive business management platform helping organizations streamline operations, finances, and customer relations.", href:"#contact", live:false },{ tag:"Dev", title:"BeiPoa", body:"E-commerce solutions enabling businesses to sell online with secure payments, inventory management, and order tracking.", href:"#contact", live:false },{ tag:"Dev", title:"SpanaBoy", body:"On-demand auto services connecting vehicle owners with mechanics, towing, and maintenance services across Uganda.", href:"#contact", live:false },{ tag:"Dev", title:"Smart Attendance", body:"A QR-based attendance and time management system for schools and institutions with analytics dashboards and administrative reporting.", href:"#contact", live:false },{ tag:"Dev", title:"SME Digitization", body:"Digital operations platforms for SACCOs and small businesses covering records, transactions, and communication through accessible local technology.", href:"#contact", live:false }];
const INDUSTRIES = ["Schools & Universities","NGOs & Development Partners","SMEs & Startups","Corporate Offices","Government Entities","Retail & Service Businesses"];
const INST_FEATS = [{ title:"Quotation Support", body:"Professional quotations with accurate product descriptions, technical specifications, and correct commercial structure for organisational procurement.", icon:<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></> },{ title:"Tender Readiness", body:"Full support for RFQs, EOIs, and formal tenders. Company profiles, compliance policies, certifications, and all procurement documentation prepared.", icon:<><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></> },{ title:"Delivery & Installation", body:"Coordinated supply, professional deployment, device configuration, and technical setup at your location anywhere across Uganda.", icon:<><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></> },{ title:"After-Sales Support", body:"Warranty management, scheduled maintenance, and responsive technical follow-up. We remain accountable long after delivery is complete.", icon:<><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 012 1.18 2 2 0 014 .03h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></> }];

/* ─── PAGE ────────────────────────────────────────────────────────────────── */

export default function Home() {
  const [scrolled,   setScrolled]   = useState(false);
  const [activeSvc,  setActiveSvc]  = useState(0);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [form,       setForm]       = useState({ name:"", org:"", email:"", phone:"", service:"", message:"" });
  const [fState,     setFState]     = useState<"idle"|"sending"|"done">("idle");

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".fade-in");
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  function send(e: React.FormEvent) {
    e.preventDefault();
    setFState("sending");
    fetch("/.netlify/functions/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          console.error("Email error:", data.error);
          alert("Failed to send: " + data.error);
          setFState("idle");
        } else {
          setFState("done");
        }
      })
      .catch((err) => {
        console.error("Request error:", err);
        setFState("idle");
      });
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@200;300;400;500;600;700;800&display=swap');

        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{width:100%;scroll-behavior:smooth}
        body{width:100%;min-height:100vh;font-family:'Manrope',-apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#111;-webkit-font-smoothing:antialiased;overflow-x:hidden}

        :root{
          --ink:#0f0f0f;
          --ink-2:#2a2a2a;
          --ink-3:#6b6b6b;
          --ink-4:#aaaaaa;
          --white:#ffffff;
          --off:#fafaf8;
          --surface:#f2f0eb;
          --rule:rgba(0,0,0,0.09);
          --gold:#C9A227;
          --gold-dark:#a8841a;
          --gold-deep:#8a6c14;
          --gold-subtle:rgba(201,162,39,0.10);
          --gold-glow:rgba(201,162,39,0.30);
          --max:100%;
          --pad:20px;
        }

        /* ── NAV ───────────────────────────────────────────────────── */
        .nav{position:fixed;top:0;left:0;right:0;z-index:500;height:66px;display:flex;align-items:center;transition:all 0.35s;border-bottom:1px solid transparent}
        .nav.up{background:rgba(255,255,255,0.97);border-bottom-color:var(--rule);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);box-shadow:0 1px 24px rgba(0,0,0,0.06)}
        .nav.up .brand-name{color:var(--ink)}
        .nav.up .brand-sub{color:var(--ink-3)}
        .nav.up .hamburger span{background:var(--ink)}
        .nav-inner{width:100%;padding:0 var(--pad);display:flex;align-items:center;justify-content:space-between;gap:40px}
        .brand{display:flex;align-items:center;gap:12px;cursor:pointer;text-decoration:none;flex-shrink:0}
        .brand-mark{width:40px;height:40px;background:var(--ink);border-radius:9px;display:flex;align-items:center;justify-content-center;overflow:hidden}
        .nav:not(.up) .brand-mark{background:transparent}
        .brand-mark img{width:32px;height:32px;object-fit:contain;filter:invert(1)}
        .brand-name{font-size:15px;font-weight:700;letter-spacing:-0.02em;line-height:1.15}
        .nav:not(.up) .brand-name{color:#fff}
        .brand-sub{font-size:10px;font-weight:500;letter-spacing:0.04em;margin-top:1px}
        .nav:not(.up) .brand-sub{color:rgba(255,255,255,0.5)}
        .nav-links{display:flex;gap:2px;align-items:center;flex:1;justify-content:center}
        .nav:not(.up) .nav-links a{color:rgba(255,255,255,0.8)}
        .nav:not(.up) .nav-links a:hover{color:#fff;background:rgba(255,255,255,0.1)}
        .nav-links a{background:none;border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:13px;font-weight:500;color:var(--ink-2);padding:7px 14px;border-radius:8px;transition:all 0.15s;text-decoration:none;white-space:nowrap}
        .nav-links a:hover{color:var(--ink);background:var(--surface)}
        .nav-right{display:flex;gap:10px;align-items:center;flex-shrink:0}
        .nav:not(.up) .nav-ghost{background:none;border:1px solid rgba(255,255,255,0.2);color:#fff}
        .nav:not(.up) .nav-ghost:hover{border-color:var(--gold);color:var(--gold)}
        .nav:not(.up) .nav-cta{background:var(--gold);color:var(--ink)}
        .nav-ghost{background:none;border:1.5px solid var(--rule);cursor:pointer;font-family:'Manrope',sans-serif;font-size:13px;font-weight:600;color:var(--ink-2);padding:8px 18px;border-radius:8px;transition:all 0.15s}
        .nav-ghost:hover{border-color:var(--gold);color:var(--ink)}
        .nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold-dark));border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:13px;font-weight:700;color:var(--ink);padding:9px 20px;border-radius:10px;transition:all 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .nav-cta::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .nav-cta:hover::before{transform:translateX(100%)}
        .nav-cta:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(201,162,39,0.35)}
        .hamburger{display:none;background:none;border:none;cursor:pointer;padding:6px;flex-direction:column;gap:5px}
        .hamburger span{display:block;width:20px;height:1.5px;background:var(--ink);border-radius:2px}
        .nav:not(.up) .hamburger span{background:#fff}
        .mob-overlay{display:none;position:fixed;inset:0;z-index:499;background:rgba(255,255,255,0.98);flex-direction:column;padding:88px 36px 40px}
        .mob-overlay.show{display:flex}
        .mob-link{background:none;border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:20px;font-weight:300;color:var(--ink);text-align:left;padding:16px 0;border-bottom:1px solid var(--rule);transition:color 0.15s}
        .mob-link:hover{color:var(--gold)}

        /* ── HERO ──────────────────────────────────────────────────── */
        .hero{background:var(--ink);min-height:100vh;display:flex;align-items:flex-end;position:relative;overflow:hidden;padding-bottom:80px}
        .hero-grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px);background-size:72px 72px;mask-image:radial-gradient(ellipse 80% 70% at 50% 30%,black 30%,transparent 100%)}
        .hero-glow{position:absolute;top:10%;right:8%;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.14),transparent 68%);pointer-events:none;animation:heroGlow 8s ease-in-out infinite alternate}
        .hero-glow-2{position:absolute;bottom:-15%;left:-5%;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.05),transparent 65%);pointer-events:none;animation:heroGlow2 10s ease-in-out infinite alternate}
        @keyframes heroGlow{0%{transform:translate(0,0) scale(1)}100%{transform:translate(-30px,20px) scale(1.15)}}
        @keyframes heroGlow2{0%{transform:translate(0,0) scale(1)}100%{transform:translate(20px,-15px) scale(1.1)}}
        .hero-inner{flex:1;width:100%;padding:0 var(--pad);display:grid;grid-template-columns:1.15fr 0.85fr;gap:60px;align-items:flex-end;position:relative;z-index:2}
        .hero-overline{display:inline-flex;align-items:center;gap:10px;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:rgba(201,162,39,0.85);margin-bottom:28px}
        .hero-overline-rule{width:24px;height:1px;background:var(--gold);flex-shrink:0}
        .hero-h1{font-size:clamp(46px,5.5vw,74px);font-weight:200;line-height:1.07;letter-spacing:-0.04em;color:#fff;margin-bottom:26px}
        .hero-h1 b{font-weight:800}
        .hero-h1 span{color:var(--gold)}
        .hero-body{font-size:17px;font-weight:300;color:rgba(255,255,255,0.65);line-height:1.82;margin-bottom:40px;letter-spacing:-0.005em}
        .hero-actions{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:52px}
        .btn-primary{background:linear-gradient(135deg,var(--gold),var(--gold-dark));color:var(--ink);border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:14px;font-weight:700;padding:14px 28px;border-radius:10px;transition:all 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .btn-primary::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .btn-primary:hover::before{transform:translateX(100%)}
        .btn-primary:hover{transform:translateY(-2px);box-shadow:0 10px 32px rgba(201,162,39,0.35)}
        .btn-ghost{background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.82);border:1px solid rgba(255,255,255,0.14);cursor:pointer;font-family:'Manrope',sans-serif;font-size:14px;font-weight:500;padding:14px 28px;border-radius:8px;transition:all 0.2s}
        .btn-ghost:hover{background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.28)}
        .hero-contact-bar{display:flex;gap:24px;flex-wrap:wrap}
        .hero-contact-item{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:rgba(255,255,255,0.65)}
        .hero-contact-item a{color:rgba(255,255,255,0.85);text-decoration:none;transition:color 0.15s}
        .hero-contact-item a:hover{color:var(--gold)}
        .hero-contact-item svg{width:14px;height:14px;stroke:var(--gold);fill:none;stroke-width:2;flex-shrink:0}
        .hero-panel{display:flex;flex-direction:column;gap:2px;padding-bottom:4px}
        .hero-kpi{border:1px solid rgba(201,162,39,0.18);background:rgba(201,162,39,0.06);border-radius:14px;padding:20px 24px;display:flex;align-items:center;justify-content:space-between;transition:all 0.3s;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
        .hero-kpi:hover{background:rgba(201,162,39,0.12);border-color:rgba(201,162,39,0.35);transform:translateX(4px);box-shadow:0 4px 20px rgba(201,162,39,0.1)}
        .kpi-val{font-size:26px;font-weight:200;letter-spacing:-0.04em;color:#fff;margin-bottom:2px}
        .kpi-label{font-size:11px;font-weight:500;color:rgba(255,255,255,0.65);letter-spacing:0.02em}
        .kpi-icon svg{width:22px;height:22px;stroke:rgba(201,162,39,0.3);fill:none;stroke-width:1.5}
        .hero-services-mini{border:1px solid rgba(201,162,39,0.12);background:rgba(201,162,39,0.03);border-radius:12px;padding:20px 24px;margin-top:2px}
        .hsm-head{font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:rgba(201,162,39,0.45);margin-bottom:12px}
        .hsm-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}
        .hsm-chip{font-size:12px;font-weight:500;color:rgba(255,255,255,0.65);padding:8px 12px;border-radius:7px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06)}

        /* ── TICKER ────────────────────────────────────────────────── */
        .ticker{background:#111;border-top:1px solid rgba(201,162,39,0.2);border-bottom:1px solid rgba(201,162,39,0.2);padding:13px 0;overflow:hidden;white-space:nowrap}
        .ticker-track{display:inline-flex;animation:ticker 32s linear infinite}
        .ticker-track:hover{animation-play-state:paused}
        @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
        .ticker-item{font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold);padding:0 28px}
        .ticker-sep{color:rgba(201,162,39,0.4)}

        /* ── SHARED ────────────────────────────────────────────────── */
        .sec{padding:100px var(--pad);position:relative}
        .sec::before{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);width:60px;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);opacity:0.3}
        .sec:first-of-type::before{display:none}
        .sec-sm{padding:72px var(--pad)}
        .wrap{width:100%}
        .bg-w{background:var(--white)}
        .bg-off{background:var(--off)}
        .bg-surf{background:var(--surface)}
        .bg-dark{background:var(--ink)}
        .sec-label{display:flex;align-items:center;gap:10px;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold);margin-bottom:16px}
        .sec-rule{width:20px;height:1.5px;background:var(--gold);flex-shrink:0}
        .h2{font-size:clamp(30px,3.8vw,50px);font-weight:200;letter-spacing:-0.03em;color:var(--ink);line-height:1.1;margin-bottom:18px}
        .h2 b{font-weight:800}
        .h2-w{color:#fff}
        .lead{font-size:17px;font-weight:300;color:var(--ink-3);line-height:1.8;letter-spacing:-0.005em}
        .lead-w{color:rgba(255,255,255,0.46)}

        /* ── ABOUT ─────────────────────────────────────────────────── */
        .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:100px;align-items:start}
        .about-body{font-size:16px;font-weight:300;color:var(--ink-3);line-height:1.85;margin-bottom:16px;letter-spacing:-0.005em}
        .about-nums{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:var(--rule);border:1px solid var(--rule);border-radius:14px;overflow:hidden;margin-top:40px}
        .an{background:var(--white);padding:24px 20px;transition:background 0.15s}
        .an:hover{background:var(--off)}
        .an-val{font-size:32px;font-weight:200;letter-spacing:-0.04em;color:var(--gold);margin-bottom:4px}
        .an-label{font-size:12px;font-weight:500;color:var(--ink-3)}
        .values-list{display:flex;flex-direction:column;gap:0;border:1px solid var(--rule);border-radius:16px;overflow:hidden}
        .value-row{padding:24px 28px;border-bottom:1px solid var(--rule);display:flex;gap:18px;align-items:flex-start;transition:background 0.15s}
        .value-row:last-child{border-bottom:none}
        .value-row:hover{background:var(--off)}
        .value-num{font-size:11px;font-weight:700;color:var(--gold);letter-spacing:0.06em;flex-shrink:0;padding-top:2px;width:22px}
        .value-title{font-size:14px;font-weight:700;color:var(--ink);margin-bottom:6px;letter-spacing:-0.01em}
        .value-body{font-size:13px;font-weight:400;color:var(--ink-3);line-height:1.75}

        /* ── SERVICES ──────────────────────────────────────────────── */
        .svc-layout{display:grid;grid-template-columns:260px 1fr;gap:0;border:1px solid var(--rule);border-radius:24px;overflow:hidden;margin-top:52px;box-shadow:0 4px 30px rgba(0,0,0,0.04)}
        .svc-sidebar{background:var(--off);border-right:1px solid var(--rule);padding:8px}
        .svc-btn{width:100%;text-align:left;background:none;border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:13px;font-weight:500;color:var(--ink-3);padding:13px 16px;border-radius:10px;transition:all 0.15s;display:flex;align-items:center;gap:12px}
        .svc-btn:hover{background:var(--surface);color:var(--ink)}
        .svc-btn.on{background:var(--white);color:var(--ink);font-weight:700;box-shadow:0 1px 8px rgba(0,0,0,0.06)}
        .svc-btn-num{font-size:11px;font-weight:600;color:var(--ink-4);flex-shrink:0;font-variant-numeric:tabular-nums}
        .svc-btn.on .svc-btn-num{color:var(--gold)}
        .svc-content{background:var(--white);padding:52px}
        .svc-content-num{font-size:11px;font-weight:700;letter-spacing:0.14em;color:var(--gold);text-transform:uppercase;margin-bottom:12px}
        .svc-tag{display:inline-block;background:var(--gold-subtle);color:var(--gold-dark);font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:5px 10px;border-radius:5px;margin-bottom:16px}
        .svc-title{font-size:28px;font-weight:300;letter-spacing:-0.025em;color:var(--ink);line-height:1.2;margin-bottom:18px}
        .svc-body{font-size:16px;font-weight:300;color:var(--ink-3);line-height:1.85;margin-bottom:36px;letter-spacing:-0.005em}
        .svc-cta{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700;color:var(--gold);background:none;border:none;cursor:pointer;padding:0;font-family:'Manrope',sans-serif;transition:gap 0.15s;letter-spacing:-0.01em}
        .svc-cta:hover{gap:14px}
        .svc-cta svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2}

        /* ── SUPPLY CHAIN ──────────────────────────────────────────── */
        .supply-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:52px}
        .supply-panel{background:var(--white);border:1px solid var(--rule);border-radius:16px;padding:32px}
        .sp-title{font-size:16px;font-weight:700;color:var(--ink);margin-bottom:6px;letter-spacing:-0.01em}
        .sp-sub{font-size:13px;font-weight:400;color:var(--ink-3);margin-bottom:20px}
        .sp-list{display:flex;flex-direction:column;gap:10px}
        .sp-item{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:500;color:var(--ink-2)}
        .sp-dot{width:5px;height:5px;border-radius:50%;background:var(--gold);flex-shrink:0}
        .why-panel{background:var(--ink);border:1px solid rgba(201,162,39,0.25);border-radius:20px;padding:36px;position:relative;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.15)}
        .why-panel::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.15),transparent 65%)}
        .why-panel::after{content:'';position:absolute;inset:0;border-radius:20px;background:linear-gradient(135deg,rgba(201,162,39,0.03),transparent);pointer-events:none}
        .why-title{font-size:16px;font-weight:700;color:var(--gold);margin-bottom:6px;letter-spacing:-0.01em;position:relative;z-index:1}
        .why-sub{font-size:13px;font-weight:400;color:rgba(255,255,255,0.35);margin-bottom:20px;position:relative;z-index:1}
        .why-list{display:flex;flex-direction:column;gap:14px;position:relative;z-index:1}
        .why-item-t{font-size:13px;font-weight:600;color:rgba(255,255,255,0.85);margin-bottom:3px}
        .why-item-d{font-size:12px;font-weight:300;color:rgba(255,255,255,0.35);line-height:1.7}

        /* ── TEAM ──────────────────────────────────────────────────── */
        .team-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:52px}
        .team-card{background:var(--white);border:1px solid var(--rule);border-radius:20px;overflow:hidden;transition:all 0.35s;position:relative}
        .team-card:hover{transform:translateY(-8px);box-shadow:0 20px 50px rgba(0,0,0,0.12);border-color:rgba(201,162,39,0.4)}
        .team-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,var(--gold),transparent);opacity:0;transition:opacity 0.3s}
        .team-card:hover::after{opacity:1}
        .team-img{width:100%;aspect-ratio:1;object-fit:cover;object-position:top;background:var(--surface);display:block}
        .team-placeholder{width:100%;aspect-ratio:1;background:linear-gradient(135deg,#1a1a1a,#2a2a2a);display:flex;align-items:center;justify-content:center;position:relative}
        .team-placeholder::before{content:'';position:absolute;inset:12px;border-radius:50%;border:2px solid rgba(201,162,39,0.2)}
        .team-placeholder svg{width:48px;height:48px;stroke:rgba(201,162,39,0.4);fill:none;stroke-width:1.2}
        .team-body{padding:22px}
        .team-name{font-size:15px;font-weight:700;color:var(--ink);margin-bottom:4px;letter-spacing:-0.01em}
        .team-role{font-size:12px;font-weight:600;color:var(--gold);margin-bottom:10px}
        .team-bio{font-size:13px;font-weight:400;color:var(--ink-3);line-height:1.7}
        .team-footer{text-align:center;margin-top:48px}
        .team-footer p{font-size:15px;font-weight:400;color:var(--ink-3);margin-bottom:16px}

        /* ── PARTNERS ──────────────────────────────────────────────── */
        .partners-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:36px}
        .partner-card{border:1px solid var(--rule);border-radius:14px;padding:28px 22px;background:var(--white);transition:all 0.2s;text-align:center}
        .partner-card:hover{border-color:var(--gold);transform:translateY(-3px);box-shadow:0 8px 28px rgba(0,0,0,0.07)}
        .partner-name{font-size:16px;font-weight:700;color:var(--ink);margin-bottom:6px;letter-spacing:-0.01em}
        .partner-desc{font-size:12px;font-weight:400;color:var(--ink-3)}

        /* ── PROJECTS ──────────────────────────────────────────────── */
        .projects-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:52px}
        .proj-card{border:1px solid var(--rule);border-radius:18px;padding:28px;display:flex;flex-direction:column;background:var(--white);transition:all 0.3s;position:relative;overflow:hidden}
        .proj-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);opacity:0;transition:opacity 0.3s}
        .proj-card:hover::before{opacity:1}
        .proj-card:hover{transform:translateY(-6px);box-shadow:0 16px 44px rgba(0,0,0,0.1);border-color:rgba(201,162,39,0.3)}
        .proj-card.feat{background:var(--ink);border-color:rgba(201,162,39,0.2)}
        .proj-card.feat:hover{border-color:rgba(201,162,39,0.4);box-shadow:0 12px 36px rgba(0,0,0,0.25)}
        .proj-badge{font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:5px 10px;border-radius:5px;margin-bottom:16px;display:inline-block}
        .tag-live{background:var(--gold-subtle);color:var(--gold-dark)}
        .proj-card.feat .tag-live{background:rgba(201,162,39,0.15);color:var(--gold)}
        .tag-dev{background:var(--surface);color:var(--ink-3)}
        .proj-title{font-size:20px;font-weight:600;letter-spacing:-0.02em;color:var(--ink);margin-bottom:10px}
        .proj-card.feat .proj-title{color:#fff}
        .proj-body{font-size:13px;font-weight:400;color:var(--ink-3);line-height:1.75;flex:1;margin-bottom:24px}
        .proj-card.feat .proj-body{color:rgba(255,255,255,0.38)}
        .proj-link{font-size:13px;font-weight:700;color:var(--gold);display:inline-flex;align-items:center;gap:6px;text-decoration:none;background:none;border:none;cursor:pointer;padding:0;font-family:'Manrope',sans-serif;transition:gap 0.15s}
        .proj-link:hover{gap:10px}
        .proj-link svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2.2}

        /* ── INSTITUTIONAL ─────────────────────────────────────────── */
        .inst-section{background:linear-gradient(135deg,#0a0a0f 0%,#0d0d0d 100%);position:relative;overflow:hidden}
        .inst-section::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.015) 1px,transparent 1px);background-size:64px 64px;animation:gridPulse 12s ease-in-out infinite}
        .inst-section::after{content:'';position:absolute;top:-20%;right:-5%;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.1),transparent 60%);pointer-events:none;animation:instGlow 10s ease-in-out infinite alternate}
        @keyframes gridPulse{0%,100%{opacity:1}50%{opacity:0.5}}
        @keyframes instGlow{0%{transform:translate(0,0) scale(1)}100%{transform:translate(-20px,15px) scale(1.1)}}
        .inst-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center;position:relative;z-index:1}
        .inst-feats{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(201,162,39,0.1);border-radius:16px;overflow:hidden}
        .inst-feat{background:rgba(255,255,255,0.025);padding:28px;transition:background 0.15s}
        .inst-feat:hover{background:rgba(255,255,255,0.055)}
        .if-icon{color:var(--gold);margin-bottom:12px}
        .if-icon svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.8}
        .if-t{font-size:14px;font-weight:600;color:rgba(255,255,255,0.88);margin-bottom:7px}
        .if-b{font-size:13px;font-weight:300;color:rgba(255,255,255,0.36);line-height:1.72}
        .inst-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:36px}
        .btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold-dark));color:var(--ink);border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:14px;font-weight:700;padding:12px 24px;border-radius:10px;transition:all 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .btn-gold::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .btn-gold:hover::before{transform:translateX(100%)}
        .btn-gold:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(201,162,39,0.35)}
        .btn-ghost-dark{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.14);cursor:pointer;font-family:'Manrope',sans-serif;font-size:14px;font-weight:500;color:rgba(255,255,255,0.75);padding:12px 24px;border-radius:8px;transition:all 0.15s}
        .btn-ghost-dark:hover{background:rgba(255,255,255,0.09);border-color:rgba(255,255,255,0.28)}

        /* ── INDUSTRIES + DOCS ─────────────────────────────────────── */
        .mid-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
        .mid-panel{background:var(--white);border:1px solid var(--rule);border-radius:20px;padding:44px}
        .ind-chips{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px}
        .ind-chip{border:1px solid var(--rule);border-radius:10px;padding:14px 16px;font-size:13px;font-weight:500;color:var(--ink-2);background:var(--off);transition:all 0.15s}
        .ind-chip:hover{border-color:var(--gold);color:var(--ink);background:#fff}
        .doc-tags{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 28px}
        .doc-tag{background:var(--off);border:1px solid var(--rule);border-radius:6px;padding:7px 14px;font-size:12px;font-weight:500;color:var(--ink-3)}
        .btn-ink{background:var(--gold);color:var(--ink);border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:14px;font-weight:700;padding:12px 24px;border-radius:8px;transition:all 0.15s;letter-spacing:-0.01em}
        .btn-ink:hover{background:var(--gold-dark);transform:translateY(-1px);box-shadow:0 4px 16px var(--gold-glow)}

        /* ── CONTACT ───────────────────────────────────────────────── */
        .contact-grid{display:grid;grid-template-columns:0.85fr 1.15fr;gap:100px;align-items:start}
        .contact-facts{margin-top:36px;border:1px solid var(--rule);border-radius:14px;overflow:hidden}
        .c-row{display:grid;grid-template-columns:100px 1fr;gap:12px;align-items:center;padding:18px 22px;border-bottom:1px solid var(--rule);background:var(--white);transition:background 0.15s}
        .c-row:last-child{border-bottom:none}
        .c-row:hover{background:var(--off)}
        .c-lbl{font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--ink-4)}
        .c-val{font-size:14px;font-weight:500;color:var(--ink)}
        .c-val a{color:var(--gold);text-decoration:none}
        .c-val a:hover{text-decoration:underline}
        .social-row{display:flex;gap:10px;margin-top:28px}
        .soc{width:38px;height:38px;border:1px solid var(--rule);border-radius:9px;display:flex;align-items:center;justify-content:center;color:var(--ink-3);text-decoration:none;transition:all 0.15s}
        .soc:hover{background:var(--gold);color:var(--ink);border-color:var(--gold)}
        .soc svg{width:15px;height:15px;fill:currentColor;stroke:currentColor;stroke-width:1.5}
        .form-panel{background:var(--off);border:1px solid var(--rule);border-radius:24px;padding:48px;position:relative;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.04)}
        .form-panel::before{content:'';position:absolute;top:-80px;right:-80px;width:250px;height:250px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.08),transparent 60%);pointer-events:none}
        .form-title{font-size:22px;font-weight:300;letter-spacing:-0.02em;color:var(--ink);margin-bottom:6px}
        .form-sub{font-size:14px;font-weight:400;color:var(--ink-3);margin-bottom:32px}
        .frow{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
        .field{display:flex;flex-direction:column;gap:7px;margin-bottom:14px}
        .f-lbl{font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--ink-3)}
        .f-inp{background:var(--white);border:1.5px solid var(--rule);border-radius:10px;padding:13px 16px;font-family:'Manrope',sans-serif;font-size:14px;font-weight:400;color:var(--ink);outline:none;transition:border-color 0.15s,box-shadow 0.15s;width:100%;appearance:none;-webkit-appearance:none}
        .f-inp:focus{border-color:var(--gold);box-shadow:0 0 0 3px var(--gold-subtle)}
        .f-inp::placeholder{color:var(--ink-4)}
        textarea.f-inp{min-height:130px;resize:vertical}
        .f-sub{width:100%;background:linear-gradient(135deg,var(--gold),var(--gold-dark));color:var(--ink);border:none;cursor:pointer;font-family:'Manrope',sans-serif;font-size:15px;font-weight:700;padding:15px;border-radius:12px;transition:all 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .f-sub::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .f-sub:hover::before{transform:translateX(100%)}
        .f-sub:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(201,162,39,0.35)}
        .f-sub:disabled{opacity:0.5;cursor:default;transform:none;box-shadow:none}
        .f-done{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:70px 20px;text-align:center;gap:16px}
        .f-done-icon{width:56px;height:56px;border-radius:50%;background:var(--gold-subtle);display:flex;align-items:center;justify-content:center;color:var(--gold)}
        .f-done-icon svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.8}
        .f-done-t{font-size:20px;font-weight:300;letter-spacing:-0.02em;color:var(--ink)}
        .f-done-b{font-size:14px;font-weight:400;color:var(--ink-3)}

        /* ── FOOTER ────────────────────────────────────────────────── */
        .footer{background:var(--ink)}
        .footer-top{width:100%;padding:68px var(--pad) 52px;display:grid;grid-template-columns:1.7fr 1fr 1fr 1fr;gap:52px;border-bottom:1px solid rgba(201,162,39,0.1)}
        .f-name{font-size:16px;font-weight:700;letter-spacing:-0.02em;color:#fff;margin-bottom:10px}
        .f-desc{font-size:13px;font-weight:300;color:rgba(255,255,255,0.28);line-height:1.8;margin-bottom:20px}
        .f-detail{font-size:12px;font-weight:400;color:rgba(255,255,255,0.22);line-height:2}
        .f-detail a{color:rgba(255,255,255,0.38);text-decoration:none}
        .f-detail a:hover{color:var(--gold)}
        .f-col-h{font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(201,162,39,0.45);margin-bottom:20px}
        .f-links{display:flex;flex-direction:column;gap:12px}
        .f-lnk{font-size:13px;font-weight:400;color:rgba(255,255,255,0.35);background:none;border:none;cursor:pointer;text-align:left;padding:0;text-decoration:none;transition:color 0.15s;font-family:'Manrope',sans-serif}
        .f-lnk:hover{color:var(--gold)}
        .footer-bottom{width:100%;padding:26px var(--pad);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
        .f-copy{font-size:12px;font-weight:300;color:rgba(255,255,255,0.65)}
        .f-sister{font-size:12px;font-weight:300;color:rgba(255,255,255,0.65)}
        .f-sister a{color:var(--gold);text-decoration:none}
        .f-sister a:hover{text-decoration:underline}

        /* ── RESPONSIVE ────────────────────────────────────────────── */
        .fade-in{opacity:0;transform:translateY(24px);transition:opacity 0.7s ease,transform 0.7s ease}
        .fade-in.visible{opacity:1;transform:translateY(0)}
        @media(max-width:1100px){
          :root{--pad:36px}
          .hero-inner{grid-template-columns:1fr}
          .hero-panel{display:none}
          .about-grid,.inst-grid,.contact-grid{grid-template-columns:1fr;gap:52px}
          .supply-grid{grid-template-columns:1fr 1fr}
          .team-grid{grid-template-columns:1fr 1fr}
          .partners-grid,.projects-grid{grid-template-columns:1fr 1fr}
          .footer-top{grid-template-columns:1fr 1fr;gap:36px}
          .svc-layout{grid-template-columns:220px 1fr}
        }
        @media(max-width:768px){
          :root{--pad:22px}
          .nav-links,.nav-right{display:none}
          .hamburger{display:flex}
          .hero{padding-bottom:60px}
          .hero-h1{font-size:38px}
          .hero-contact-bar{flex-direction:column;gap:12px}
          .sec{padding:70px var(--pad)}
          .svc-layout{grid-template-columns:1fr}
          .svc-sidebar{border-right:none;border-bottom:1px solid var(--rule);display:flex;flex-wrap:wrap;gap:6px;padding:12px}
          .svc-btn{flex:1;min-width:110px;justify-content:center}
          .svc-btn-num{display:none}
          .svc-content{padding:32px}
          .supply-grid{grid-template-columns:1fr}
          .team-grid{grid-template-columns:1fr 1fr}
          .partners-grid,.projects-grid{grid-template-columns:1fr 1fr}
          .mid-grid{grid-template-columns:1fr}
          .ind-chips{grid-template-columns:1fr}
          .frow{grid-template-columns:1fr}
          .footer-top{grid-template-columns:1fr;gap:32px}
          .footer-bottom{flex-direction:column;align-items:flex-start}
          .about-nums{grid-template-columns:1fr 1fr}
        }
        @media(max-width:480px){
          .team-grid,.partners-grid,.projects-grid{grid-template-columns:1fr}
        }
      `}</style>

      {/* ── NAV ── */}
      <header className={`nav${scrolled?" up":""}`}>
        <div className="nav-inner">
          <a className="brand" onClick={()=>scrollTo("top")}>
            <div className="brand-mark">
              <img src="/Eagle Logo Black.png" alt="Eagle Logo" />
            </div>
            <div>
              <div className="brand-name">Eagle Info Solutions</div>
              <div className="brand-sub">ICT Supply · Repairs · Institutional Support</div>
            </div>
          </a>
          <nav className="nav-links">
            {["About","Services","Products","Team","Projects","Contact"].map(l=>(
              <a key={l} onClick={()=>scrollTo(l.toLowerCase())}>{l}</a>
            ))}
          </nav>
          <div className="nav-right">
            <a href="/Eagle_Info_Solutions_Company_Profile_2025.pdf" target="_blank" rel="noopener noreferrer" className="nav-ghost" style={{textDecoration:"none"}}>Company Profile</a>
            <button className="nav-cta"  onClick={()=>scrollTo("contact")}>Get a Quote</button>
          </div>
          <button className="hamburger" onClick={()=>setMenuOpen(true)} aria-label="Menu"><span/><span/><span/></button>
        </div>
      </header>

      {/* ── MOBILE MENU ── */}
      <div className={`mob-overlay${menuOpen?" show":""}`}>
        <button className="mob-link" style={{fontSize:"12px",fontWeight:600,letterSpacing:"0.1em",color:"var(--ink-3)",borderBottom:"none"}} onClick={()=>setMenuOpen(false)}>✕ CLOSE</button>
        {["About","Services","Products","Team","Projects","Contact"].map(l=>(
          <button key={l} className="mob-link" onClick={()=>{scrollTo(l.toLowerCase());setMenuOpen(false)}}>{l}</button>
        ))}
        <button className="btn-gold" style={{marginTop:"28px",width:"100%",padding:"16px"}} onClick={()=>{scrollTo("contact");setMenuOpen(false)}}>Get a Quote</button>
      </div>

      {/* ── HERO ── */}
      <section id="top" className="hero">
        <div className="hero-grid-bg"/>
        <div className="hero-glow"/>
        <div className="hero-glow-2"/>
        <div className="hero-inner">
          <div>
            <div className="hero-overline"><span className="hero-overline-rule"/>Eagle Info Solutions SMC Limited · Kampala, Uganda</div>
            <h1 className="hero-h1"><b>Delivering excellence</b><br/>in <span>IT solutions.</span></h1>
            <p className="hero-body">We deliver reliable ICT products and services backed by 24/7 support to ensure your business operations never miss a beat. Genuine Apple &amp; Windows devices, ACMT-certified repairs, network infrastructure, and full institutional supply support across Uganda.</p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={()=>scrollTo("contact")}>Request a Quotation</button>
              <button className="btn-ghost"   onClick={()=>scrollTo("services")}>Our Services</button>
            </div>
            <div className="hero-contact-bar">
              <div className="hero-contact-item">
                <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 012 1.18 2 2 0 014 .03h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                <a href="tel:+256772006344">+256 772 006 344</a>
              </div>
              <div className="hero-contact-item">
                <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>
                <a href="mailto:info@eagleinfosolutions.com">info@eagleinfosolutions.com</a>
              </div>
              <div className="hero-contact-item">
                <svg viewBox="0 0 24 24"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0112 2a8 8 0 018 8.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>Shop L28, Nalubega Complex, Kampala</span>
              </div>
            </div>
          </div>
          <div className="hero-panel">
            {[{val:"ACMT",label:"Apple Macintosh Certified Technicians",icon:<><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></>},{val:"24/7",label:"Technical support availability",icon:<><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></>},{val:"6+",label:"Core service lines",icon:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>},{val:"NGO·Gov",label:"Institutional procurement ready",icon:<><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>}].map(k=>(
              <div key={k.label} className="hero-kpi">
                <div><div className="kpi-val">{k.val}</div><div className="kpi-label">{k.label}</div></div>
                <div className="kpi-icon"><svg viewBox="0 0 24 24">{k.icon}</svg></div>
              </div>
            ))}
            <div className="hero-services-mini">
              <div className="hsm-head">Our services</div>
              <div className="hsm-grid">
                {["Device Sales","Apple Repairs","ICT Support","Networking","Power Solutions","Software"].map(s=>(
                  <div key={s} className="hsm-chip">{s}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="ticker">
        <div className="ticker-track">
          {["Eagle Info Solutions","ACMT-Certified Apple Repairs","Device Sales","ICT Support & Maintenance","Network & Infrastructure","Power & Backup Solutions","Software Licensing","Institutional Procurement","Tender Ready","24/7 Support","Kampala Uganda","eagleinfosolutions.com",
            "Eagle Info Solutions","ACMT-Certified Apple Repairs","Device Sales","ICT Support & Maintenance","Network & Infrastructure","Power & Backup Solutions","Software Licensing","Institutional Procurement","Tender Ready","24/7 Support","Kampala Uganda","eagleinfosolutions.com"
          ].map((t,i)=><span key={i} className="ticker-item">{t} <span className="ticker-sep">·</span></span>)}
        </div>
      </div>

      {/* ── ABOUT ── */}
      <section id="about" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="about-grid">
            <div>
              <div className="sec-label"><span className="sec-rule"/>About Us</div>
              <h2 className="h2">A leading ICT & device solutions company <b>dedicated to Uganda.</b></h2>
              <p className="about-body">Eagle Info Solutions is a leading ICT and device solutions company dedicated to delivering reliable, high-quality technology products and services across Uganda. We specialise in the supply of premium Apple and Windows computers, complemented by ACMT-certified Apple repair and maintenance services that meet global standards for quality and safety.</p>
              <p className="about-body">Beyond hardware, we provide comprehensive ICT support services including system setup and maintenance, network support, software licensing, and ongoing technical advisory services tailored to homes, schools, SMEs, NGOs, and corporate organisations.</p>
              <p className="about-body">We also support institutions and businesses with professional tender and bidding supplies, ensuring compliance, accuracy, and timely delivery for both public and private sector engagements. Our approach combines in-house professionals with carefully vetted outsourced specialists, delivering scalable, client-ready solutions with efficiency, accountability, and innovation.</p>
              <div className="about-nums">
                {[["ACMT","Apple Certified"],["24/7","Support Available"],["6+","Service Lines"]].map(([v,l])=>(
                  <div key={l} className="an"><div className="an-val">{v}</div><div className="an-label">{l}</div></div>
                ))}
              </div>
            </div>
            <div>
              <div className="sec-label"><span className="sec-rule"/>Our Values</div>
              <div className="values-list">
                {VALUES.map((v,i)=>(
                  <div key={v.title} className="value-row">
                    <div className="value-num">0{i+1}</div>
                    <div><div className="value-title">{v.title}</div><div className="value-body">{v.body}</div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" className="sec bg-off fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Services</div>
          <h2 className="h2">Comprehensive IT solutions. <b>Professional expertise.</b></h2>
          <p className="lead">Tailored to meet your business needs with excellence and reliability — backed by 24/7 support to ensure your operations never miss a beat.</p>
          <div className="svc-layout">
            <div className="svc-sidebar">
              {SERVICES.map((s,i)=>(
                <button key={i} className={`svc-btn${activeSvc===i?" on":""}`} onClick={()=>setActiveSvc(i)}>
                  <span className="svc-btn-num">{s.num}</span>{s.short}
                </button>
              ))}
            </div>
            <div className="svc-content">
              <div className="svc-content-num">{SERVICES[activeSvc].num}</div>
              <span className="svc-tag">{SERVICES[activeSvc].tag}</span>
              <div className="svc-title">{SERVICES[activeSvc].title}</div>
              <div className="svc-body">{SERVICES[activeSvc].body}</div>
              <button className="svc-cta" onClick={()=>scrollTo("contact")}>
                Enquire about this service
                <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── SUPPLY CHAIN / PRODUCTS ── */}
      <section id="products" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Our Supply Chain</div>
          <h2 className="h2">Premium IT products. <b>End-to-end support.</b></h2>
          <p className="lead">Our robust supply chain ensures seamless delivery of cutting-edge IT solutions across Uganda — partnering with leading global technology providers with local expertise for fast turnaround and competitive pricing.</p>
          <div className="supply-grid">
            <div className="supply-panel">
              <div className="sp-title">Products We Supply</div>
              <div className="sp-sub">Premium IT products from leading global brands</div>
              <div className="sp-list">{PRODUCTS.map(p=><div key={p} className="sp-item"><span className="sp-dot"/>{p}</div>)}</div>
            </div>
            <div className="supply-panel">
              <div className="sp-title">Bidding Services</div>
              <div className="sp-sub">End-to-end bid management and proposal development</div>
              <div className="sp-list">{BIDDING.map(b=><div key={b} className="sp-item"><span className="sp-dot"/>{b}</div>)}</div>
            </div>
            <div className="why-panel">
              <div className="why-title">Why Choose Us</div>
              <div className="why-sub">Our commitment to quality and customer satisfaction</div>
              <div className="why-list">
                {WHY.map(([t,d])=>(
                  <div key={t}><div className="why-item-t">{t}</div><div className="why-item-d">{d}</div></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section id="team" className="sec bg-off fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Our Team</div>
          <h2 className="h2">Dedicated professionals. <b>Exceptional expertise.</b></h2>
          <p className="lead">Meet our team committed to delivering exceptional IT solutions through expertise, integrity, and innovation. We also collaborate with carefully vetted outsourced specialists who meet our strict quality and professional standards.</p>
          <div className="team-grid">
            {TEAM.map(m=>(
              <div key={m.name} className="team-card">
                <img src={m.img} alt={m.name} className="team-img" onError={e=>{(e.target as HTMLImageElement).style.display="none";const next=((e.target as HTMLImageElement).nextElementSibling as HTMLElement);if(next)next.style.display="flex"}}/>
                <div className="team-placeholder" style={{display:"none"}}>
                  <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <div className="team-body">
                  <div className="team-name">{m.name}</div>
                  <div className="team-role">{m.role}</div>
                  <div className="team-bio">{m.bio}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="team-footer">
            <p>Want to join our team of experts?</p>
            <a href="mailto:george@eagleinfosolutions.com?subject=Career Inquiry" target="_blank" rel="noopener noreferrer">
              <button className="btn-ink">View Open Positions →</button>
            </a>
          </div>
        </div>
      </section>

      {/* ── PARTNERS ── */}
      <section className="sec-sm bg-w">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Trusted Partners</div>
          <h2 className="h2" style={{marginBottom:"12px"}}>We collaborate with <b>industry leaders.</b></h2>
          <p className="lead">Strategic partnerships that allow us to deliver comprehensive solutions and exceptional service to our clients.</p>
          <div className="partners-grid">
            {PARTNERS.map(p=>(
              <div key={p.name} className="partner-card">
                <div className="partner-name">{p.name}</div>
                <div className="partner-desc">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section id="projects" className="sec bg-off fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Projects & Innovation</div>
          <h2 className="h2">Practical digital work <b>beyond supply and repairs.</b></h2>
          <p className="lead">Eagle Info Solutions builds digital platforms and technology systems that reflect our broader capability in software, product design, and digital transformation.</p>
          <div className="projects-grid">
            {PROJECTS.map(p=>(
              <div key={p.title} className={`proj-card${p.live?" feat":""}`}>
                <span className={`proj-badge tag-${p.live?"live":"dev"}`}>{p.tag}</span>
                <div className="proj-title">{p.title}</div>
                <div className="proj-body">{p.body}</div>
                {p.live
                  ?<a href={p.href} target="_blank" rel="noopener noreferrer" className="proj-link">Visit Platform <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>
                  :<button className="proj-link" onClick={()=>scrollTo("contact")}>Learn More <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>
                }
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSTITUTIONAL ── */}
      <section id="institutional" className="sec inst-section fade-in">
        <div className="wrap">
          <div className="inst-grid">
            <div>
              <div className="sec-label" style={{color:"var(--gold)"}}>
                <span style={{width:"20px",height:"1.5px",background:"var(--gold)",flexShrink:0,display:"block"}}/>
                Bids & Institutional Supply
              </div>
              <h2 className="h2 h2-w">Procurement-ready support for <b>institutions across Uganda.</b></h2>
              <p className="lead lead-w" style={{marginBottom:"16px"}}>We support government entities, NGOs, schools, universities, and private companies with compliant ICT supply, comprehensive technical documentation, professional installation, and structured after-sales service.</p>
              <p className="lead lead-w">Our team is experienced in preparing compliant RFQ/RFP/ITB responses, technical and financial proposals, and providing all necessary company certifications and compliance documentation.</p>
              <div className="inst-actions">
                <a href="/Eagle_Info_Solutions_Company_Profile_2025.pdf" target="_blank" rel="noopener noreferrer" className="btn-gold" style={{textDecoration:"none",display:"inline-block"}}>Download Company Profile</a>
                <button className="btn-ghost-dark" onClick={()=>scrollTo("contact")}>Request Institutional Support</button>
              </div>
            </div>
            <div className="inst-feats">
              {INST_FEATS.map(f=>(
                <div key={f.title} className="inst-feat">
                  <div className="if-icon"><svg viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor" fill="none">{f.icon}</svg></div>
                  <div className="if-t">{f.title}</div>
                  <div className="if-b">{f.body}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── INDUSTRIES + DOCS ── */}
      <section className="sec-sm bg-surf">
        <div className="wrap">
          <div className="mid-grid">
            <div className="mid-panel">
              <div className="sec-label"><span className="sec-rule"/>Industries We Serve</div>
              <p style={{fontSize:"15px",fontWeight:400,color:"var(--ink-3)",lineHeight:1.75}}>We adapt our supply, technical, and documentation approach to the realities of each sector.</p>
              <div className="ind-chips">
                {INDUSTRIES.map(i=><div key={i} className="ind-chip">{i}</div>)}
              </div>
            </div>
            <div id="documents" className="mid-panel">
              <div className="sec-label"><span className="sec-rule"/>Company Documents</div>
              <p style={{fontSize:"15px",fontWeight:400,color:"var(--ink-3)",lineHeight:1.75}}>Our full documentation suite is available for procurement qualification, tender submission, and institutional due diligence purposes.</p>
              <div className="doc-tags">
                {["Company Profile","Certificate of Registration","Tax Compliance","ACMT Certification","Policies & Procedures"].map(d=>(
                  <span key={d} className="doc-tag">{d}</span>
                ))}
              </div>
              <a href="/Eagle_Info_Solutions_Company_Profile_2025.pdf" target="_blank" rel="noopener noreferrer" style={{marginRight:"12px",textDecoration:"none",display:"inline-block"}} className="btn-ink">Download PDF</a>
              <button className="btn-ink" style={{background:"transparent",border:"1.5px solid var(--rule)",color:"var(--ink-3)"}} onClick={()=>scrollTo("contact")}>Request More →</button>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="contact-grid">
            <div>
              <div className="sec-label"><span className="sec-rule"/>Contact Us</div>
              <h2 className="h2">We're here to help. <b>Get in touch.</b></h2>
              <p className="lead">Reach out for quotations, repairs, institutional supply, or general technical assistance. We respond within 24 hours.</p>
              <div className="contact-facts">
                {([["Phone",<a href="tel:+256772006344">+256 772 006 344</a>],["Email",<a href="mailto:info@eagleinfosolutions.com">info@eagleinfosolutions.com</a>],["Location","Shop L28, Nalubega Complex, Kampala, Uganda"],["Hours","Monday to Saturday · 8:00 AM – 5:00 PM EAT"],["WhatsApp",<a href="https://wa.me/256772006344" target="_blank" rel="noopener noreferrer">+256 772 006 344</a>],["EagleStays",<a href="https://eaglestays.ug" target="_blank" rel="noopener noreferrer">eaglestays.ug ↗</a>]] as [string, React.ReactNode][]).map(([l,v])=>(
                  <div key={String(l)} className="c-row"><div className="c-lbl">{l}</div><div className="c-val">{v}</div></div>
                ))}
              </div>
              <div className="social-row">
                <a href="https://www.linkedin.com/company/104326797/"           target="_blank" rel="noopener noreferrer" className="soc" aria-label="LinkedIn">
                  <svg viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
                </a>
                <a href="https://wa.me/256772006344"     target="_blank" rel="noopener noreferrer" className="soc" aria-label="WhatsApp">
                  <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM11.498 0C5.147 0 0 5.147 0 11.498c0 2.002.521 3.883 1.43 5.514L.04 23.416l6.573-1.372C8.18 23.009 9.82 23.5 11.498 23.5c6.351 0 11.498-5.147 11.498-11.502C22.996 5.147 17.849 0 11.498 0zm0 21.496c-1.71 0-3.39-.46-4.84-1.33l-.345-.208-3.6.752.765-3.506-.227-.361C2.508 15.27 2 13.426 2 11.498 2 6.245 6.245 2 11.498 2c5.254 0 9.498 4.245 9.498 9.498 0 5.254-4.244 9.498-9.498 9.498z"/></svg>
                </a>
                <a href="mailto:info@eagleinfosolutions.com" className="soc" aria-label="Email">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>
                </a>
              </div>
            </div>
            <div className="form-panel">
              {fState==="done"?(
                <div className="f-done">
                  <div className="f-done-icon"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
                  <div className="f-done-t">Inquiry received.</div>
                  <div className="f-done-b">We will respond within 24 hours. Thank you for contacting Eagle Info Solutions.</div>
                </div>
              ):(
                <form onSubmit={send}>
                  <div className="form-title">Send Us a Message</div>
                  <div className="form-sub">Fill in your details and we will respond within 24 hours.</div>
                  <div className="frow">
                    <div className="field"><label className="f-lbl">Full Name *</label><input className="f-inp" placeholder="Your full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
                    <div className="field"><label className="f-lbl">Organisation</label><input className="f-inp" placeholder="Company or institution" value={form.org} onChange={e=>setForm({...form,org:e.target.value})}/></div>
                  </div>
                  <div className="frow">
                    <div className="field"><label className="f-lbl">Email Address *</label><input type="email" className="f-inp" placeholder="your@email.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
                    <div className="field"><label className="f-lbl">Phone / WhatsApp</label><input className="f-inp" placeholder="+256 …" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
                  </div>
                  <div className="field"><label className="f-lbl">Service Required</label>
                    <select className="f-inp" value={form.service} onChange={e=>setForm({...form,service:e.target.value})}>
                      <option value="">Select a service</option>
                      <option>Device Sales (Apple & Windows)</option>
                      <option>ACMT-Certified Apple Repairs</option>
                      <option>ICT Support & Maintenance</option>
                      <option>Network & ICT Infrastructure</option>
                      <option>Power & Backup Solutions</option>
                      <option>Software Sales & Licensing</option>
                      <option>Institutional / Tender Supply</option>
                      <option>Request Company Documents</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="field"><label className="f-lbl">Message *</label><textarea className="f-inp" placeholder="Describe your requirement in as much detail as possible…" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} required/></div>
                  <button type="submit" className="f-sub" disabled={fState==="sending"}>{fState==="sending"?"Sending…":"Send Message"}</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-top">
          <div>
            <div className="f-name">Eagle Info Solutions SMC Limited</div>
            <div className="f-desc">Delivering innovative IT solutions and services to power your business growth and digital transformation across Uganda.</div>
            <div className="f-detail">
              <div>Shop L28, Nalubega Complex, Kampala, Uganda</div>
              <div><a href="tel:+256772006344">+256 772 006 344</a></div>
              <div><a href="mailto:info@eagleinfosolutions.com">info@eagleinfosolutions.com</a></div>
            </div>
          </div>
          <div>
            <div className="f-col-h">Services</div>
            <div className="f-links">
              {["Device Sales","Apple Repairs","ICT Support","Networking","Power Solutions","Software Licensing"].map(s=>(
                <button key={s} className="f-lnk" onClick={()=>scrollTo("services")}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="f-col-h">Company</div>
            <div className="f-links">
              <button className="f-lnk" onClick={()=>scrollTo("about")}>About Us</button>
              <button className="f-lnk" onClick={()=>scrollTo("team")}>Our Team</button>
              <button className="f-lnk" onClick={()=>scrollTo("projects")}>Projects</button>
              <button className="f-lnk" onClick={()=>scrollTo("institutional")}>Institutional Supply</button>
              <button className="f-lnk" onClick={()=>scrollTo("documents")}>Company Profile</button>
              <a href="https://www.eagleinfosolutions.com/careers.html" target="_blank" rel="noopener noreferrer" className="f-lnk">Careers</a>
            </div>
          </div>
          <div>
            <div className="f-col-h">Connect</div>
            <div className="f-links">
              <a href="tel:+256772006344" className="f-lnk">+256 772 006 344</a>
              <a href="mailto:info@eagleinfosolutions.com" className="f-lnk">Email Us</a>
              <a href="https://wa.me/256772006344" target="_blank" rel="noopener noreferrer" className="f-lnk">WhatsApp</a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="f-lnk">LinkedIn</a>
              <a href="https://eaglestays.ug" target="_blank" rel="noopener noreferrer" className="f-lnk">EagleStays.ug ↗</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="f-copy">© {new Date().getFullYear()} Eagle Info Solutions SMC Limited · All rights reserved · Kampala, Uganda · Built by Almeida</span>
          <span className="f-sister">A sister initiative: <a href="https://eaglestays.ug" target="_blank" rel="noopener noreferrer">EagleStays.ug</a></span>
        </div>
      </footer>
    </>
  );
}
