"use client";
import ROUTE_META from "./route-meta.json";
import FAQ from "./faq.json";
import REPAIR_PRICES from "./repair-prices.json";
import REPAIR_PAGES from "./repair-pages/pages.json";
import { useProducts, popularToday, BRAND_NAME, PRICE_SECTION, PRICE_NOTE, type ProductRow, type BrandKey } from "./products";
import { useState, useEffect, type ReactNode, type FormEvent, type MouseEvent } from "react";
import { trackEvent } from "./analytics";

/* Section pages. The homepage shows every section. /repairs, /products and the
   other routes in route-meta.json each show only their own, under a heading of
   their own, so search engines see a different page at each address. */
type Route = Exclude<keyof typeof ROUTE_META, "top">;
const NAV: { id: Route; label: string }[] = [
  { id:"repairs", label:"Repairs" }, { id:"services", label:"Services" }, { id:"products", label:"Products" },
  { id:"about", label:"About" }, { id:"team", label:"Team" }, { id:"faq", label:"FAQ" },
  { id:"institutional", label:"Institutional" }, { id:"projects", label:"Projects" }, { id:"contact", label:"Contact" },
];
const REPAIR_ROUTES: Route[] = ["repairs", "about", "team", "faq"]; // these lead with "Book a repair", the others with a quote
const CAREERS = { service:"Something else", message:"I am interested in career opportunities. Please contact me about available positions." };

function currentRoute(): Route | null {
  if (typeof window === "undefined") return null;
  const path = window.location.pathname.replace(/^\/+|\/+$|\.html$/g, "").toLowerCase();
  return path !== "top" && Object.hasOwn(ROUTE_META, path) ? path as Route : null;
}

/* Scroll to a section, or open its page when this page doesn't have it. */
function goTo(id: string, query = "") {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.location.assign(id === "top" ? "/" : id === "documents" ? "/institutional#documents" : `/${id}${query}`);
}
/* For real links: stay on the page when the section is here, otherwise follow the link. */
function onNavClick(e: MouseEvent, id: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || !document.getElementById(id)) return;
  e.preventDefault();
  goTo(id);
}

const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Eagle%20Info%20Solutions%2C%20Shop%20L28%2C%201st%20Floor%2C%20Nalubega%20Complex%2C%20Bombo%20Road%2C%20Kampala%2C%20Uganda";
const WHATSAPP_PHONE = "256772006344";
const GOOGLE_PROFILE_URL = "https://g.page/r/CWWQ5YM1JfUsEAE";
const REPAIR_PORTAL_URL = "https://care.eagleinfosolutions.com";
// Hero photo: a real picture of the shop or the repair bench, 4:5 portrait,
// at least 1000px wide, saved in public/. Until it is set the hero shows a
// marked placeholder.
const HERO_PHOTO: string | null = "/hero-repair.jpg";
const waLink = (text: string) => `https://api.whatsapp.com/send/?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(text)}`;

/* ─── DATA ────────────────────────────────────────────────────────────────── */

const SERVICES = [
  { num:"01", short:"Device Sales",  title:"Device Sales — Apple & Windows",      tag:"Supply",          body:"Brand-new and certified-refurbished Apple and Windows devices — sourced, configured, and delivered with full warranty, including a 6-month warranty on refurbished devices." },
  { num:"02", short:"Repairs",        title:"Apple & Windows Computer Repairs",     tag:"Certified",       body:"ACMT-certified technicians handling Apple and Windows repairs at factory level — screens, logic boards, batteries, and data recovery." },
  { num:"03", short:"ICT Support",   title:"ICT Support & Maintenance",            tag:"Support",         body:"System setup, technical advisory, and scheduled maintenance to keep your office running. Our team is available Monday to Saturday, 8:00 AM to 6:00 PM." },
  { num:"04", short:"Networking",    title:"Network & ICT Infrastructure",         tag:"Infrastructure",  body:"LAN, Wi-Fi, structured cabling, and full ICT infrastructure — designed, supplied, and deployed across Uganda." },
  { num:"05", short:"Power",         title:"Power & Backup Solutions",             tag:"Power",           body:"UPS systems, surge protectors, and backup power installed to keep operations running through power instability." },
  { num:"06", short:"Software",      title:"Software Sales & Licensing",           tag:"Adobe · Microsoft", body:"Genuine Adobe, Microsoft 365, Windows OS, and productivity licenses — sourced and supplied for professionals and institutions." },
];

const VALUES     = [{ title:"Reliable service", body:"Products and repairs you can depend on, delivered on time." },{ title:"Honest dealing", body:"You get a quote before any repair starts, and we follow the law in all our work." },{ title:"Skilled people", body:"Our team trains regularly to keep its skills up to date." }];
const TEAM       = [{ name:"George Bwambale", role:"Director / CEO & Chief Technical Lead", bio:"Leading the company vision with technical expertise and innovative solutions.", img:"/George.jpg" },{ name:"Rest Mbambu", role:"Administrator & Accounts Assistant", bio:"Manages client communication, invoicing, and day-to-day office operations.", img:"/Rest.jpg" },{ name:"Kamuleo Dan", role:"Corporate Sales Executive", bio:"Looks after corporate and institutional clients, from quotations to delivery.", img:"/Dan.jpg" },{ name:"Kakande Karim Kawooya", role:"Field Operations Lead", bio:"Handles deliveries, field operations, customer engagements, and on-site support.", img:"/Kakande.jpg" }];
const PARTNERS: {name:string;desc:string;logo:ReactNode}[] = [
  { name:"Apple", desc:"ACMT-certified Apple repairs",
    logo:<svg aria-hidden="true" className="logo-mono" viewBox="0 0 24 24" height="38" fill="#1d1d1f"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11"/></svg> },
  { name:"Microsoft", desc:"Genuine software & Microsoft 365 licensing",
    logo:<svg aria-hidden="true" viewBox="0 0 21 21" height="36"><rect x="0" y="0" width="10" height="10" fill="#f25022"/><rect x="11" y="0" width="10" height="10" fill="#7fba00"/><rect x="0" y="11" width="10" height="10" fill="#00a4ef"/><rect x="11" y="11" width="10" height="10" fill="#ffb900"/></svg> },
  { name:"Dell", desc:"Business laptops, desktops & workstations",
    logo:<svg aria-hidden="true" viewBox="0 0 24 24" height="38" fill="#007DB8"><path d="M17.963 14.6V9.324h1.222v4.204h2.14v1.07h-3.362zm-9.784-3.288l2.98-2.292c.281.228.56.458.841.687l-2.827 2.14.611.535 2.827-2.216c.281.228.56.458.841.688a295.83 295.83 0 0 1-2.827 2.216l.61.536 2.83-2.295-.001-1.986h1.223v4.204h2.216v1.07h-3.362v-1.987c-.995.763-1.987 1.529-2.981 2.292l-2.981-2.292c-.144.729-.653 1.36-1.312 1.694-.285.147-.597.24-.915.276-.183.022-.367.017-.551.017H3.516V9.325H5.69a2.544 2.544 0 0 1 1.563.557c.454.36.778.872.927 1.43m-3.516-.917v3.21l.953-.001a1.377 1.377 0 0 0 1.036-.523 1.74 1.74 0 0 0 .182-1.889 1.494 1.494 0 0 0-.976-.766c-.166-.04-.338-.03-.507-.032h-.688zM11.82 0h.337a11.94 11.94 0 0 1 5.405 1.373 12.101 12.101 0 0 1 4.126 3.557A11.93 11.93 0 0 1 24 11.82v.36a11.963 11.963 0 0 1-3.236 8.033A11.967 11.967 0 0 1 12.182 24h-.361a11.993 11.993 0 0 1-4.145-.806 12.04 12.04 0 0 1-4.274-2.836A12.057 12.057 0 0 1 .576 15.67 12.006 12.006 0 0 1 0 12.181v-.361a11.924 11.924 0 0 1 1.992-6.396 12.211 12.211 0 0 1 4.71-4.172A11.875 11.875 0 0 1 11.82 0m-.153 1.23a10.724 10.724 0 0 0-6.43 2.375 10.78 10.78 0 0 0-3.319 4.573 10.858 10.858 0 0 0 .193 8.12 10.788 10.788 0 0 0 3.546 4.421 10.698 10.698 0 0 0 4.786 1.946c1.456.209 2.955.124 4.376-.26a10.756 10.756 0 0 0 5.075-3.062 10.742 10.742 0 0 0 2.686-5.28 10.915 10.915 0 0 0-.122-4.682 10.77 10.77 0 0 0-7.098-7.626 10.78 10.78 0 0 0-3.693-.525z"/></svg> },
  { name:"HP", desc:"Printers, laptops & enterprise hardware",
    logo:<svg aria-hidden="true" viewBox="0 0 24 24" height="38" fill="#0096D6"><path d="M12.0069 24h-.3572l2.459-6.7453h3.3796c.5907 0 1.2364-.4533 1.4424-1.0166l2.6652-7.3085c.4396-1.1952-.2473-2.1706-1.525-2.1706h-4.6983l-3.929 10.798-2.2255 6.127C3.929 22.434 0 17.6806 0 12.007 0 6.498 3.7092 1.8546 8.7647.4396L6.4705 6.759 2.6514 17.2547h2.5415L8.4488 8.339h1.9095l-3.2558 8.9158H9.644l3.0223-8.3251c.4396-1.1952-.2473-2.1706-1.525-2.1706h-2.143l2.459-6.7453C11.636 0 11.8145 0 11.9931 0 18.6285 0 24 5.3715 24 12.007c.0137 6.6216-5.3578 11.993-11.9931 11.993zM19.2742 8.325h-1.9096l-2.6789 7.336h1.9096l2.6789-7.336z"/></svg> },
  { name:"Lenovo", desc:"ThinkPad, IdeaPad & server solutions",
    logo:<svg aria-hidden="true" viewBox="0 0 24 24" height="32" fill="#E60012"><path d="M21.044 12.288c0 .5-.343.867-.815.867-.464 0-.827-.38-.827-.867 0-.51.343-.868.815-.868.464 0 .827.381.827.868zm-14.305-.92a.787.787 0 0 0-.651.307.991.991 0 0 0-.172.738l1.479-.614a.708.708 0 0 0-.656-.43zm6.963.052c-.472 0-.816.358-.816.868 0 .486.364.867.828.867.472 0 .815-.368.815-.867 0-.487-.363-.868-.827-.868zM24 7.997v8.006H0V7.997h24zM5.01 13.05H3.088V9.825H2.23v4.003h2.78v-.777zm1.137-.094l2.163-.897a1.667 1.667 0 0 0-.37-.86c-.284-.33-.704-.505-1.216-.505-.931 0-1.633.686-1.633 1.593 0 .93.704 1.593 1.726 1.593.572 0 1.158-.272 1.432-.589l-.535-.411c-.357.264-.56.326-.885.326-.292 0-.52-.09-.682-.25zm5.57-1.039c0-.709-.507-1.223-1.252-1.223a1.28 1.28 0 0 0-1.005.494v-.442h-.846v3.081h.846v-1.753c0-.316.245-.651.698-.651.35 0 .712.243.712.651v1.753h.847v-1.91zm3.647.37c0-.904-.725-1.593-1.65-1.593-.933 0-1.663.7-1.663 1.593 0 .903.726 1.592 1.651 1.592.932 0 1.662-.7 1.662-1.592zm2.066 1.54l1.268-3.081h-.967l-.765 2.099-.765-2.1h-.966l1.268 3.081h.927zm4.449-1.54c0-.904-.725-1.593-1.65-1.593-.932 0-1.662.7-1.662 1.593 0 .903.725 1.592 1.65 1.592.932 0 1.662-.7 1.662-1.592z"/></svg> },
  { name:"Adobe", desc:"Creative Cloud & document licensing",
    logo:<svg aria-hidden="true" viewBox="0 0 24 24" height="40" fill="#DA1F26"><path d="M13.966 22.624l-1.69-4.281H8.122l3.892-9.144 5.662 13.425zM8.884 1.376H0v21.248zm15.116 0h-8.884L24 22.624Z"/></svg> },
  { name:"Kaspersky", desc:"Endpoint protection & cybersecurity",
    logo:<svg aria-hidden="true" className="logo-mono" viewBox="0 0 24 24" height="38" fill="#000"><path d="M10.812 12.014c0 .91-.555 1.34-1.25 1.34h-.424v-.546h.392c.419 0 .698-.226.698-.794 0-.563-.264-.844-.71-.844-.43 0-.738.265-.738.833v2.282H8.2v-3.589h.58v.309h.082a.94.94 0 0 1 .776-.375c.64 0 1.174.463 1.174 1.384zm-3.804-.237l-.386-.039c-.304-.027-.464-.11-.464-.287 0-.21.204-.33.497-.33.303 0 .496.143.512.347h.557c-.022-.518-.424-.838-1.064-.838-.645 0-1.08.342-1.08.843 0 .42.264.69.865.75l.392.039c.237.022.397.072.397.298 0 .204-.15.352-.54.352-.361 0-.539-.163-.601-.382H5.49c.06.5.481.89 1.203.89.678 0 1.12-.359 1.12-.888 0-.469-.31-.706-.805-.755zm6.047.753c-.091.208-.308.366-.616.366-.425 0-.739-.276-.739-.871 0-.568.292-.882.744-.882.403 0 .634.242.657.606h-1.043v.42h1.61v-.277c0-.766-.507-1.262-1.23-1.262-.672 0-1.317.457-1.317 1.395 0 .937.645 1.395 1.318 1.395.615 0 1.054-.38 1.19-.89zm-9.127-1.9c-.634 0-1.108.33-1.163.838h.623c.044-.188.215-.325.54-.325.42 0 .557.22.557.49v.91c-.237.27-.513.397-.788.397-.287 0-.486-.138-.486-.386 0-.237.155-.386.452-.386h.464v-.419h-.48c-.662 0-1.031.331-1.031.838 0 .474.358.833.948.833.331 0 .623-.133.838-.292h.083v.226h.579v-1.776c0-.656-.447-.948-1.136-.948zM0 13.354h.579v-3.64H0zm2.432-2.658h-.706l-.844 1.108v.348l.866 1.202h.717L1.45 11.975zm20.928 0l-.474 1.053c-.116.254-.226.502-.259.667h-.083c-.033-.165-.148-.408-.264-.661l-.474-1.059h-.64l1.114 2.387-.552 1.202h.618L24 10.696zm-2.322 0l-.474 1.053c-.116.254-.226.502-.259.667h-.083c-.033-.165-.148-.408-.264-.661l-.474-1.059h-.64l1.114 2.387-.552 1.202h.618L24 10.696zm-3.625 1.08l-.386-.038c-.303-.027-.463-.11-.463-.287 0-.21.204-.33.496-.33.303 0 .496.143.513.347h.557c-.022-.518-.425-.838-1.064-.838-.645 0-1.081.342-1.081.843 0 .42.265.69.866.75l.391.039c.237.022.397.072.397.298 0 .204-.149.352-.54.352-.36 0-.538-.163-.6-.382h-.603c.06.5.481.89 1.203.89.678 0 1.12-.359 1.12-.888 0-.469-.31-.706-.806-.755zm1.193 1.578h.58v-3.64h-.58zm-3.817-2.35h-.083v-.308h-.579v2.658h.579v-1.39c0-.474.219-.75.65-.75h.367v-.584h-.212c-.4 0-.57.15-.722.375z"/></svg> },
  { name:"APC", desc:"UPS systems & power infrastructure",
    logo:<svg aria-hidden="true" viewBox="0 0 80 32" height="32" fill="#ED1C24"><path d="M0 28L10 4h8l10 24h-7l-2-5H9l-2 5H0zm11-10h6l-3-8-3 8zm20-14h12c6 0 9 3 9 7 0 5-3 7-9 7h-5v7h-7V4zm7 9h4c2 0 3-1 3-2s-1-2-3-2h-4v4zm18 2c0-7 5-12 13-12 5 0 9 2 11 6l-6 3c-1-2-3-3-5-3-4 0-6 3-6 6s2 6 6 6c2 0 4-1 5-3l6 3c-2 4-6 6-11 6-8 0-13-5-13-12z"/></svg> },
  { name:"AutoCAD", desc:"Design & engineering software",
    logo:<svg aria-hidden="true" viewBox="0 0 24 24" height="38" fill="#E51050"><path d="M3.8672 1.0527v.0157L0 3.3848v17.914l3.8965-2.332h18.3398V2.3301c0-.702-.5773-1.2774-1.2793-1.2774H3.8672zm7.5058 4.0098h3.3008l2.9844 9.9512h-2.5879l-.5683-2.1895h-2.9844l-.5703 2.1621h-2.416l2.8417-9.9238zm11.8633.0273v14.877H4.172l-2.0684 1.2383v.4648c0 .702.5793 1.2774 1.2813 1.2774H24V5.0898h-.7637zM12.9668 6.6816l-.9941 4.3243h2.0468l-1.0527-4.3243z"/></svg> },
  { name:"ArchiCAD", desc:"BIM & architectural design solutions",
    logo:<svg aria-hidden="true" viewBox="0 0 24 24" height="38" fill="#2D50A5"><path d="M22.5896 16.3222c-.779 0-1.4104-.6315-1.4104-1.4105 0-.779.6314-1.4104 1.4104-1.4104S24 14.1328 24 14.9117c0 .779-.6315 1.4105-1.4104 1.4105zM.1507 19.8272c-.35.6959-.0696 1.5438.6263 1.8938.6959.35 1.5438.0695 1.8938-.6263 0 0 7.8494-16.0114 14.2545-16.1487 4.2299-.0907 4.2313 5.642 4.2313 5.642 0 .779.6314 1.4104 1.4104 1.4104s1.4104-.6314 1.4104-1.4104c0 0 .0566-8.3813-7.0196-8.4569C8.7634 1.8711.1507 19.8272.1507 19.8272z"/></svg> },
];
// The contact form's choices. The first one also points to the repair portal.
const FORM_SERVICES = ["Repair a device", "Buy a device or accessory", "ICT support for a business", "Institution or tender supply", "Something else"];
// What the visitor can fix, by the error netlify/functions/contact.js returns.
const FORM_ERRORS: Record<string,string> = {
  "Name, email, and message are required": "Please fill in your name, email and message.",
  "Invalid email format": "Please check your email address. It doesn't look right.",
  "Message too short": "Please write a little more in your message (at least 10 characters).",
  "Invalid content detected": "Please remove any web links from your message and try again.",
  "Too many requests. Please try again later.": "You've sent several messages in a short time. Please wait a minute and try again.",
};
const PROJECTS   = [{ tag:"Live", title:"Eagle Stays", body:"Verified accommodation booking platform digitising hospitality in the Rwenzori region.", href:"https://eaglestays.ug", live:true },{ tag:"Live", title:"Duukar", body:"All-in-one business management for shops and service centres: point of sale, inventory, repair jobs, invoicing, finance and WhatsApp updates, with a portal where customers track their repairs.", href:"https://duukar.com", live:true },{ tag:"Live", title:"Repair Portal", body:"Our own customer site, built on Duukar: book a repair online, get a written quote on WhatsApp before any work starts, and request pickup anywhere in Kampala.", href:"https://care.eagleinfosolutions.com", live:true },{ tag:"Live", title:"Flowly", body:"Business automation, workflow management, and productivity tools for growing teams.", href:"https://flowly.ug", live:true }];
const CHARGERS = [
  { brand:"Apple", type:"USB-C", power:"30W, 61W, 70W, 87W, 96W, 140W" },
  { brand:"Apple", type:"MagSafe 3", power:"140W" },
  { brand:"Apple", type:"MagSafe 2", power:"60W, 85W" },
  { brand:"Apple", type:"MagSafe 1", power:"85W" },
  { brand:"Dell and HP", type:"Big pin, blue pin, USB-C", power:"65W, 90W" },
  { brand:"Lenovo", type:"USB-C, USB-style square pin, small pin", power:"65W, 90W" },
  { brand:"Dell", type:"Small pin", power:"" },
];
const ACCESSORIES = [
  { key:"cables", title:"Cables",
    icon:<><path d="M4 9V5a2 2 0 012-2h0a2 2 0 012 2v14a2 2 0 002 2h4a2 2 0 002-2V5a2 2 0 012-2h0a2 2 0 012 2v4"/></>,
    groups:[
      { label:"iPhone", items:["USB-C to USB-C, woven","USB-C to Lightning"] },
      { label:"MacBook", items:["USB-C to USB-C, woven","USB-C to MagSafe 3"] },
    ] },
  { key:"mac", title:"Mac accessories",
    icon:<><rect x="7" y="2" width="10" height="20" rx="5"/><path d="M12 6v4"/></>,
    groups:[
      { label:"", items:["Apple Magic Mouse","Apple Magic Keyboard","MacBook hardshell cases","MacBook keyboard covers","Laptop stands"] },
    ] },
  { key:"storage", title:"Storage",
    icon:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15h18"/><circle cx="17" cy="17.5" r="0.6"/></>,
    groups:[
      { label:"", items:["External hard drives","SSDs","1TB to 4TB"] },
      { label:"Brands", items:["Transcend, Toshiba, LaCie, Seagate"] },
    ] },
  { key:"bags", title:"Laptop bags",
    icon:<><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2"/><path d="M3 12h18"/></>,
    groups:[
      { label:"", items:["Laptop sleeves","Leather executive laptop bags","Laptop backpacks"] },
    ] },
];
/* Accessories group. On phones the list folds away behind its title; wider screens always show it. */
function AccFold({ id, title, icon, className, children }: { id: string; title: string; icon: ReactNode; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`${className} acc-fold${open ? " open" : ""}`}>
      <div className="acc-card-head">
        <span className="acc-icon"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg></span>
        <h4 className="acc-card-title">{title}</h4>
        <button type="button" className="acc-fold-btn" aria-expanded={open} aria-controls={`acc-${id}`} aria-label={`${open ? "Hide" : "Show"} ${title.toLowerCase()}`} onClick={() => setOpen(o => !o)}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
        </button>
      </div>
      <div id={`acc-${id}`} className="acc-fold-body">{children}</div>
    </div>
  );
}

const INDUSTRIES = ["Schools & Universities","NGOs & Development Partners","SMEs & Startups","Corporate Offices","Government Entities","Retail & Service Businesses"];
const INST_FEATS = [{ title:"Quotation Support", body:"Accurate quotations with full specifications and commercial structure for organisational procurement.", icon:<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></> },{ title:"Tender Readiness", body:"RFQ, EOI and ITB responses, with technical and financial proposals, compliance documents and certifications.", icon:<><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></> },{ title:"Delivery & Installation", body:"Supply, deployment, and full technical setup at your location, anywhere in Uganda.", icon:<><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></> },{ title:"After-Sales Support", body:"Warranty management, scheduled maintenance, and responsive technical follow-up post-delivery.", icon:<><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 012 1.18 2 2 0 014 .03h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></> }];

const SVC_ICONS = [
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>,
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/></svg>,
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01"/></svg>,
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>,
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
];

const TESTIMONIALS = [
  { quote: "Great customer care!", name: "Vanessa N.", role: "Verified Customer", org: "4 years ago" },
  { quote: "Welcoming and the services are good.", name: "Kavin Davis", role: "Verified Customer · 1 review", org: "3 years ago" },
  { quote: "Good.", name: "HOMELESS X MEDIA", role: "Local Guide · 7 reviews · 13 photos", org: "9 months ago" },
  { quote: "Muzzuri with a smile.", name: "Magala Med", role: "Verified Customer · 2 reviews", org: "3 years ago", stars: 4 },
];

const REVIEWER_DATA = [
  { name:"Juliana Okweda",    stars:5, date:"4 years ago", text:null },
  { name:"Edith Namulinda",   stars:5, date:"4 years ago", text:null, meta:"7 reviews · 1 photo" },
  { name:"Jerome Juuko",      stars:5, date:"4 years ago", text:null },
  { name:"Balyama Diana",     stars:5, date:"3 years ago", text:null },
  { name:"Julia Najjumba",    stars:5, date:"3 years ago", text:null },
  { name:"Mwine Amanya",      stars:5, date:"4 years ago", text:null, meta:"1 review · 1 photo" },
  { name:"Sserunjogi Sharif", stars:5, date:"4 years ago", text:null },
  { name:"GLISS Africa",      stars:5, date:"4 years ago", text:null, meta:"1 review" },
  { name:"kasadha umar",      stars:5, date:"3 years ago", text:null },
  { name:"nuwagaba helga",    stars:5, date:"3 years ago", text:null },
  { name:"Bwalhuma Timothy",  stars:5, date:"3 years ago", text:null, meta:"2 reviews" },
  { name:"Mafunguro Ronald",  stars:5, date:"3 years ago", text:null },
  { name:"Oscar NIWAGABA",    stars:5, date:"3 years ago", text:null, meta:"1 photo" },
  { name:"farouq kibaba",     stars:5, date:"4 years ago", text:null, meta:"1 review" },
  { name:"Michael Matte",     stars:5, date:"2 years ago", text:null },
  { name:"ALEX CENT",         stars:5, date:"2 years ago", text:null, meta:"2 reviews" },
  { name:"Kimbrene Kakande",  stars:5, date:"2 years ago", text:null, meta:"1 review" },
  { name:"A A",               stars:5, date:"2 years ago", text:null, meta:"2 reviews · 2 photos" },
];

/* ─── REPAIR PRICING ──────────────────────────────────────────────────────── */

const REPAIR_PRICING = [
  {
    key: "apple",
    title: "Apple Repairs",
    sub: "MacBook · iPhone · iPad · iMac",
    accent: "#1d1d1f",
    waMsg: "Hi Eagle Info Solutions,\n\nI need an Apple device repair. Could you advise on pricing and availability?\n\nThank you.",
    items: REPAIR_PRICES.apple,
  },
  {
    key: "windows",
    title: "Windows PC Repairs",
    sub: "Laptop · Desktop · All-in-One",
    accent: "#0078D4",
    waMsg: "Hi Eagle Info Solutions,\n\nI need a Windows PC repair. Could you advise on pricing and availability?\n\nThank you.",
    items: REPAIR_PRICES.windows,
  },
];

/* ─── PRODUCT CATALOG ─────────────────────────────────────────────────────── */

type ModelEntry = { model:string; year:string; chip:string; specs:string; badge?:string; price?:string; img?:string };
type CatalogSection = { title:string; items:ModelEntry[] };
type BrandCatalog = { accent:string; sections:CatalogSection[] };

const CATALOG: Record<string,BrandCatalog> = {
  apple:{
    accent:"#1d1d1f",
    sections:[
      { title:"MacBook Air", items:[
        { model:'MacBook Air 13"', year:"2018", chip:"Intel Core i5", img:"/catalog/macbook-air-2018.jpg",        specs:"Up to 16GB RAM · Up to 1.5TB SSD · Retina display · Touch ID" },
        { model:'MacBook Air 13"', year:"2019", chip:"Intel Core i5", img:"/catalog/apple-macbook-air-13-2019-intel-core-i5.jpg",        specs:"Up to 16GB RAM · Up to 1TB SSD · True Tone · Touch ID" },
        { model:'MacBook Air 13"', year:"2020", chip:"Intel Core i3/i5/i7", img:"/catalog/apple-macbook-air-13-2020-intel-core-i5-i7.jpg",     specs:"Up to 16GB RAM · Up to 2TB SSD · Magic Keyboard · Touch ID" },
        { model:'MacBook Air 13"', year:"2020", chip:"Apple M1", img:"/catalog/macbook-air-m1.jpg",             specs:"Up to 16GB · Up to 2TB SSD · 18-hr battery · Fanless", badge:"M1" },
        { model:'MacBook Air 13"', year:"2022", chip:"Apple M2", img:"/catalog/apple-macbook-air-13-2022-apple-m2.jpg",             specs:"Up to 24GB · Up to 2TB SSD · Liquid Retina · MagSafe 3", badge:"M2" },
        { model:'MacBook Air 15"', year:"2023", chip:"Apple M2", img:"/catalog/apple-macbook-air-15-2023-apple-m2.jpg",             specs:"Up to 24GB · Up to 2TB SSD · 15.3\" Liquid Retina · MagSafe 3", badge:"M2" },
        { model:'MacBook Air 13"', year:"2024", chip:"Apple M3", img:"/catalog/apple-macbook-air-13-2024-apple-m3.jpg",             specs:"Up to 24GB · Up to 2TB SSD · Wi-Fi 6E · Hardware ray tracing", badge:"M3" },
        { model:'MacBook Air 15"', year:"2024", chip:"Apple M3", img:"/catalog/apple-macbook-air-15-2024-apple-m3.jpg",             specs:"Up to 24GB · Up to 2TB SSD · 15.3\" · Wi-Fi 6E", badge:"M3" },
        { model:'MacBook Air 13"', year:"2025", chip:"Apple M4", img:"/catalog/apple-macbook-air-13-2025-apple-m4.jpg",             specs:"Up to 32GB · Up to 2TB SSD · Wi-Fi 6E · Faster Neural Engine · MagSafe 3", badge:"M4" },
        { model:'MacBook Air 15"', year:"2025", chip:"Apple M4", img:"/catalog/apple-macbook-air-15-2025-apple-m4.jpg",             specs:"Up to 32GB · Up to 2TB SSD · 15.3\" Liquid Retina · Wi-Fi 6E", badge:"M4" },
        { model:'MacBook Air 13"', year:"2026", chip:"Apple M5", img:"/catalog/apple-macbook-air-13-2026-apple-m5.jpg",             specs:"Up to 32GB · Up to 4TB SSD · Wi-Fi 7 · Next-gen Neural Engine", badge:"M5" },
        { model:'MacBook Air 15"', year:"2026", chip:"Apple M5", img:"/catalog/apple-macbook-air-15-2026-apple-m5.jpg",             specs:"Up to 32GB · Up to 4TB SSD · 15.3\" Liquid Retina · Wi-Fi 7", badge:"M5" },
      ]},
      { title:"MacBook Pro", items:[
        { model:'MacBook Pro 13"', year:"2018", chip:"Intel Core i5/i7", img:"/catalog/apple-macbook-pro-13-2018-intel-core-i5-i7.jpg",     specs:"Up to 16GB · Up to 2TB · Touch Bar · True Tone" },
        { model:'MacBook Pro 15"', year:"2018", chip:"Intel Core i7/i9", img:"/catalog/apple-macbook-pro-15-2018-intel-core-i7-i9.jpg",     specs:"Up to 32GB · Up to 4TB · AMD Radeon Pro · Touch Bar" },
        { model:'MacBook Pro 13"', year:"2019", chip:"Intel Core i5/i7", img:"/catalog/apple-macbook-pro-13-2018-intel-core-i5-i7.jpg",        specs:"Up to 16GB · Up to 2TB · Touch Bar · True Tone" },
        { model:'MacBook Pro 16"', year:"2019", chip:"Intel Core i7/i9", img:"/catalog/macbook-pro-16-2019.jpg",     specs:"Up to 64GB · Up to 8TB · AMD Radeon Pro · Touch Bar" },
        { model:'MacBook Pro 13"', year:"2020", chip:"Intel / Apple M1", img:"/catalog/macbook-pro-13-2020.jpg",     specs:"Intel: up to 32GB, 4TB · M1: up to 16GB, 2TB · Touch Bar · Magic Keyboard", badge:"M1" },
        { model:'MacBook Pro 14"', year:"2021", chip:"M1 Pro / M1 Max", img:"/catalog/apple-macbook-pro-14-2021-m1-pro-m1-max.jpg",      specs:"Up to 64GB · Up to 8TB · Mini-LED ProMotion 120Hz · MagSafe 3", badge:"M1 Pro" },
        { model:'MacBook Pro 16"', year:"2021", chip:"M1 Pro / M1 Max", img:"/catalog/macbook-pro-16-m1.jpg",      specs:"Up to 64GB · Up to 8TB · 16.2\" Mini-LED · HDMI · SD card", badge:"M1 Max" },
        { model:'MacBook Pro 13"', year:"2022", chip:"Apple M2", img:"/catalog/macbook-pro-13-m2.jpg",             specs:"Up to 24GB · Up to 2TB · Touch Bar · 2× Thunderbolt / USB 4", badge:"M2" },
        { model:'MacBook Pro 14"', year:"2023", chip:"M2 Pro / M2 Max", img:"/catalog/apple-macbook-pro-14-2023-m2-pro-m2-max.jpg",      specs:"Up to 96GB · Up to 8TB · ProMotion 120Hz · Notch display", badge:"M2 Pro" },
        { model:'MacBook Pro 16"', year:"2023", chip:"M2 Pro / M2 Max", img:"/catalog/apple-macbook-pro-16-2023-m2-pro-m2-max.jpg",      specs:"Up to 96GB · Up to 8TB · 16.2\" Liquid Retina XDR", badge:"M2 Max" },
        { model:'MacBook Pro 14"', year:"2023", chip:"M3 / M3 Pro / M3 Max", img:"/catalog/apple-macbook-pro-14-2024-m3-m3-pro-m3-max.jpg", specs:"Up to 128GB · Up to 8TB · Space Black option · Wi-Fi 6E", badge:"M3" },
        { model:'MacBook Pro 16"', year:"2023", chip:"M3 Pro / M3 Max", img:"/catalog/apple-macbook-pro-16-2024-m3-pro-m3-max.jpg",      specs:"Up to 128GB · Up to 8TB · 16.2\" · HDMI 2.1 · SD card", badge:"M3 Max" },
        { model:'MacBook Pro 14"', year:"2024", chip:"M4 / M4 Pro / M4 Max", img:"/catalog/macbook-pro-14-m4.jpg", specs:"Up to 128GB · Up to 8TB · Nano-texture option · MagSafe 3 · Wi-Fi 6E", badge:"M4" },
        { model:'MacBook Pro 16"', year:"2024", chip:"M4 Pro / M4 Max", img:"/catalog/apple-macbook-pro-16-2024-m4-pro-m4-max.jpg",      specs:"Up to 128GB · Up to 8TB · 16.2\" Liquid Retina XDR · HDMI 2.1", badge:"M4 Max" },
        { model:'MacBook Pro 14"', year:"2025–26", chip:"M5 / M5 Pro / M5 Max", img:"/catalog/apple-macbook-pro-14-2025-m5-m5-pro-m5-max.jpg", specs:"Up to 128GB · Up to 8TB · Wi-Fi 7 (M5 Pro/Max) · Advanced Neural Engine", badge:"M5" },
        { model:'MacBook Pro 16"', year:"2026", chip:"M5 Pro / M5 Max", img:"/catalog/apple-macbook-pro-16-2025-m5-pro-m5-max.jpg",      specs:"Up to 128GB · Up to 8TB · 16.2\" Liquid Retina XDR · Wi-Fi 7", badge:"M5 Max" },
      ]},
      { title:"iMac", items:[
        { model:'iMac 21.5"', year:"2019", chip:"Intel Core i3/i5/i7", img:"/catalog/apple-imac-21-5-2019-intel-core-i3-i5-i7.jpg",      specs:"Up to 32GB · Up to 1TB Fusion · Radeon Pro 555X · 4K Retina" },
        { model:'iMac 27"',   year:"2019", chip:"Intel Core i5/i9", img:"/catalog/apple-imac-27-2019-intel-core-i5-i9.jpg",         specs:"Up to 64GB · Up to 3TB Fusion · Radeon Pro 580X · 5K Retina" },
        { model:'iMac 27"',   year:"2020", chip:"Intel Core i5/i7/i9", img:"/catalog/apple-imac-27-2020-intel-core-i5-i9.jpg",         specs:"Up to 128GB · Up to 8TB SSD · Radeon Pro 5700 · Nano-texture option" },
        { model:'iMac 24"',   year:"2021", chip:"Apple M1", img:"/catalog/apple-imac-24-2021-apple-m1.jpg",                 specs:"Up to 16GB · Up to 2TB SSD · 4.5K Retina · 7 colors · Touch ID", badge:"M1" },
        { model:'iMac 24"',   year:"2023", chip:"Apple M3", img:"/catalog/apple-imac-24-2023-apple-m3.jpg",                 specs:"Up to 24GB · Up to 2TB SSD · 4.5K Retina · Wi-Fi 6E · 7 colors", badge:"M3" },
        { model:'iMac 24"',   year:"2024", chip:"Apple M4", img:"/catalog/apple-imac-24-2024-apple-m4.jpg",                 specs:"Up to 32GB · Up to 2TB SSD · 4.5K Retina · Nano-texture option · 7 colors", badge:"M4" },
        { model:'iMac 24"',   year:"2026", chip:"Apple M6", img:"/catalog/apple-imac-24-m6.jpg",                 specs:"Up to 32GB · Up to 2TB SSD · 4.5K Retina · Wi-Fi 7", badge:"M6" },
      ]},
      { title:"iPhone", items:[
        { model:"iPhone XS / XS Max",       year:"2018", chip:"A12 Bionic", img:"/catalog/apple-iphone-xs-xs-max-2018-a12-bionic.jpg",  specs:"5.8\" / 6.5\" Super Retina OLED · Face ID · Dual 12MP cameras" },
        { model:"iPhone XR",                year:"2018", chip:"A12 Bionic", img:"/catalog/apple-iphone-xr-2018-a12-bionic.jpg",  specs:"6.1\" Liquid Retina · Face ID · 128/256GB · Dual SIM" },
        { model:"iPhone 11",                year:"2019", chip:"A13 Bionic", img:"/catalog/apple-iphone-11-2019-a13-bionic.jpg",  specs:"6.1\" · Dual 12MP cameras · Night mode · 64/128/256GB" },
        { model:"iPhone 11 Pro / Pro Max",  year:"2019", chip:"A13 Bionic", img:"/catalog/apple-iphone-11-pro-pro-max-2019-a13-bionic.jpg",  specs:"5.8\" / 6.5\" Super Retina XDR · Triple camera · Deep Fusion" },
        { model:"iPhone 12 / mini",         year:"2020", chip:"A14 Bionic", img:"/catalog/apple-iphone-12-mini-2020-a14-bionic.jpg",  specs:"6.1\" / 5.4\" Super Retina XDR · 5G · MagSafe · OLED", badge:"5G" },
        { model:"iPhone 12 Pro / Pro Max",  year:"2020", chip:"A14 Bionic", img:"/catalog/apple-iphone-12-pro-pro-max-2020-a14-bionic.jpg",  specs:"6.1\" / 6.7\" · LiDAR · 5G · ProRAW · Night Portrait", badge:"5G" },
        { model:"iPhone 13 / mini",         year:"2021", chip:"A15 Bionic", img:"/catalog/apple-iphone-13-mini-2021-a15-bionic.jpg",  specs:"6.1\" / 5.4\" · Cinematic mode · Photographic Styles · 5G" },
        { model:"iPhone 13 Pro / Pro Max",  year:"2021", chip:"A15 Bionic", img:"/catalog/apple-iphone-13-pro-pro-max-2021-a15-bionic.jpg",  specs:"6.1\" / 6.7\" · ProMotion 120Hz · Macro · ProRes video", badge:"Pro" },
        { model:"iPhone 14 / Plus",         year:"2022", chip:"A15 Bionic", img:"/catalog/apple-iphone-14-plus-2022-a15-bionic.jpg",  specs:"6.1\" / 6.7\" · Crash Detection · Emergency SOS · eSIM" },
        { model:"iPhone 14 Pro / Pro Max",  year:"2022", chip:"A16 Bionic", img:"/catalog/apple-iphone-14-pro-pro-max-2022-a16-bionic.jpg",  specs:"6.1\" / 6.7\" · Dynamic Island · Always-On Display · 48MP", badge:"Pro" },
        { model:"iPhone 15 / Plus",         year:"2023", chip:"A16 Bionic", img:"/catalog/apple-iphone-15-plus-2023-a16-bionic.jpg",  specs:"6.1\" / 6.7\" · USB-C · Dynamic Island · 48MP main" },
        { model:"iPhone 15 Pro / Pro Max",  year:"2023", chip:"A17 Pro", img:"/catalog/apple-iphone-15-pro-pro-max-2023-a17-pro.jpg",     specs:"6.1\" / 6.7\" · Titanium · Action Button · USB 3 · 5× zoom (Pro Max)", badge:"Pro" },
        { model:"iPhone 16 / Plus",         year:"2024", chip:"A18", img:"/catalog/apple-iphone-16-plus-2024-a18.jpg",         specs:"6.1\" / 6.7\" · Camera Control · Apple Intelligence · USB-C" },
        { model:"iPhone 16 Pro / Pro Max",  year:"2024", chip:"A18 Pro", img:"/catalog/apple-iphone-16-pro-pro-max-2024-a18-pro.jpg",     specs:"6.3\" / 6.9\" · Camera Control · 4K 120fps · 5× Tetraprism" },
        { model:"iPhone 17",                year:"2025", chip:"A19", img:"/catalog/apple-iphone-17-2025-a19.jpg",         specs:"6.3\" OLED · ProMotion 120Hz · Dual 48MP cameras · Apple Intelligence · USB-C", badge:"New" },
        { model:"iPhone Air",            year:"2025", chip:"A19 Pro", img:"/catalog/apple-iphone-17-air-2025-a19.jpg",         specs:"6.5\" · Ultra-thin 5.6mm · Single rear camera · Titanium · Apple Intelligence", badge:"New" },
        { model:"iPhone 17 Pro",            year:"2025", chip:"A19 Pro", img:"/catalog/apple-iphone-17-pro-2025-a19-pro.jpg",     specs:"6.3\" · Triple camera · ProRes 4K 120fps · 8× optical-quality zoom · Aluminium · Action Button", badge:"New" },
        { model:"iPhone 17 Pro Max",        year:"2025", chip:"A19 Pro", img:"/catalog/apple-iphone-17-pro-max-2025-a19-pro.jpg",     specs:"6.9\" · 8× optical-quality zoom · ProRes 4K 120fps · Aluminium · Up to 2TB", badge:"New" },
        // Colours and storage from the supplier list; chip and screen confirmed by the owner.
        { model:"iPhone 18 Pro",            year:"New",  chip:"A20 Pro", img:"/catalog/apple-iphone-18-pro-new-a20-pro.jpg",     specs:"6.3\" · Black, Burgundy, Glacier · 256GB" },
        { model:"iPhone 18 Pro Max",        year:"New",  chip:"A20 Pro", img:"/catalog/apple-iphone-18-pro-max-new-a20-pro.jpg",     specs:"6.9\" · Black, Silver, Burgundy, Glacier · 256GB / 512GB" },
      ]},
      { title:"iPad", items:[
        { model:"iPad 6th Gen",               year:"2018", chip:"A10 Fusion", img:"/catalog/apple-ipad-6th-gen-2018-a10-fusion.jpg",   specs:"9.7\" Retina · 32/128GB · Touch ID · Apple Pencil 1st gen" },
        { model:'iPad Pro 11" / 12.9"',       year:"2018", chip:"A12X Bionic", img:"/catalog/apple-ipad-pro-11-12-9-2018-a12x-bionic.jpg",  specs:"Face ID · USB-C · Apple Pencil 2 · Smart Keyboard Folio" },
        { model:"iPad mini 5th Gen",          year:"2019", chip:"A12 Bionic", img:"/catalog/apple-ipad-mini-5th-gen-2019-a12-bionic.jpg",   specs:"7.9\" Retina · 64/256GB · Touch ID · Apple Pencil 1st gen" },
        { model:"iPad Air 3rd Gen",           year:"2019", chip:"A12 Bionic", img:"/catalog/apple-ipad-air-3rd-gen-2019-a12-bionic.jpg",   specs:"10.5\" · Touch ID · Apple Pencil 1 · Smart Keyboard" },
        { model:"iPad 7th Gen",               year:"2019", chip:"A10 Fusion", img:"/catalog/apple-ipad-7th-gen-2019-a10-fusion.jpg",   specs:"10.2\" · Smart Connector · Apple Pencil 1 · 32/128GB" },
        { model:'iPad Pro 11" / 12.9"',       year:"2020", chip:"A12Z Bionic", img:"/catalog/apple-ipad-pro-11-12-9-2020-a12z-bionic.jpg",  specs:"LiDAR · Magic Keyboard support · Wi-Fi 6 · USB-C" },
        { model:"iPad 8th Gen",               year:"2020", chip:"A12 Bionic", img:"/catalog/apple-ipad-8th-gen-2020-a12-bionic.jpg",   specs:"10.2\" · Neural Engine · 32/128GB · Smart Connector" },
        { model:"iPad Air 4th Gen",           year:"2020", chip:"A14 Bionic", img:"/catalog/apple-ipad-air-4th-gen-2020-a14-bionic.jpg",   specs:"10.9\" · USB-C · Apple Pencil 2 · Touch ID top button" },
        { model:'iPad Pro 11" / 12.9"',       year:"2021", chip:"Apple M1", img:"/catalog/apple-ipad-pro-11-12-9-2021-apple-m1.jpg",     specs:"5G · Thunderbolt/USB 4 · Mini-LED (12.9\") · Center Stage", badge:"M1" },
        { model:"iPad mini 6th Gen",          year:"2021", chip:"A15 Bionic", img:"/catalog/apple-ipad-mini-6th-gen-2021-a15-bionic.jpg",   specs:"8.3\" · USB-C · 5G · Apple Pencil 2 · Touch ID top button", badge:"5G" },
        { model:"iPad 9th Gen",               year:"2021", chip:"A13 Bionic", img:"/catalog/apple-ipad-9th-gen-2021-a13-bionic.jpg",   specs:"10.2\" · True Tone · 64/256GB · Apple Pencil 1 · Neural Engine" },
        { model:"iPad Air 5th Gen",           year:"2022", chip:"Apple M1", img:"/catalog/apple-ipad-air-5th-gen-2022-apple-m1.jpg",     specs:"10.9\" · 5G · USB-C · Center Stage · M1 chip", badge:"M1" },
        { model:"iPad 10th Gen",              year:"2022", chip:"A14 Bionic", img:"/catalog/apple-ipad-10th-gen-2022-a14-bionic.jpg",   specs:"10.9\" · USB-C · 5G · Front landscape camera · Wi-Fi 6" },
        { model:'iPad Pro 11" / 12.9"',       year:"2022", chip:"Apple M2", img:"/catalog/apple-ipad-pro-11-12-9-2022-apple-m2.jpg",     specs:"Wi-Fi 6E · Apple Pencil hover · ProRes video · Bluetooth 5.3", badge:"M2" },
        { model:'iPad Pro 11" / 13"',         year:"2024", chip:"Apple M4", img:"/catalog/ipad-pro-m4.jpg",     specs:"Ultra Retina XDR OLED · Nano-texture option · Thinnest Apple device", badge:"M4" },
        { model:'iPad Air 11" / 13"',         year:"2024", chip:"Apple M2", img:"/catalog/apple-ipad-air-11-13-2024-apple-m2.jpg",     specs:"First 13\" iPad Air · 5G · USB-C · Center Stage · Wi-Fi 6E", badge:"M2" },
        { model:"iPad mini 7th Gen",          year:"2024", chip:"A17 Pro", img:"/catalog/apple-ipad-mini-7th-gen-2024-a17-pro.jpg",      specs:"8.3\" · Apple Intelligence · Wi-Fi 6E · USB-C · Neural Engine", badge:"New" },
      ]},
      { title:"Mac mini", items:[
        { model:"Mac mini",        year:"2018", chip:"Intel Core i3/i5/i7", img:"/catalog/apple-mac-mini-2018-intel-core-i3-i5-i7.jpg",  specs:"Up to 64GB RAM · Up to 2TB SSD · 4× Thunderbolt 3 · 2× USB-A · HDMI 2.0" },
        { model:"Mac mini",        year:"2020", chip:"Apple M1", img:"/catalog/apple-mac-mini-2020-apple-m1.jpg",              specs:"Up to 16GB · Up to 2TB SSD · 2× Thunderbolt/USB 4 · HDMI 2.0 · Wi-Fi 6", badge:"M1" },
        { model:"Mac mini",        year:"2023", chip:"Apple M2", img:"/catalog/mac-mini-m2.jpg",              specs:"Up to 24GB · Up to 2TB SSD · 2× Thunderbolt 4 · HDMI 2.1 · Wi-Fi 6E", badge:"M2" },
        { model:"Mac mini",        year:"2023", chip:"Apple M2 Pro", img:"/catalog/mac-mini-m2.jpg",          specs:"Up to 32GB · Up to 8TB SSD · 4× Thunderbolt 4 · HDMI 2.1 · Up to 10GbE LAN", badge:"M2 Pro" },
        { model:"Mac mini",        year:"2024", chip:"Apple M4", img:"/catalog/apple-mac-mini-2024-apple-m4.jpg",              specs:"Up to 32GB · Up to 2TB SSD · 3× Thunderbolt 4 · HDMI 2.1 · Wi-Fi 6E", badge:"M4" },
        { model:"Mac mini",        year:"2024", chip:"Apple M4 Pro", img:"/catalog/apple-mac-mini-2024-apple-m4.jpg",          specs:"Up to 64GB · Up to 8TB SSD · 3× Thunderbolt 5 · Up to 10GbE LAN · Wi-Fi 6E", badge:"M4 Pro" },
      ]},
      { title:"Mac Studio", items:[
        { model:"Mac Studio",      year:"2022", chip:"Apple M1 Max", img:"/catalog/apple-mac-studio-2022-apple-m1-max.jpg",          specs:"Up to 64GB · Up to 8TB SSD · 4× Thunderbolt 4 · HDMI 2.0 · 10GbE LAN", badge:"M1 Max" },
        { model:"Mac Studio",      year:"2022", chip:"Apple M1 Ultra", img:"/catalog/apple-mac-studio-2022-apple-m1-max.jpg",        specs:"Up to 128GB · Up to 8TB SSD · 6× Thunderbolt 4 · HDMI · 10GbE LAN", badge:"M1 Ultra" },
        { model:"Mac Studio",      year:"2023", chip:"Apple M2 Max", img:"/catalog/apple-mac-studio-2023-apple-m2-max.jpg",          specs:"Up to 96GB · Up to 8TB SSD · 4× Thunderbolt 4 · HDMI 2.1 · Wi-Fi 6E", badge:"M2 Max" },
        { model:"Mac Studio",      year:"2023", chip:"Apple M2 Ultra", img:"/catalog/apple-mac-studio-2023-apple-m2-max.jpg",        specs:"Up to 192GB · Up to 8TB SSD · 6× Thunderbolt 4 · HDMI · 10GbE LAN", badge:"M2 Ultra" },
        { model:"Mac Studio",      year:"2025", chip:"Apple M4 Max", img:"/catalog/apple-mac-studio-2023-apple-m2-max.jpg",          specs:"Up to 128GB · Up to 8TB SSD · 4× Thunderbolt 5 · HDMI 2.1 · Wi-Fi 6E", badge:"M4 Max" },
        { model:"Mac Studio",      year:"2025", chip:"Apple M3 Ultra", img:"/catalog/apple-mac-studio-2023-apple-m2-max.jpg",        specs:"Up to 256GB · Up to 16TB SSD · 6× Thunderbolt 5 · HDMI 2.1 · 10GbE LAN", badge:"M3 Ultra" },
        { model:"Mac Studio",      year:"2026", chip:"Apple M5 Max", img:"/catalog/apple-mac-studio-m5-max.jpg",          specs:"Up to 128GB · Up to 8TB SSD · 4× Thunderbolt 5 · HDMI 2.1 · 10GbE LAN · Wi-Fi 7", badge:"M5 Max" },
        { model:"Mac Studio",      year:"2026", chip:"Apple M5 Ultra", img:"/catalog/apple-mac-studio-m5-ultra.jpg",        specs:"Up to 512GB · Up to 16TB SSD · 6× Thunderbolt 5 · HDMI 2.1 · 10GbE LAN · Wi-Fi 7", badge:"M5 Ultra" },
      ]},
      { title:"AirPods", items:[
        { model:"AirPods 2nd Gen",           year:"2019", chip:"H1 chip", img:"/catalog/apple-airpods-2nd-gen-2019-h1-chip.jpg",    specs:"In-ear · 5h listening · Lightning or wireless charging case · Siri hands-free" },
        { model:"AirPods 3rd Gen",           year:"2021", chip:"H1 chip", img:"/catalog/apple-airpods-3rd-gen-2021-h1-chip.jpg",    specs:"Contour fit · 6h listening · MagSafe charging case · Spatial Audio · IPX4" },
        { model:"AirPods 4th Gen",           year:"2024", chip:"H2 chip", img:"/catalog/airpods-4.jpg",    specs:"Redesigned fit · 5h listening · USB-C case · Personalized Spatial Audio", badge:"New" },
        { model:"AirPods 4th Gen ANC",       year:"2024", chip:"H2 chip", img:"/catalog/airpods-4.jpg",    specs:"Active Noise Cancellation · Transparency mode · USB-C · 4h ANC listening", badge:"New" },
        { model:"AirPods Pro 1st Gen",       year:"2019", chip:"H1 chip", img:"/catalog/apple-airpods-pro-1st-gen-2019-h1-chip.jpg",    specs:"In-ear ANC · Transparency mode · Adaptive EQ · IPX4 · Lightning case" },
        { model:"AirPods Pro 2nd Gen",       year:"2022", chip:"H2 chip", img:"/catalog/apple-airpods-pro-2nd-gen-2022-h2-chip.jpg",    specs:"2× ANC · Adaptive Transparency · Personalized Spatial Audio · MagSafe" },
        { model:"AirPods Pro 2nd Gen",       year:"2023", chip:"H2 chip", img:"/catalog/apple-airpods-pro-2nd-gen-2022-h2-chip.jpg",    specs:"USB-C case · Lossless audio with Vision Pro · Hearing health features", badge:"USB-C" },
        { model:"AirPods Max",               year:"2020", chip:"H1 chip", img:"/catalog/airpods-max.jpg",    specs:"Over-ear · Computational audio · ANC · Transparency · Lightning · 20h" },
        { model:"AirPods Max",               year:"2024", chip:"H1 chip", img:"/catalog/airpods-max.jpg",    specs:"Over-ear · USB-C · 5 new colors · ANC · Transparency · 20h battery", badge:"USB-C" },
      ]},
      { title:"Keyboards, Mouse & Trackpad", items:[
        { model:"Magic Keyboard",                        year:"2024", chip:"—", img:"/catalog/apple-magic-keyboard-2021.jpg", specs:"Wireless Bluetooth · USB-C rechargeable · Scissor mechanism · 12 function keys" },
        { model:"Magic Keyboard with Touch ID",          year:"2024", chip:"—", img:"/catalog/apple-magic-keyboard-with-touch-id-2021.jpg", specs:"Touch ID fingerprint · Compatible with Apple Silicon Macs · USB-C · Bluetooth", badge:"Touch ID" },
        { model:"Magic Keyboard with Touch ID & Numpad", year:"2024", chip:"—", img:"/catalog/apple-magic-keyboard-with-touch-id-numpad-2021.jpg", specs:"Full numpad · Touch ID · USB-C · Bluetooth · Scissor mechanism", badge:"Touch ID" },
        { model:"Magic Keyboard for iPad (Landscape)",   year:"2024+", chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-landscape-2024.jpg", specs:"Built-in trackpad · Function row · USB-C passthrough · Landscape orientation", badge:"New" },
        { model:"Magic Mouse",                           year:"2024", chip:"—", img:"/catalog/apple-magic-mouse-2021.jpg", specs:"Multi-Touch surface · Wireless Bluetooth · USB-C rechargeable · White or black" },
        { model:"Magic Trackpad",                        year:"2024", chip:"—", img:"/catalog/apple-magic-trackpad-2021.jpg", specs:"Large surface · Force Touch · Haptic feedback · USB-C rechargeable · Bluetooth" },
      ]},
      { title:"iPad Magic Keyboards", items:[
        { model:'Magic Keyboard for iPad Pro 11"',       year:"2018–22", chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-pro-11-2018-22.jpg", specs:"Floating cantilever design · Built-in trackpad · USB-C passthrough · Backlit" },
        { model:'Magic Keyboard for iPad Pro 12.9"',     year:"2018–22", chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-pro-12-9-2018-22.jpg", specs:"Full-size floating design · Trackpad · USB-C passthrough · Backlit keys" },
        { model:'Magic Keyboard for iPad Pro 11" (M4)',  year:"2024",   chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-landscape-2024.jpg", specs:"Thinner design · Function row · USB-C · Aluminum top case · Backlit", badge:"New" },
        { model:'Magic Keyboard for iPad Pro 13" (M4)',  year:"2024",   chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-pro-13-m4-2024.jpg", specs:"Landscape · Function row · USB-C passthrough · Aluminum · Backlit keys", badge:"New" },
        { model:'Magic Keyboard for iPad Air 11"',       year:"2024",   chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-pro-11-2018-22.jpg", specs:"Compatible with iPad Air M2 11\" · Trackpad · USB-C passthrough · Backlit", badge:"New" },
        { model:'Magic Keyboard for iPad Air 13"',       year:"2024",   chip:"—", img:"/catalog/apple-magic-keyboard-for-ipad-pro-12-9-2018-22.jpg", specs:"Compatible with iPad Air M2 13\" · First 13\" iPad Air keyboard · Backlit", badge:"New" },
        { model:"Magic Keyboard Folio",                  year:"2022+", chip:"—", img:"/catalog/apple-magic-keyboard-folio-2022.jpg", specs:"For iPad 10th gen and A16 · Detachable · Function row · Trackpad · No charging needed" },
        { model:"Smart Keyboard Folio",                  year:"2018–22", chip:"—", img:"/catalog/apple-smart-keyboard-folio-2018-22.jpg", specs:"For iPad Pro 11\"/12.9\" · Fabric cover · Attaches magnetically · No charging needed" },
      ]},
    ],
  },
  hp:{
    accent:"#0096D6",
    sections:[
      { title:"EliteBook", items:[
        { model:"EliteBook 840 G5/G6",    year:"2018–19", chip:"Intel Core i5/i7 8th Gen", img:"/catalog/hp-elitebook-840-g5-g6-2018-19-intel-core-i5-i7-8th-10th-gen.jpg", specs:"14\" · Up to 32GB · vPro · MIL-SPEC · HP Sure View optional" },
        { model:"EliteBook 840 G7/G8",    year:"2020–21", chip:"Intel 10th/11th Gen", img:"/catalog/elitebook-840-g7.jpg",           specs:"14\" · Up to 64GB · HP Sure View · 4G LTE optional · Wolf Security" },
        { model:"EliteBook 840 G9/G10",   year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/hp-elitebook-840-g9-g10-2022-23-intel-12th-13th-gen.jpg",           specs:"14\" · Up to 64GB · HP Wolf Pro Security · Wi-Fi 6E", badge:"Popular" },
        { model:"EliteBook 860 G10/G11",  year:"2023–24", chip:"Intel 13th/Core Ultra", img:"/catalog/hp-elitebook-860-g10-g11-2023-24-intel-13th-core-ultra.jpg",         specs:"16\" · Up to 64GB · HP Wolf Security · OLED display option · Wi-Fi 6E" },
        { model:"EliteBook 850 G5/G6/G7", year:"2018–20", chip:"Intel Core i5/i7", img:"/catalog/hp-elitebook-850-g5-g6-g7-2018-20-intel-core-i5-i7.jpg",             specs:"15.6\" · Up to 64GB (G7) · HP Sure View · Bang & Olufsen audio" },
        { model:"EliteBook 1040 G9/G10",  year:"2022–23", chip:"Intel 12th/13th Gen vPro", img:"/catalog/hp-elitebook-1040-g9-g10-2022-23-intel-12th-13th-gen-vpro.jpg",     specs:"14\" · Up to 64GB · 5G option · HP Sure View · Ultra-thin" },
        { model:"EliteBook Ultra 14 G1q", year:"2024",    chip:"Snapdragon X Elite", img:"/catalog/hp-elitebook-ultra-14-g1q-2024-snapdragon-x-elite.jpg",           specs:"14\" · Up to 32GB · Copilot+ PC · 45 TOPS NPU · Wi-Fi 7", badge:"New" },
      ]},
      { title:"ProBook", items:[
        { model:"ProBook 440 G5/G6/G7",   year:"2018–20", chip:"Intel Core i3/i5/i7", img:"/catalog/hp-probook-440-g5-g6-g7-2018-20-intel-core-i3-i5-i7.jpg",          specs:"14\" · Up to 32GB · Fingerprint reader · HP Fast Charge" },
        { model:"ProBook 450 G6/G7",      year:"2019–20", chip:"Intel Core i3/i5/i7", img:"/catalog/hp-probook-450-g6-g7-2019-20-intel-core-i3-i5-i7.jpg",          specs:"15.6\" · Up to 32GB · Numeric keypad · HP Fast Charge" },
        { model:"ProBook 440/450 G8/G9",  year:"2021–22", chip:"Intel 11th/12th Gen", img:"/catalog/hp-probook-440-450-g8-g9-2021-22-intel-11th-12th-gen.jpg",          specs:"14\"/15.6\" · Up to 32GB · USB-C · Fast Charge" },
        { model:"ProBook 440/450 G10",    year:"2023",    chip:"Intel 13th Gen", img:"/catalog/hp-probook-440-450-g10-2023-intel-13th-gen.jpg",               specs:"14\"/15.6\" · Up to 32GB · Wi-Fi 6E" },
        { model:"ProBook 445/455 G10",    year:"2023",    chip:"AMD Ryzen 3/5/7", img:"/catalog/hp-probook-440-450-g10-2023-intel-13th-gen.jpg",            specs:"14\"/15.6\" · Up to 32GB · AMD Radeon · Business · Fast Charge", badge:"Popular" },
        { model:"ProBook 460 G11",        year:"2024",    chip:"Intel Core Ultra 5/7", img:"/catalog/hp-probook-460-g11-2024-intel-core-ultra-5-7.jpg",         specs:"16\" · Up to 48GB · AI-Ready · WUXGA IPS · Wi-Fi 6E" },
      ]},
      { title:"Spectre & Envy", items:[
        { model:"Spectre x360 13/14",     year:"2021–24", chip:"Intel Evo / Core Ultra", img:"/catalog/hp-spectre-x360-13-14-2021-24-intel-evo-core-ultra.jpg",       specs:"13.5\"/14\" OLED · 2-in-1 · Up to 32GB · Pen support · 2TB SSD" },
        { model:"Spectre x360 16",        year:"2024", chip:"Intel Core Ultra", img:"/catalog/hp-spectre-x360-16-2023-24-intel-core-ultra.jpg",             specs:"16\" OLED · 2-in-1 · Up to 32GB · NVIDIA RTX · 120Hz", badge:"Premium" },
        { model:"Envy x360 13/14",        year:"2022–24", chip:"Intel/AMD Ryzen 5/7", img:"/catalog/hp-envy-x360-13-14-2022-24-intel-amd-ryzen-5-7.jpg",          specs:"13.3\"/14\" · 2-in-1 · OLED option · Up to 32GB · Wi-Fi 6E" },
        { model:"Envy x360 15/16",        year:"2022–24", chip:"Intel/AMD Ryzen 7", img:"/catalog/hp-envy-x360-15-16-2022-24-intel-amd-ryzen-7.jpg",            specs:"15.6\"/16\" · 2-in-1 · OLED option · Up to 32GB · Fast Charge" },
        { model:"Envy 17",                year:"2023–24", chip:"Intel 13th Gen / Core Ultra", img:"/catalog/hp-envy-17-2023-24-intel-core-ultra.jpg",             specs:"17.3\" · Up to 32GB · NVIDIA RTX 3050 option · FHD · HDMI 2.1" },
      ]},
      { title:"Pavilion & Victus", items:[
        { model:"Pavilion 14/15",         year:"2022–24", chip:"Intel Core i3/i5/AMD Ryzen", img:"/catalog/hp-pavilion-14-15-2022-24-intel-core-i3-i5-amd-ryzen.jpg",   specs:"14\"/15.6\" · Up to 16GB · FHD IPS · HP Fast Charge · Budget-friendly" },
        { model:"Pavilion Plus 14/16",    year:"2023–24", chip:"Intel Core Ultra/AMD Ryzen 7", img:"/catalog/hp-pavilion-plus-14-16-2023-24-intel-core-ultra-amd-ryzen-7.jpg", specs:"14\"/16\" · 2.8K OLED option (14\") · Up to 32GB (14\") · Thin & light", badge:"Popular" },
        { model:"Victus 15/16",           year:"2022–24", chip:"Intel/AMD + NVIDIA RTX", img:"/catalog/hp-victus-15-16-2022-24-intel-amd-nvidia-rtx.jpg",       specs:"15.6\"/16.1\" · Up to 32GB (16.1\") · Up to RTX 4070 · 144Hz · Gaming" },
        { model:"Victus 15 AMD",          year:"2022–24", chip:"AMD Ryzen 5/7 + Radeon RX", img:"/catalog/hp-victus-15-amd-2023-24-amd-ryzen-5-7-rx-6500m.jpg",    specs:"15.6\" · Up to 16GB · 144Hz · AMD FreeSync · Budget gaming" },
      ]},
      { title:"ZBook Workstations", items:[
        { model:"ZBook Firefly 14 G9/G10", year:"2022–23", chip:"Intel 12th/13th Gen vPro", img:"/catalog/hp-zbook-firefly-14-g9-g10-2022-23-intel-12th-13th-gen-vpro.jpg",    specs:"14\" · Up to 64GB · NVIDIA T550 / RTX A500 · ISV certified · MIL-SPEC" },
        { model:"ZBook Firefly 16 G10/G11",year:"2023–24", chip:"Intel 13th/Core Ultra", img:"/catalog/hp-zbook-firefly-16-g10-g11-2023-24-intel-13th-core-ultra.jpg",       specs:"16\" · Up to 64GB · NVIDIA RTX · OLED option · Wolf Security" },
        { model:"ZBook Studio G9/G10",     year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/hp-zbook-studio-g9-g10-2022-23-intel-12th-13th-gen.jpg",         specs:"16\" OLED option · Up to 64GB · NVIDIA RTX up to 4000 Ada · Creator workstation", badge:"Workstation" },
        { model:"ZBook Power G9/G10/G11",  year:"2022–24", chip:"Intel 12th/13th/Core Ultra", img:"/catalog/hp-zbook-power-g9-g10-g11-2022-24-intel-12th-13th-core-ultra.jpg",  specs:"15.6\"/16\" · Up to 64GB · NVIDIA RTX up to 3000 Ada · ISV certified" },
        { model:"ZBook Ultra 14 G1a",   year:"2025",    chip:"AMD Ryzen AI Max Pro", img:"/catalog/hp-zbook-ultra-14-16-g1a-2024-amd-ryzen-ai-max-pro.jpg",         specs:"14\" OLED option · Up to 128GB · RDNA 3.5 integrated · Wi-Fi 7", badge:"New" },
      ]},
      { title:"HP Desktops & All-in-One", items:[
        { model:"HP EliteOne 870 G9",      year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/hp-hp-eliteone-800-g9-2022-23-intel-12th-13th-gen.jpg",         specs:"27\" All-in-One · Up to 64GB · FHD/QHD IPS · vPro · Wolf Security" },
        { model:"HP ProOne 440 G9",        year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/hp-hp-proone-440-g9-2022-23-intel-12th-13th-gen.jpg",         specs:"23.8\" All-in-One · Up to 64GB · FHD · Business · Radeon option" },
        { model:"HP Z2 Tower G9",          year:"2022–23", chip:"Intel 12th/13th Gen vPro", img:"/catalog/hp-hp-z2-tower-g9-2022-23-intel-12th-13th-gen-vpro.jpg",    specs:"Tower workstation · Up to 192GB · NVIDIA RTX up to 5000 Ada · PCIe 5.0", badge:"Workstation" },
        { model:"HP Elite 800 G9",     year:"2022–23", chip:"Intel 12th/13th Gen vPro", img:"/catalog/hp-hp-elitedesk-800-g9-2022-23-intel-12th-13th-gen-vpro.jpg",    specs:"Mini/SFF/Tower · Up to 128GB (Mini 64GB) · Thunderbolt option · Wolf Security" },
        { model:"HP Pro 400 G9 / Elite 600 G9",   year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/hp-hp-prodesk-400-600-g9-2022-23-intel-12th-gen.jpg",              specs:"SFF/Tower · Up to 64GB (400) / 128GB (600) · Business grade" },
      ]},
      { title:"HP Printers", items:[
        { model:"HP LaserJet Pro M404/M428", year:"2020–23", chip:"—", img:"/catalog/hp-hp-laserjet-pro-m404-m428-2020-23.jpg",                         specs:"Monochrome laser · Up to 38ppm (A4) · Auto duplex option · USB & Ethernet · ADF (M428)" },
        { model:"HP Color LaserJet Pro M454/M479", year:"2020–23", chip:"—", img:"/catalog/hp-hp-color-laserjet-pro-m454-m479-2020-23.jpg",                   specs:"Colour laser · Up to 27ppm (A4) · Auto duplex option · Touchscreen and ADF (M479) · Wi-Fi option", badge:"Popular" },
        { model:"HP OfficeJet Pro 8025e/9020e", year:"2021–24", chip:"—", img:"/catalog/hp-hp-officejet-pro-8025e-9020e-2021-24.jpg",                      specs:"Colour inkjet · Up to 20/24ppm · All-in-one · ADF · Wi-Fi · HP+ optional" },
        { model:"HP DesignJet T230/T630",  year:"2022–24", chip:"—", img:"/catalog/hp-hp-designjet-t230-t630-2022-24.jpg",                           specs:"24\" or 36\" (T630) wide-format · CAD & GIS · USB · Ethernet · Wi-Fi" },
        { model:"HP LaserJet Tank 2504/2604", year:"2023–24", chip:"—", img:"/catalog/hp-hp-laserjet-tank-2504-2604-2023-24.jpg",                        specs:"Mono laser tank · High-yield · Low cost per page · Copy and scan (2604) · USB · Wi-Fi" },
      ]},
    ],
  },
  dell:{
    accent:"#007DB8",
    sections:[
      { title:"XPS Series", items:[
        { model:"Dell XPS 13 9310",       year:"2020–21", chip:"Intel 11th Gen Core i5/i7", img:"/catalog/dell-dell-xps-13-9310-2020-21-intel-11th-gen-core-i5-i7.jpg",    specs:"13.4\" InfinityEdge · Up to 32GB · Thunderbolt 4 · Up to 2TB SSD" },
        { model:"Dell XPS 13 9315/9320",  year:"2022",    chip:"Intel 12th Gen", img:"/catalog/dell-dell-xps-13-9315-9320-2022-intel-12th-gen.jpg",               specs:"13.4\" OLED option · Up to 32GB · USB-C charging · Wi-Fi 6E", badge:"Popular" },
        { model:"Dell XPS 13 9340",       year:"2024",    chip:"Intel Core Ultra", img:"/catalog/dell-dell-xps-13-9340-2024-intel-core-ultra.jpg",             specs:"13.4\" · Up to 64GB · Thunderbolt 4 · AI-Enhanced · OLED option", badge:"New" },
        { model:"Dell XPS 14 9440",       year:"2024",    chip:"Intel Core Ultra", img:"/catalog/dell-dell-xps-14-9440-2024-intel-core-ultra.jpg",             specs:"14.5\" OLED 3.2K · Up to 64GB · NVIDIA RTX 4050 · Thunderbolt 4", badge:"New" },
        { model:"Dell XPS 15 9510/9520",  year:"2021–22", chip:"Intel 11th/12th Gen", img:"/catalog/dell-dell-xps-15-9510-9520-2021-22-intel-11th-12th-gen.jpg",          specs:"15.6\" OLED · Up to 64GB · NVIDIA RTX 3050 Ti · SD card reader" },
        { model:"Dell XPS 15 9530",       year:"2023",    chip:"Intel 13th Gen", img:"/catalog/dell-dell-xps-15-9530-2023-intel-13th-gen.jpg",               specs:"15.6\" · Up to 64GB · NVIDIA RTX 4070 · OLED 3.5K · Wi-Fi 6" },
        { model:"Dell XPS 16 9640",       year:"2024",    chip:"Intel Core Ultra", img:"/catalog/dell-dell-xps-16-9640-2024-intel-core-ultra.jpg",             specs:"16.3\" OLED 4K · Up to 64GB · NVIDIA RTX 4070 · Wi-Fi 7", badge:"New" },
        { model:"Dell XPS 17 9710/9720",  year:"2021–22", chip:"Intel 11th/12th Gen", img:"/catalog/dell-dell-xps-17-9710-9720-2021-22-intel-11th-12th-gen.jpg",          specs:"17\" · Up to 64GB · NVIDIA RTX 3060 · SD card · Thunderbolt 4" },
        { model:"Dell XPS 17 9730",       year:"2023",    chip:"Intel 13th Gen", img:"/catalog/dell-dell-xps-17-9730-2023-intel-13th-gen.jpg",               specs:"17\" UHD+ option · Up to 64GB · NVIDIA RTX 4080 · Wi-Fi 6" },
      ]},
      { title:"Latitude Business", items:[
        { model:"Latitude 3440/3540",     year:"2023",    chip:"Intel 13th Gen Core i3/i5/i7", img:"/catalog/dell-latitude-3440-3540-2023-intel-13th-gen-core-i3-i5.jpg",    specs:"14\"/15.6\" · Up to 64GB · Business entry · Fast Charge · FHD" },
        { model:"Latitude 5420/5520",     year:"2021",    chip:"Intel 11th Gen Core i5/i7", img:"/catalog/dell-latitude-5420-5520-2021-intel-11th-gen-core-i5-i7.jpg",    specs:"14\"/15.6\" · Up to 64GB · vPro option · 4G LTE · Thunderbolt 4" },
        { model:"Latitude 5430/5530",     year:"2022",    chip:"Intel 12th Gen", img:"/catalog/dell-latitude-5430-5530-2022-intel-12th-gen.jpg",               specs:"14\"/15.6\" · Up to 64GB · Wi-Fi 6E · Thunderbolt 4 · LTE optional" },
        { model:"Latitude 5440/5540",     year:"2023",    chip:"Intel 13th Gen", img:"/catalog/dell-latitude-5440-5540-2023-intel-13th-gen.jpg",               specs:"14\"/15.6\" · Up to 64GB · Wi-Fi 6E · MIL-STD tested", badge:"Popular" },
        { model:"Latitude 5450/5550",     year:"2024",    chip:"Intel Core Ultra vPro", img:"/catalog/dell-latitude-5450-5550-2024-intel-core-ultra-vpro.jpg",        specs:"14\"/15.6\" · Up to 64GB · AI PC · Wi-Fi 6E · 5G option", badge:"New" },
        { model:"Latitude 7420/7520",     year:"2021",    chip:"Intel 11th Gen vPro", img:"/catalog/latitude-7420.jpg",          specs:"14\"/15.6\" · Up to 32GB · Carbon fiber · 4G LTE · Thunderbolt 4" },
        { model:"Latitude 7440/7640",     year:"2023",    chip:"Intel 13th Gen vPro", img:"/catalog/dell-latitude-7440-7540-2023-intel-13th-gen-vpro.jpg",          specs:"14\"/16\" · Up to 32GB · Thunderbolt 4" },
        { model:"Latitude 7450",          year:"2024",    chip:"Intel Core Ultra 7 vPro", img:"/catalog/dell-latitude-7450-2024-intel-core-ultra-7-vpro.jpg",      specs:"14\" · Up to 64GB · AI PC · Wi-Fi 7 · Thunderbolt 4 · QHD+ option", badge:"New" },
        { model:"Latitude 9420/9520",     year:"2021", chip:"Intel 11th Gen vPro", img:"/catalog/dell-latitude-9420-9520-2021-22-intel-11th-12th-gen-vpro.jpg",     specs:"14\"/15\" 2-in-1 · Up to 32GB · 5G option · Premium" },
      ]},
      { title:"Inspiron & Vostro", items:[
        { model:"Inspiron 14 5420",       year:"2022", chip:"Intel 12th Gen", img:"/catalog/dell-inspiron-14-5420-2022-24-intel-12th-13th-gen.jpg",          specs:"14\" · Up to 32GB · 2.2K display option · NVIDIA RTX 2050 option" },
        { model:"Inspiron 15 3530",       year:"2023–24", chip:"Intel 13th Gen Core i3/i5/i7", img:"/catalog/dell-inspiron-15-3530-2023-24-intel-13th-gen-core-i3-i5.jpg",    specs:"15.6\" · Up to 16GB · Entry-level · FHD · Numeric keypad" },
        { model:"Inspiron 16 Plus 7620",  year:"2022", chip:"Intel 12th Gen", img:"/catalog/dell-inspiron-16-plus-7620-2022-24-intel-12th-13th-gen.jpg",          specs:"16\" · Up to 64GB · NVIDIA RTX 3060 · 3K display" },
        { model:"Inspiron 16 Plus 7640",       year:"2024",    chip:"Intel Core Ultra", img:"/catalog/dell-inspiron-16-7640-2024-intel-core-ultra.jpg",             specs:"16\" 2.5K · Up to 64GB · NVIDIA RTX 4050/4060 option · Thunderbolt 4", badge:"New" },
        { model:"Vostro 3420/3520",       year:"2022", chip:"Intel 11th/12th Gen", img:"/catalog/dell-vostro-3420-3520-2022-24-intel-12th-13th-gen.jpg",          specs:"14\"/15.6\" · Up to 16GB · Business class · HD webcam · Fast Charge" },
        { model:"Vostro 5620/5625",       year:"2022–23", chip:"Intel/AMD Ryzen", img:"/catalog/dell-vostro-5620-5625-2022-23-intel-amd-ryzen.jpg",              specs:"16\" · Up to 32GB · Slim design · FHD+ display · Fast Charge" },
        { model:"Vostro 16 5640",       year:"2024",    chip:"Intel Core 5/7", img:"/catalog/dell-vostro-5640-5650-2024-intel-core-ultra.jpg",             specs:"16\" · Up to 32GB · FHD+ IPS · Wi-Fi 6 · Slim" },
      ]},
      { title:"Alienware & Gaming", items:[
        { model:"Alienware m16 R1",       year:"2023",    chip:"Intel 13th Gen / AMD Ryzen", img:"/catalog/dell-alienware-m16-r1-2023.jpg",   specs:"16\" QHD+ 240Hz · Up to 64GB · NVIDIA RTX 4070 · Cherry MX KB" },
        { model:"Alienware m16 R2",       year:"2024",    chip:"Intel Core Ultra", img:"/catalog/dell-alienware-m16-r2-2024.jpg",             specs:"16\" QHD+ 240Hz · Up to 64GB · RTX 4070 · Thunderbolt 4 · Cryo-Tech", badge:"New" },
        { model:"Alienware x14 R2",       year:"2023",    chip:"Intel 13th Gen", img:"/catalog/dell-alienware-x14-r2-2023-intel-13th-gen.jpg",               specs:"14\" QHD+ 165Hz · Ultra-thin · Up to 32GB · RTX 4060", badge:"Popular" },
        { model:"Dell G15/G16",           year:"2022–24", chip:"Intel 12th/13th + NVIDIA RTX", img:"/catalog/dell-dell-g15-g16-2022-24-intel-12th-13th-nvidia-rtx.jpg", specs:"15.6\"/16\" 165Hz · Up to 32GB · RTX 3050–4070 · Budget gaming" },
      ]},
      { title:"Precision Workstations", items:[
        { model:"Precision 3480/3580",    year:"2023",    chip:"Intel 13th Gen", img:"/catalog/dell-precision-3480-3580-2023-intel-13th-gen.jpg",               specs:"14\"/15.6\" · Up to 64GB · NVIDIA RTX A500 · ISV certified" },
        { model:"Precision 3581",         year:"2023",    chip:"Intel 13th Gen", img:"/catalog/dell-precision-3581-2023-intel-13th-gen-hx.jpg",            specs:"15.6\" · Up to 64GB · NVIDIA RTX 2000 Ada · Mobile workstation", badge:"Workstation" },
        { model:"Precision 5680",    year:"2023", chip:"Intel 13th Gen", img:"/catalog/dell-precision-5680.jpg",    specs:"16\" OLED option · Up to 64GB · NVIDIA RTX 5000 Ada · Thunderbolt 4" },
        { model:"Precision 7680/7780",    year:"2023",    chip:"Intel 13th Gen HX", img:"/catalog/dell-precision-7680-7780-2023-intel-13th-gen-hx.jpg",            specs:"16\"/17.3\" · Up to 128GB · NVIDIA RTX 5000 Ada · Dual storage", badge:"Workstation" },
      ]},
      { title:"Dell Desktops & Monitors", items:[
        { model:"OptiPlex 3000/5000/7000", year:"2022", chip:"Intel 12th Gen", img:"/catalog/dell-optiplex-3000-5000-7000-2022-24-intel-12th-13th-gen.jpg",         specs:"Tower/SFF/Micro · Up to 128GB · Business grade · vPro option · Wi-Fi" },
        { model:"OptiPlex All-in-One 7410", year:"2023",   chip:"Intel 13th Gen", img:"/catalog/dell-optiplex-all-in-one-7410-2023-intel-13th-gen.jpg",              specs:"23.8\" FHD · Up to 64GB · vPro · Height-adjustable stand · Webcam", badge:"Popular" },
        { model:"Dell U2422H/U2722D",     year:"2022–24", chip:"—", img:"/catalog/dell-dell-u2422h-u2722d-2022-24.jpg",                            specs:"24\"/27\" IPS · FHD/QHD · Daisy chain · USB hub" },
        { model:"Dell P2422H/P2723D",     year:"2022–24", chip:"—", img:"/catalog/dell-dell-p2422h-p2723d-2022-24.jpg",                            specs:"24\"/27\" IPS · FHD/QHD · VESA · USB hub · Height-adjustable" },
      ]},
    ],
  },
  lenovo:{
    accent:"#E60012",
    sections:[
      { title:"ThinkPad X1 Series", items:[
        { model:"ThinkPad X1 Carbon Gen 6/7", year:"2018–19", chip:"Intel 8th/10th Gen", img:"/catalog/lenovo-thinkpad-x1-carbon-gen-6-7-2018-19-intel-8th-10th-gen.jpg",      specs:"14\" · Up to 16GB · MIL-STD-810G · LTE option · IPS" },
        { model:"ThinkPad X1 Carbon Gen 8/9", year:"2020–21", chip:"Intel 10th/11th Gen", img:"/catalog/lenovo-thinkpad-x1-carbon-gen-8-9-2020-21-intel-10th-11th-gen.jpg",     specs:"14\" · Up to 32GB · Wi-Fi 6 · Thunderbolt 3/4 · 65W USB-C" },
        { model:"ThinkPad X1 Carbon Gen 10",  year:"2022",    chip:"Intel 12th Gen vPro", img:"/catalog/lenovo-thinkpad-x1-carbon-gen-10-2022-intel-12th-gen-vpro.jpg",     specs:"14\" · Up to 32GB · Wi-Fi 6E · OLED option · 5G optional", badge:"Popular" },
        { model:"ThinkPad X1 Carbon Gen 11",  year:"2023",    chip:"Intel 13th Gen vPro", img:"/catalog/lenovo-thinkpad-x1-carbon-gen-11-2023-intel-13th-gen-vpro.jpg",     specs:"14\" · Up to 64GB · OLED 2.8K · Thunderbolt 4", badge:"Popular" },
        { model:"ThinkPad X1 Carbon Gen 12",  year:"2024",    chip:"Intel Core Ultra vPro", img:"/catalog/lenovo-thinkpad-x1-carbon-gen-12-2024-intel-core-ultra-vpro.jpg",   specs:"14\" · Up to 64GB · AI features · Wi-Fi 7 · OLED 2.8K", badge:"New" },
        { model:"ThinkPad X1 Yoga Gen 6–8 / 2-in-1 Gen 9",   year:"2021–24", chip:"Intel 11th–Core Ultra", img:"/catalog/thinkpad-x1-yoga.jpg",   specs:"14\" 2-in-1 · OLED option · Up to 64GB · Pen support" },
        { model:"ThinkPad X1 Fold / Fold 16",   year:"2020–23", chip:"Intel Core i5/i7", img:"/catalog/lenovo-thinkpad-x1-fold-gen-1-2-2021-23-intel-core-i5-evo.jpg",    specs:"13.3\"/16.3\" foldable OLED · Up to 32GB (16.3\") · Dual mode · Wireless keyboard" },
      ]},
      { title:"ThinkPad T Series", items:[
        { model:"ThinkPad T14 Gen 1/2",   year:"2020–21", chip:"Intel/AMD Ryzen Pro", img:"/catalog/lenovo-thinkpad-t14-gen-1-2-2020-21-intel-amd-ryzen-pro.jpg",         specs:"14\" · Up to 48GB · LTE option · Thunderbolt 4 (Gen 2 Intel) · MIL-SPEC" },
        { model:"ThinkPad T14s Gen 1/2",  year:"2020–21", chip:"Intel/AMD Ryzen Pro", img:"/catalog/thinkpad-t14s.jpg",         specs:"14\" Slim · Up to 32GB · Wi-Fi 6 · Fingerprint · Thunderbolt 4 (Gen 2 Intel)" },
        { model:"ThinkPad T14 Gen 3/4",   year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/lenovo-thinkpad-t14-gen-3-4-2022-23-intel-12th-13th-gen.jpg",        specs:"14\" · Up to 48GB · Wi-Fi 6E · OLED option · vPro", badge:"Popular" },
        { model:"ThinkPad T14 Gen 5",     year:"2024",    chip:"Intel Core Ultra / AMD Ryzen Pro", img:"/catalog/lenovo-thinkpad-t14-gen-5-2024-intel-core-ultra-snapdragon-x.jpg",specs:"14\" · Up to 64GB · AI PC · Wi-Fi 7 option · OLED option", badge:"New" },
        { model:"ThinkPad T16 Gen 1/2",   year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/lenovo-thinkpad-t16-gen-1-2-2022-23-intel-12th-13th-gen.jpg",        specs:"16\" · Up to 48GB · IPS · 135W USB-C charging · LTE optional" },
        { model:"ThinkPad T16 Gen 3",     year:"2024",    chip:"Intel Core Ultra", img:"/catalog/lenovo-thinkpad-t16-gen-3-2024-intel-core-ultra.jpg",           specs:"16\" · Up to 64GB · AI features · Wi-Fi 6E · OLED option", badge:"New" },
      ]},
      { title:"ThinkPad P Workstations", items:[
        { model:"ThinkPad P14s Gen 3/4",  year:"2022–23", chip:"Intel 12th/13th Gen / AMD", img:"/catalog/lenovo-thinkpad-p14s-gen-3-4-2022-23-intel-12th-13th-gen-amd.jpg",  specs:"14\" · Up to 64GB · NVIDIA RTX A500 option · ISV certified · vPro" },
        { model:"ThinkPad P16s Gen 1/2",  year:"2022–23", chip:"Intel 12th/13th Gen / AMD", img:"/catalog/lenovo-thinkpad-p16s-gen-1-2-2022-23-intel-12th-13th-gen-amd.jpg",  specs:"16\" · Up to 64GB · NVIDIA RTX A500 option · ISV certified · AMD Pro" },
        { model:"ThinkPad P16 Gen 1/2",   year:"2022–23", chip:"Intel 12th/13th Gen HX", img:"/catalog/lenovo-thinkpad-p16-gen-1-2-2022-23-intel-12th-13th-gen-hx.jpg",    specs:"16\" IPS · Up to 192GB · NVIDIA RTX up to 5000 Ada · 4K option", badge:"Workstation" },
        { model:"ThinkPad P1 Gen 6/7",    year:"2023–24", chip:"Intel 13th Gen / Core Ultra", img:"/catalog/lenovo-thinkpad-p1-gen-6-7-2023-24-intel-13th-gen-core-ultra.jpg",specs:"16\" OLED 4K option · Up to 96GB · NVIDIA RTX up to 5000 Ada · Thunderbolt 4", badge:"Workstation" },
      ]},
      { title:"ThinkPad L & E Series", items:[
        { model:"ThinkPad L14 / L15 Gen 1/2", year:"2020–21", chip:"Intel/AMD", img:"/catalog/lenovo-thinkpad-l14-l15-gen-1-2-2020-21-intel-amd.jpg",              specs:"14\"/15.6\" · Up to 64GB · LTE option · MIL-SPEC · Business" },
        { model:"ThinkPad L14 / L15 Gen 3/4", year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/lenovo-thinkpad-l14-l15-gen-3-4-2022-23-intel-12th-13th-gen.jpg",   specs:"14\"/15.6\" · Up to 64GB · Wi-Fi 6E · Fast Charge · Numeric pad (L15)" },
        { model:"ThinkPad L13 / L13 Yoga",    year:"2022–23", chip:"Intel 12th/13th Gen", img:"/catalog/lenovo-thinkpad-l13-l13-yoga-2022-23-intel-12th-gen.jpg",         specs:"13.3\" · Up to 32GB · 2-in-1 option · MIL-SPEC · LTE optional" },
        { model:"ThinkPad E14 Gen 2–5 / E15 Gen 2–4", year:"2020–23", chip:"Intel/AMD Ryzen", img:"/catalog/lenovo-thinkpad-e14-e15-gen-2-5-2020-23-intel-amd-ryzen.jpg",       specs:"14\"/15.6\" · Up to 40GB · Business · FHD IPS · Fast Charge" },
        { model:"ThinkPad E16 Gen 1/2",       year:"2023–24", chip:"Intel 13th/Core Ultra", img:"/catalog/lenovo-thinkpad-e16-gen-1-2-2023-24-intel-13th-core-ultra.jpg", specs:"16\" · Up to 64GB · IPS · Business entry · Fast Charge · Wi-Fi 6E" },
      ]},
      { title:"IdeaPad & Yoga", items:[
        { model:"IdeaPad 5 / Slim 5",     year:"2021–24", chip:"Intel/AMD Ryzen 5/7", img:"/catalog/lenovo-ideapad-5-slim-5-2021-24-intel-amd-ryzen-5-7.jpg",        specs:"14\"/16\" · Up to 32GB · OLED option · Wi-Fi 6 · Backlit KB" },
        { model:"IdeaPad Pro 5",          year:"2023–24", chip:"Intel/AMD Ryzen", img:"/catalog/lenovo-ideapad-pro-5-2023-24-intel-core-ultra-amd.jpg",       specs:"14\"/16\" · Up to 32GB · OLED option · 120Hz · AI features", badge:"Premium" },
        { model:"Yoga 7 / Yoga 9",        year:"2022–24", chip:"Intel/AMD Ryzen", img:"/catalog/lenovo-yoga-7-yoga-9-2022-24-intel-core-ultra-amd-ryzen.jpg", specs:"14\"/16\" 2-in-1 · OLED option · Up to 32GB · Pen support · 360°" },
        { model:"Yoga Book 9i",           year:"2023",    chip:"Intel 13th Gen", img:"/catalog/lenovo-yoga-book-9i-2023-intel-core-ultra.jpg",           specs:"Dual OLED 13.3\" · Up to 16GB · Detachable keyboard · Stylus · Unique", badge:"Premium" },
        { model:"IdeaPad Gaming 3 / 3i",  year:"2022–23", chip:"Intel/AMD + NVIDIA RTX", img:"/catalog/lenovo-ideapad-gaming-3-3i-2022-24-intel-amd-nvidia-rtx.jpg",    specs:"15.6\" 120Hz · Up to 16GB · Up to RTX 3060 or 4050 · Budget gaming" },
      ]},
      { title:"Legion Gaming", items:[
        { model:"Legion 5 / 5i Gen 6–9",  year:"2021–24", chip:"Intel/AMD + NVIDIA RTX", img:"/catalog/lenovo-legion-5-5i-gen-6-9-2021-24-intel-amd-nvidia-rtx.jpg",    specs:"15.6\"/16\" · Up to 32GB · Up to RTX 4070 · 165Hz display", badge:"Gaming" },
        { model:"Legion 7 / 7i Gen 7–9",  year:"2022–24", chip:"Intel/AMD + NVIDIA RTX", img:"/catalog/lenovo-legion-7-7i-gen-7-9-2022-24-intel-amd-nvidia-rtx.jpg",    specs:"16\" · Up to 32GB · Up to RTX 3080 Ti or 4070 · 240Hz · Vapor chamber", badge:"Gaming" },
        { model:"Legion Pro 5/7",         year:"2023–24", chip:"Intel/AMD + NVIDIA RTX", img:"/catalog/lenovo-legion-pro-5-7-2023-24-intel-core-hx-nvidia-rtx.jpg", specs:"16\" · Up to 32GB · RTX 4050–4090 · 240Hz IPS · PCIe 4.0", badge:"Gaming" },
        { model:"Legion Go",              year:"2023–24", chip:"AMD Ryzen Z1 Extreme", img:"/catalog/lenovo-legion-go-2023-24-amd-ryzen-z1-extreme.jpg",       specs:"8.8\" QHD+ · Handheld gaming PC · Detachable controllers · 144Hz", badge:"Gaming" },
        { model:"LOQ 15 / LOQ 16",        year:"2023–24", chip:"Intel/AMD + NVIDIA RTX", img:"/catalog/lenovo-loq-15-loq-16-2023-24-intel-core-i5-i7-nvidia.jpg",  specs:"15.6\"/16\" 144Hz · Up to 32GB · Up to RTX 4070 · Budget gaming" },
      ]},
      { title:"ThinkCentre & Desktops", items:[
        { model:"ThinkCentre M70s / M80s", year:"2022–24", chip:"Intel 12th/13th Gen", img:"/catalog/lenovo-thinkcentre-m70s-m80s-2022-24-intel-12th-13th-gen.jpg",       specs:"SFF Tower · Up to 128GB · Business grade · vPro option · PCIe 4.0" },
        { model:"ThinkCentre M90q / M75q", year:"2022–24", chip:"Intel/AMD Ryzen", img:"/catalog/lenovo-thinkcentre-m90q-m75q-2022-24-intel-amd-ryzen.jpg",           specs:"Tiny form factor · Up to 64GB · vPro and Thunderbolt options (M90q) · Space-saving", badge:"Popular" },
        { model:"ThinkCentre Neo 50a",     year:"2023",    chip:"Intel 13th Gen", img:"/catalog/lenovo-thinkcentre-neo-50a-2023-intel-13th-gen.jpg",            specs:"23.8\" All-in-One · Up to 16GB · FHD IPS · Webcam" },
        { model:"IdeaCentre AIO 27",       year:"2023–24", chip:"Intel Core i5/i7", img:"/catalog/lenovo-ideacentre-aio-27-2023-24-intel-core-i5-i7.jpg",          specs:"27\" FHD/QHD · Up to 32GB · Integrated graphics · Wireless KB & mouse" },
      ]},
    ],
  },
};

const CATALOG_DESC: Record<string,string> = {
  "apple.MacBook Air":               "Ultra-thin, fanless, all-day battery. The everyday Mac powered by M-series chips — ideal for students, travellers, and everyday professionals.",
  "apple.MacBook Pro":               "Maximum performance in a portable form. Choose 14\" or 16\" with M3, M4, or M5 Pro/Max for video editing, development, and scientific workloads.",
  "apple.iMac":                      "An all-in-one desktop with a 4.5K Retina display, M-series silicon, and a clean minimal footprint. Available in 7 colours for home or office.",
  "apple.iPhone":                    "The full iPhone lineup from XS to iPhone 18 Pro Max. Genuine stock with all storage variants — Face ID on every model since iPhone X.",
  "apple.iPad":                      "Tablets for education, creativity, and productivity — from the affordable iPad 9th Gen to the ultra-thin M4 iPad Pro with OLED display.",
  "apple.Mac mini":                  "The most affordable Mac. Compact, powerful, and versatile — bring your own display and peripherals for home use, creative work, or server deployments.",
  "apple.Mac Studio":                "A desktop powerhouse for creative professionals. M-series Max and Ultra chips designed for video production, 3D, and AI workloads.",
  "apple.AirPods":                   "Apple's full wireless audio range — from AirPods 4 entry earbuds to AirPods Pro 2 with ANC and AirPods Max over-ear headphones.",
  "apple.Keyboards, Mouse & Trackpad": "Apple's wireless peripherals. Rechargeable via USB-C, available in multiple colours, and optimised for Mac and iPad workflows.",
  "apple.iPad Magic Keyboards":      "Transform your iPad Pro or iPad Air into a laptop. Floating cantilever design, built-in trackpad, and USB-C passthrough charging.",
  "hp.EliteBook":                    "HP's flagship business laptop — MIL-SPEC 810H certified, HP Wolf Security built-in, and Intel vPro for enterprise IT management.",
  "hp.ProBook":                      "Mid-range business laptops balancing performance, security, and value. Ideal for SMBs and distributed office teams.",
  "hp.Spectre & Envy":               "HP's premium lifestyle and creative laptops. OLED touch displays, 2-in-1 hinges, and ultra-thin aluminium chassis for demanding users.",
  "hp.Pavilion & Victus":            "Affordable everyday laptops and entry-level gaming machines. Good value for home, school, and general office tasks.",
  "hp.ZBook Workstations":           "Mobile workstations for engineers, architects, and media professionals. ISV-certified with professional NVIDIA RTX graphics.",
  "hp.HP Desktops & All-in-One":     "Business desktops, All-in-One PCs, and tower workstations for enterprise procurement and institutional deployments.",
  "hp.HP Printers":                  "LaserJet, OfficeJet, and DesignJet printers for office productivity, finance, and large-format CAD and GIS printing environments.",
  "dell.XPS Series":                 "Dell's premium consumer ultrabook line. InfinityEdge OLED displays, aluminium chassis, and Thunderbolt 4 in a slim portable form.",
  "dell.Latitude Business":          "Dell's business workhorse — MIL-SPEC 810H, vPro management, long lifecycle support, and optional 4G/5G for remote teams.",
  "dell.Inspiron & Vostro":          "Reliable everyday laptops for home users and small businesses. Solid build quality and good performance at accessible price points.",
  "dell.Alienware & Gaming":         "Premium gaming laptops with NVIDIA RTX graphics, Cherry MX keyboards, and Cryo-Tech advanced thermal management systems.",
  "dell.Precision Workstations":     "ISV-certified mobile workstations built for CAD, BIM, simulation, and GPU-intensive professional workflows.",
  "dell.Dell Desktops & Monitors":   "OptiPlex business desktops, All-in-One PCs, and UltraSharp professional monitors for office and enterprise deployments.",
  "lenovo.ThinkPad X1 Series":       "Lenovo's flagship ultrabook. Legendary ThinkPad keyboard, carbon-fibre chassis, and 12+ MIL-SPEC certifications for the field.",
  "lenovo.ThinkPad T Series":        "The business standard ThinkPad. Consistent keyboard feel, strong security, and broad configurability across every generation.",
  "lenovo.ThinkPad P Workstations":  "Mobile workstations with NVIDIA RTX professional graphics and ISV certifications for engineering, architecture, and media workflows.",
  "lenovo.ThinkPad L & E Series":    "Entry-to-mid business ThinkPads. Affordable and reliable for large corporate rollouts, schools, and NGO technology programmes.",
  "lenovo.IdeaPad & Yoga":           "Consumer and creative laptops with OLED displays, 360° hinges, and multimedia-focused performance at mid-range prices.",
  "lenovo.Legion Gaming":            "Lenovo's dedicated gaming line — high-refresh IPS and MiniLED displays, NVIDIA RTX, and advanced vapour chamber cooling.",
  "lenovo.ThinkCentre & Desktops":   "Compact and tower business desktops for office deployments. Tiny form factor PCs that save desk space without sacrificing performance.",
};

/* ─── CATALOG OVERLAY COMPONENT ──────────────────────────────────────────── */

/* Photos for products from the Google Sheet, matched by model name (lower case). */
const SHEET_PHOTOS: Record<string,string> = {
  'macbook air 13" m4': "/catalog/apple-macbook-air-13-2025-apple-m4.jpg",
  'macbook air 15" m4': "/catalog/apple-macbook-air-15-2025-apple-m4.jpg",
  'macbook air 13" m1 (refurbished)': "/catalog/macbook-air-m1.jpg",
  'macbook pro 14" m4': "/catalog/macbook-pro-14-m4.jpg",
  'macbook pro 16" m4 pro': "/catalog/apple-macbook-pro-16-2024-m4-pro-m4-max.jpg",
  'imac 24" m4': "/catalog/apple-imac-24-2024-apple-m4.jpg",
  "mac mini m4": "/catalog/apple-mac-mini-2024-apple-m4.jpg",
  "iphone 17 pro": "/catalog/apple-iphone-17-pro-2025-a19-pro.jpg",
  "iphone 17 pro max": "/catalog/apple-iphone-17-pro-max-2025-a19-pro.jpg",
  "iphone 18 pro": "/catalog/apple-iphone-18-pro-new-a20-pro.jpg",
  "iphone 18 pro max": "/catalog/apple-iphone-18-pro-max-new-a20-pro.jpg",
  'ipad air 11" and 13"': "/catalog/apple-ipad-air-11-13-2024-apple-m2.jpg",
  "airpods pro 2": "/catalog/apple-airpods-pro-2nd-gen-2022-h2-chip.jpg",
  "dell pro 14 plus pb14250": "/catalog/dell-dell-pro-14-plus-pb14250.jpg",
  "dell pro 15 essential pv15250": "/catalog/dell-dell-pro-15-essential-pv15250.jpg",
  "dell pro tower qct1250": "/catalog/dell-dell-pro-tower-qct1250.jpg",
  "thinkpad e16 gen 4": "/catalog/lenovo-thinkpad-e16-gen-4.jpg",
  "thinkpad e14 gen 8": "/catalog/lenovo-thinkpad-e14-gen-8.jpg",
  "thinkcentre neo 50a 27 gen 5": "/catalog/lenovo-thinkcentre-neo-50a-27-gen-5.jpg",
  "thinkcentre neo 50t gen 6": "/catalog/lenovo-thinkcentre-neo-50t-gen-6.jpg",
  "thinkcentre neo 50t gen 5": "/catalog/lenovo-thinkcentre-neo-50t-gen-5.jpg",
  "thinkcentre neo 30t gen 5": "/catalog/lenovo-thinkcentre-neo-30t-gen-5.jpg",
  "lenovo 100 wireless combo keyboard and mouse": "/catalog/lenovo-lenovo-100-wireless-combo-keyboard-and-mouse.jpg",
  "lenovo e310 true wireless stereo earbuds": "/catalog/lenovo-lenovo-e310-true-wireless-stereo-earbuds.jpg",
  "lenovo 120 wired mouse": "/catalog/lenovo-lenovo-120-wired-mouse.jpg",
  "lenovo 150 wireless mouse": "/catalog/lenovo-lenovo-150-wireless-mouse.jpg",
  "lenovo wireless stereo headset": "/catalog/lenovo-lenovo-wireless-stereo-headset.jpg",
};
const sheetPhoto = (model: string) => SHEET_PHOTOS[model.trim().toLowerCase().replace(/\s+/g, " ")];

function CatalogOverlay({ catalog, onClose, priced }:{ catalog:{brand:string;key:string}; onClose:()=>void; priced:ProductRow[] }) {
  const base = CATALOG[catalog.key];
  const priceItems: ModelEntry[] = priced.filter(r => r.brand === catalog.key && r.price).map(r => ({
    // No processor: label it "Accessory" only when the name says it is one; phones and tablets get no chip line.
    model: r.model, year: "New", chip: r.processor || (/mouse|keyboard|earbud|headset|headphone|charger|adapter|cable|bag|case|stand|dock|hub|drive/i.test(r.model) ? "—" : ""), price: r.price,
    specs: [r.specs, r.part && `Part ${r.part}`, r.stock].filter(Boolean).join(" · "),
    img: sheetPhoto(r.model),
  }));
  const data: BrandCatalog = priceItems.length ? { ...base, sections: [{ title: PRICE_SECTION, items: priceItems }, ...base.sections] } : base;
  const [tab, setTab] = useState(0);

  useEffect(()=>{
    const esc = (e:KeyboardEvent) => { if(e.key==="Escape") onClose(); };
    document.addEventListener("keydown",esc);
    document.body.style.overflow="hidden";
    return ()=>{ document.removeEventListener("keydown",esc); document.body.style.overflow=""; };
  },[onClose]);

  const [query, setQuery] = useState("");
  const section = data.sections[tab];
  const q = query.trim().toLowerCase();

  const renderCard = (item: ModelEntry, i: number) => (
    <div key={i} className="cat-card">
      <div className="cat-card-top">
        {item.img && (
          <div className="cat-card-img">
            <img src={item.img} alt={`${item.model} (${item.year})`} loading="lazy" decoding="async"/>
          </div>
        )}
        <div className="cat-card-text">
          <div className="cat-model">
            {item.model}
            {item.badge && <span className="cat-badge">{item.badge}</span>}
          </div>
          {item.chip && <div className="cat-chip">{item.chip !== "—" ? item.chip : "Accessory"}</div>}
        </div>
        <span className="cat-year">{item.year}</span>
      </div>
      <div className="cat-spec-tags">
        {item.specs.split(" · ").map((s,j)=>(
          <span key={j} className="cat-spec-tag">{s}</span>
        ))}
      </div>
      <div className="cat-card-foot">
        {item.price ? <span className="cat-price cat-price-set">{item.price} <small>incl. VAT</small></span> : <span className="cat-price">Enquire for pricing</span>}
        <a
          className="cat-mini-wa"
          href={waLink(`Hi Eagle Info Solutions,\n\nI'm interested in the ${item.model} (${item.year}).\nProcessor: ${item.chip}\n\nCould you share availability and pricing?\n\nThank you.`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
          Quick Enquire
        </a>
      </div>
    </div>
  );

  const scrollToContact = () => {
    onClose();
    setTimeout(()=>{
      const el = document.getElementById("contact");
      if(el) el.scrollIntoView({behavior:"smooth",block:"start"});
    }, 300);
  };

  const brandLogos: Record<string, ReactNode> = {
    apple: <svg aria-hidden="true" className="logo-mono" viewBox="0 0 24 24" height="26" fill="#1d1d1f"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11"/></svg>,
    hp:    <svg aria-hidden="true" viewBox="0 0 24 24" height="26" fill="#0096D6"><path d="M12.0069 24h-.3572l2.459-6.7453h3.3796c.5907 0 1.2364-.4533 1.4424-1.0166l2.6652-7.3085c.4396-1.1952-.2473-2.1706-1.525-2.1706h-4.6983l-3.929 10.798-2.2255 6.127C3.929 22.434 0 17.6806 0 12.007 0 6.498 3.7092 1.8546 8.7647.4396L6.4705 6.759 2.6514 17.2547h2.5415L8.4488 8.339h1.9095l-3.2558 8.9158H9.644l3.0223-8.3251c.4396-1.1952-.2473-2.1706-1.525-2.1706h-2.143l2.459-6.7453C11.636 0 11.8145 0 11.9931 0 18.6285 0 24 5.3715 24 12.007c.0137 6.6216-5.3578 11.993-11.9931 11.993zM19.2742 8.325h-1.9096l-2.6789 7.336h1.9096l2.6789-7.336z"/></svg>,
    dell:  <svg aria-hidden="true" viewBox="0 0 24 24" height="26" fill="#007DB8"><path d="M17.963 14.6V9.324h1.222v4.204h2.14v1.07h-3.362zm-9.784-3.288l2.98-2.292c.281.228.56.458.841.687l-2.827 2.14.611.535 2.827-2.216c.281.228.56.458.841.688a295.83 295.83 0 0 1-2.827 2.216l.61.536 2.83-2.295-.001-1.986h1.223v4.204h2.216v1.07h-3.362v-1.987c-.995.763-1.987 1.529-2.981 2.292l-2.981-2.292c-.144.729-.653 1.36-1.312 1.694-.285.147-.597.24-.915.276-.183.022-.367.017-.551.017H3.516V9.325H5.69a2.544 2.544 0 0 1 1.563.557c.454.36.778.872.927 1.43m-3.516-.917v3.21l.953-.001a1.377 1.377 0 0 0 1.036-.523 1.74 1.74 0 0 0 .182-1.889 1.494 1.494 0 0 0-.976-.766c-.166-.04-.338-.03-.507-.032h-.688zM11.82 0h.337a11.94 11.94 0 0 1 5.405 1.373 12.101 12.101 0 0 1 4.126 3.557A11.93 11.93 0 0 1 24 11.82v.36a11.963 11.963 0 0 1-3.236 8.033A11.967 11.967 0 0 1 12.182 24h-.361a11.993 11.993 0 0 1-4.145-.806 12.04 12.04 0 0 1-4.274-2.836A12.057 12.057 0 0 1 .576 15.67 12.006 12.006 0 0 1 0 12.181v-.361a11.924 11.924 0 0 1 1.992-6.396 12.211 12.211 0 0 1 4.71-4.172A11.875 11.875 0 0 1 11.82 0m-.153 1.23a10.724 10.724 0 0 0-6.43 2.375 10.78 10.78 0 0 0-3.319 4.573 10.858 10.858 0 0 0 .193 8.12 10.788 10.788 0 0 0 3.546 4.421 10.698 10.698 0 0 0 4.786 1.946c1.456.209 2.955.124 4.376-.26a10.756 10.756 0 0 0 5.075-3.062 10.742 10.742 0 0 0 2.686-5.28 10.915 10.915 0 0 0-.122-4.682 10.77 10.77 0 0 0-7.098-7.626 10.78 10.78 0 0 0-3.693-.525z"/></svg>,
    lenovo:<svg aria-hidden="true" viewBox="0 0 24 24" height="22" fill="#E60012"><path d="M21.044 12.288c0 .5-.343.867-.815.867-.464 0-.827-.38-.827-.867 0-.51.343-.868.815-.868.464 0 .827.381.827.868zm-14.305-.92a.787.787 0 0 0-.651.307.991.991 0 0 0-.172.738l1.479-.614a.708.708 0 0 0-.656-.43zm6.963.052c-.472 0-.816.358-.816.868 0 .486.364.867.828.867.472 0 .815-.368.815-.867 0-.487-.363-.868-.827-.868zM24 7.997v8.006H0V7.997h24zM5.01 13.05H3.088V9.825H2.23v4.003h2.78v-.777zm1.137-.094l2.163-.897a1.667 1.667 0 0 0-.37-.86c-.284-.33-.704-.505-1.216-.505-.931 0-1.633.686-1.633 1.593 0 .93.704 1.593 1.726 1.593.572 0 1.158-.272 1.432-.589l-.535-.411c-.357.264-.56.326-.885.326-.292 0-.52-.09-.682-.25zm5.57-1.039c0-.709-.507-1.223-1.252-1.223a1.28 1.28 0 0 0-1.005.494v-.442h-.846v3.081h.846v-1.753c0-.316.245-.651.698-.651.35 0 .712.243.712.651v1.753h.847v-1.91zm3.647.37c0-.904-.725-1.593-1.65-1.593-.933 0-1.663.7-1.663 1.593 0 .903.726 1.592 1.651 1.592.932 0 1.662-.7 1.662-1.592zm2.066 1.54l1.268-3.081h-.967l-.765 2.099-.765-2.1h-.966l1.268 3.081h.927zm4.449-1.54c0-.904-.725-1.593-1.65-1.593-.932 0-1.662.7-1.662 1.593 0 .903.725 1.592 1.65 1.592.932 0 1.662-.7 1.662-1.592z"/></svg>,
  };

  return (
    <div className="cat-overlay" onClick={(e)=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div className="cat-sheet">
        {/* Header */}
        <div className="cat-header">
          <div className="cat-brand-dot" style={{background:`${data.accent}12`,border:`1px solid ${data.accent}22`}}>
            {brandLogos[catalog.key]}
          </div>
          <div className="cat-title">
            <h3>{catalog.brand} Product Catalogue</h3>
            <p>{data.sections.reduce((a,s)=>a+s.items.length,0)} models available across {data.sections.length} categories</p>
          </div>
          <button className="cat-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        {/* Search */}
        <div className="cat-search-wrap">
          <svg aria-hidden="true" className="cat-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            className="cat-search"
            type="search"
            placeholder="Search models, chips, specs…"
            value={query}
            onChange={e=>setQuery(e.target.value)}
          />
          {query && <button className="cat-search-clear" onClick={()=>setQuery("")} aria-label="Clear">×</button>}
        </div>

        {/* Category tabs — hidden while searching */}
        {!q && (
          <div className="cat-tabs">
            {data.sections.map((s,i)=>(
              <button key={s.title} className={`cat-tab${tab===i?" active":""}`} onClick={()=>setTab(i)}>
                {s.title}<span className="cat-tab-count">{s.items.length}</span>
              </button>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="cat-body">
          {q ? (()=>{
            const hits = data.sections.flatMap(s=>
              s.items
                .filter(item=>
                  item.model.toLowerCase().includes(q)||
                  item.chip.toLowerCase().includes(q)||
                  item.specs.toLowerCase().includes(q)||
                  item.year.includes(q)||
                  (item.badge?.toLowerCase().includes(q)??false)
                )
                .map(item=>({...item,_sec:s.title}))
            );
            if(!hits.length) return(
              <div className="cat-search-empty">
                <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <p>No results for "<strong>{query}</strong>"</p>
                <button onClick={()=>setQuery("")}>Clear search</button>
              </div>
            );
            return(
              <>
                <p className="cat-search-count">{hits.length} result{hits.length!==1?"s":""} for "<strong>{query}</strong>"</p>
                {data.sections.map(s=>{
                  const grp=hits.filter(h=>h._sec===s.title);
                  if(!grp.length) return null;
                  return(
                    <div key={s.title} style={{display:"flex",flexDirection:"column",gap:"10px"}}>
                      <div className="cat-search-group-label">{s.title}</div>
                      <div className="cat-cards-grid">{grp.map((item,i)=>renderCard(item,i))}</div>
                    </div>
                  );
                })}
              </>
            );
          })() : (
            <>
              {(section.title === PRICE_SECTION ? PRICE_NOTE : CATALOG_DESC[`${catalog.key}.${section.title}`]) && (
                <p className="cat-section-desc">{section.title === PRICE_SECTION ? PRICE_NOTE : CATALOG_DESC[`${catalog.key}.${section.title}`]}</p>
              )}
              <div className="cat-cards-grid">{section.items.map((item,i)=>renderCard(item,i))}</div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        <div className="cat-cta-row">
          <a
            className="cat-whatsapp"
            href={waLink(q
              ? `Hello Eagle Info Solutions,\n\nI searched for "${query}" in your ${catalog.brand} catalogue and would like to enquire about availability and pricing.\n\nWebsite: https://eagleinfosolutions.com\n\nThank you.`
              : `Hello Eagle Info Solutions,\n\nI'm viewing your ${catalog.brand} - ${section.title} catalogue on your website and I'd like to enquire about availability and pricing.\n\nWebsite: https://eagleinfosolutions.com\n\nThank you.`
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
            WhatsApp us
          </a>
          <button className="cat-enquire" onClick={scrollToContact}>
            Enquire<span className="cat-enq-long"> about {catalog.brand} products</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── PAGE ────────────────────────────────────────────────────────────────── */

export default function Home({ route = currentRoute() }: { route?: Route | null }) {
  const show = (...ids: Route[]) => !route || ids.includes(route);
  const [scrolled,   setScrolled]   = useState(false);
  const [showTop,    setShowTop]    = useState(false);
  const [activeSvc,  setActiveSvc]  = useState(0);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [form,       setForm]       = useState(()=>({ name:"", org:"", email:"", phone:"", service:"", message:"", ...(typeof window!=="undefined"&&new URLSearchParams(window.location.search).get("about")==="careers"?CAREERS:{}) }));
  const [fState,     setFState]     = useState<"idle"|"sending"|"done">("idle");
  const [fError,     setFError]     = useState<string|null>(null);
  const [activeReviewer, setActiveReviewer] = useState<string|null>(null);
  const [catalog, setCatalog] = useState<{brand:string;key:string}|null>(null);
  const products = useProducts();
  const [cookieAccepted, setCookieAccepted] = useState(()=>typeof window!=="undefined"&&localStorage.getItem("eis_cookie")==="1");
  useEffect(() => {
    // Old links to the on-site repair form now go to the repair portal.
    if (window.location.hash === "#repair-request") {
      window.location.replace(REPAIR_PORTAL_URL);
    }
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const parallax = () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      const bg = document.querySelector('.hero-grid-bg') as HTMLElement;
      const glow1 = document.querySelector('.hero-glow') as HTMLElement;
      const glow2 = document.querySelector('.hero-glow-2') as HTMLElement;
      if (bg) bg.style.transform = `translateY(${y * 0.35}px)`;
      if (glow1) glow1.style.transform = `translate(${y * -0.025}px, ${y * 0.18}px)`;
      if (glow2) glow2.style.transform = `translate(${y * 0.02}px, ${y * -0.12}px)`;
    };
    window.addEventListener("scroll", parallax, { passive: true });
    return () => window.removeEventListener("scroll", parallax);
  }, []);

  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 60);
      setShowTop(window.scrollY > 300);
      const el = document.querySelector('.scroll-progress') as HTMLElement;
      if (el) {
        const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
        el.style.transform = `scaleX(${Math.min(pct, 100) / 100})`;
      }
    };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash || "";
      if (!hash) return;

      const raw = decodeURIComponent(hash.replace(/^#/, ""));
      if (!raw) return;
      if (raw.toLowerCase() === "repair-request") return;

      const targetId = raw.toLowerCase() === "address" ? "Address" : raw;

      // The DOM node might not exist yet on initial load; retry briefly.
      const maxAttempts = 30;
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (!el) {
          attempts += 1;
          if (attempts < maxAttempts) setTimeout(tryScroll, 50);
          return;
        }
        el.scrollIntoView({ behavior: "smooth", block: targetId === "Address" ? "center" : "start" });
      };
      setTimeout(tryScroll, 0);
    };

    const handlePath = () => {
      const path = (window.location.pathname || "").replace(/\/+$/, "").toLowerCase();
      if (!path || path === "/") return;

      // Short links that open the homepage at a section.
      const map: Record<string, string> = {
        "/address": "Address",
        "/repair": "repairs",
      };

      const targetId = map[path];
      if (!targetId) return;

      const maxAttempts = 30;
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (!el) {
          attempts += 1;
          if (attempts < maxAttempts) setTimeout(tryScroll, 50);
          return;
        }
        el.scrollIntoView({ behavior: "smooth", block: targetId === "Address" ? "center" : "start" });
      };
      setTimeout(tryScroll, 0);
    };

    handleHash();
    handlePath();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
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

  useEffect(() => {
    if (route) return; // a section page keeps its own title
    const SECTION_META: Record<string, { title: string; description: string }> = ROUTE_META;

    const setMeta = (id: string) => {
      const meta = SECTION_META[id];
      if (!meta) return;
      document.title = meta.title;
      const tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (tag) tag.content = meta.description;
    };

    const sections = Object.keys(SECTION_META)
      .map(id => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    // The page's HTML already carries the right title for the route it was
    // loaded on (scripts/prerender-meta.mjs), so only follow the visitor once
    // they scroll themselves, not on load or on the route's own jump to its section.
    let userScrolled = false;
    const onUser = () => { userScrolled = true; };
    const userEvents = ["wheel", "touchmove", "keydown"] as const;
    userEvents.forEach(ev => window.addEventListener(ev, onUser, { passive: true, once: true }));

    const obs = new IntersectionObserver(
      (entries) => {
        if (!userScrolled) return;
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) setMeta(visible[0].target.id);
      },
      { threshold: [0.1, 0.3] }
    );
    sections.forEach(el => obs.observe(el));
    return () => {
      obs.disconnect();
      userEvents.forEach(ev => window.removeEventListener(ev, onUser));
    };
  }, [route]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Count-up for about stats
    const countEls = document.querySelectorAll('.an-val[data-target]');
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        const raw = el.dataset.target || '';
        const num = parseInt(raw);
        if (isNaN(num)) return;
        const suffix = raw.replace(String(num), '');
        let start = 0;
        const duration = 1200;
        const step = (timestamp: number) => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * num) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    countEls.forEach(el => countObs.observe(el));
    return () => countObs.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.querySelector('.hero') as HTMLElement;
    const glow = document.querySelector('.hero-cursor-glow') as HTMLElement;
    if (!hero || !glow) return;
    const move = (e: globalThis.MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      glow.style.left = `${e.clientX - rect.left}px`;
      glow.style.top = `${e.clientY - rect.top}px`;
    };
    hero.addEventListener('mousemove', move);
    return () => hero.removeEventListener('mousemove', move);
  }, []);

  function send(e: FormEvent) {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      setFError(FORM_ERRORS["Message too short"]);
      document.getElementById("f-message")?.focus();
      return;
    }
    setFError(null);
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
          setFError(FORM_ERRORS[data.error] ?? "Something went wrong sending your message. Please try WhatsApp or email us directly at info@eagleinfosolutions.com.");
          setFState("idle");
        } else {
          setFState("done");
          trackEvent("Contact form sent");
        }
      })
      .catch((err) => {
        console.error("Request error:", err);
        setFError("Could not reach the server. Please check your connection or contact us via WhatsApp.");
        setFState("idle");
      });
  }

  return (
    <>
      <style>{`

        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        button,input,select,textarea,svg text{font-family:inherit}
        html{width:100%;scroll-behavior:smooth;overflow-x:hidden;overflow-x:clip}
        body{width:100%;min-height:100vh;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#fff;color:#111;-webkit-font-smoothing:antialiased;overflow-x:hidden;overflow-x:clip}
        /* Focus: gold outer ring + ink inner ring, visible on light and dark, instant */
        a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--gold);outline-offset:2px;box-shadow:0 0 0 2px var(--ink);transition:none}
        :focus:not(:focus-visible){outline:none}
        button:not(:disabled):active,[role=button]:active,a[class*=btn]:active{transform:translateY(0) scale(0.98)}
        button:disabled,input:disabled,select:disabled,textarea:disabled,[aria-disabled=true]{opacity:0.55;cursor:not-allowed}
        .skip-link{position:absolute;top:-100%;left:8px;background:var(--gold);color:var(--night);padding:8px 16px;border-radius:0 0 8px 8px;font-size:13px;font-weight:700;text-decoration:none;z-index:9999}
        .skip-link:focus{top:0}
        @media(prefers-reduced-motion:reduce){*{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important}}
        .scroll-progress{position:fixed;top:0;left:0;width:100%;transform:scaleX(0);transform-origin:left;height:2px;background:linear-gradient(90deg,var(--gold),rgba(201,162,39,0.4));z-index:9999;transition:transform 0.1s linear;pointer-events:none}
        .hero-cursor-glow{position:absolute;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.07) 0%,transparent 70%);pointer-events:none;transform:translate(-50%,-50%);transition:opacity 0.3s;opacity:0;z-index:1}
        .hero:hover .hero-cursor-glow{opacity:1}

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
          --dark:#0a0a0f;
          --night:#0f0f0f;      /* dark grounds, and text on gold: stays dark in dark mode */
          --on-ink:#ffffff;     /* text on an --ink fill */
          --gold-text:#8a6d12;  /* gold as text on a light ground */
          --link:#1a73e8;
          --brand-hp:#0096D6;
          --brand-dell:#007DB8;
          --brand-lenovo:#E60012;
          --error:#b91c1c;
          --error-line:#fca5a5;
          --error-bg:#fff5f5;
          --success:#22c55e;
          --muted:#999999;
          --line-soft:#cccccc;
          --whatsapp:#25D366;
          --max:100%;
          --pad:20px;
        }

        /* ── NAV ───────────────────────────────────────────────────── */
        .nav{position:fixed;top:0;left:0;right:0;z-index:500;height:66px;display:flex;align-items:center;transition:color 0.35s,background-color 0.35s,border-color 0.35s,box-shadow 0.35s,transform 0.35s,opacity 0.35s;border-bottom:1px solid transparent}
        .nav.up{background:rgba(255,255,255,0.97);border-bottom-color:var(--rule);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);box-shadow:0 1px 24px rgba(0,0,0,0.06)}
        .nav.up .brand-name{color:var(--ink)}
        .nav.up .brand-sub{color:var(--ink-3)}
        .nav.up .hamburger span{background:var(--ink)}
        .nav-inner{width:100%;padding:0 var(--pad);display:flex;align-items:center;justify-content:space-between;gap:40px}
        .brand{display:flex;align-items:center;gap:12px;cursor:pointer;text-decoration:none;flex-shrink:0}
        .brand-mark{width:40px;height:40px;background:var(--night);border-radius:9px;display:flex;align-items:center;justify-content:center;overflow:hidden}
        .nav:not(.up) .brand-mark{background:transparent}
        .brand-mark img{width:32px;height:32px;object-fit:contain;filter:invert(1)}
        .brand-name{font-size:15px;font-weight:700;letter-spacing:-0.02em;line-height:1.15}
        .nav:not(.up) .brand-name{color:#fff}
        .brand-sub{font-size:10px;font-weight:500;letter-spacing:0.04em;margin-top:1px}
        .nav:not(.up) .brand-sub{color:rgba(255,255,255,0.72)}
        .nav-links{display:flex;gap:2px;align-items:center;flex:1;justify-content:center}
        .nav:not(.up) .nav-links a{color:rgba(255,255,255,0.8)}
        .nav:not(.up) .nav-links a:hover{color:#fff;background:rgba(255,255,255,0.1)}
        .nav-links a{background:none;border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;font-weight:500;color:var(--ink-2);padding:7px 14px;border-radius:8px;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;text-decoration:none;white-space:nowrap}
        .nav-links a:hover{color:var(--ink);background:var(--surface)}
        .nav-right{display:flex;gap:10px;align-items:center;flex-shrink:0}
        .nav:not(.up) .nav-ghost{background:none;border:1px solid rgba(255,255,255,0.2);color:#fff}
        .nav:not(.up) .nav-ghost:hover{border-color:var(--gold);color:var(--gold)}
        .nav:not(.up) .nav-cta{background:var(--gold);color:var(--night)}
        .nav-ghost{background:none;border:1.5px solid var(--rule);cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;font-weight:600;color:var(--ink-2);padding:8px 18px;border-radius:8px;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .nav-ghost:hover{border-color:var(--gold);color:var(--ink)}
        .nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold-dark));border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;font-weight:700;color:var(--night);padding:9px 20px;border-radius:10px;transition:color 0.25s,background-color 0.25s,border-color 0.25s,box-shadow 0.25s,transform 0.25s,opacity 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .nav-cta::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .nav-cta:hover::before{transform:translateX(100%)}
        .nav-cta:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(201,162,39,0.35)}
        .hamburger{display:none;background:none;border:none;cursor:pointer;padding:6px;flex-direction:column;gap:5px}
        .hamburger span{display:block;width:20px;height:1.5px;background:var(--ink);border-radius:2px}
        .nav:not(.up) .hamburger span{background:#fff}
        .mob-overlay{display:none;position:fixed;inset:0;z-index:499;background:rgba(255,255,255,0.98);flex-direction:column;padding:88px 36px 40px}
        .mob-overlay.show{display:flex}
        .mob-link{background:none;border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:20px;font-weight:300;color:var(--ink);text-align:left;padding:16px 0;border-bottom:1px solid var(--rule);transition:color 0.15s}
        .mob-link:hover{color:var(--gold)}
        /* Desktop nav: tighten step by step so it always fits, then hand links to the menu */
        .nav-links{min-width:0}
        @media(max-width:1440px){.nav-inner{gap:20px}.nav-links a{padding:7px 10px}}
        @media(max-width:1340px){.brand-sub,.nav-ghost{display:none}}
        @media(max-width:1180px){.nav-links{display:none}.nav-right{margin-left:auto}.hamburger{display:flex}}

        /* ── HERO ──────────────────────────────────────────────────── */
        .hero{background:var(--night);min-height:100vh;display:flex;align-items:center;position:relative;overflow:hidden;padding-bottom:80px;padding-top:86px}
        .hero-grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px);background-size:72px 72px;mask-image:radial-gradient(ellipse 80% 70% at 50% 30%,black 30%,transparent 100%)}
        .hero-glow{position:absolute;top:10%;right:8%;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.14),transparent 68%);pointer-events:none;animation:heroGlow 8s ease-in-out infinite alternate}
        .hero-glow-2{position:absolute;bottom:-15%;left:-5%;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.05),transparent 65%);pointer-events:none;animation:heroGlow2 10s ease-in-out infinite alternate}
        @keyframes heroGlow{0%{transform:translate(0,0) scale(1)}100%{transform:translate(-30px,20px) scale(1.15)}}
        @keyframes heroGlow2{0%{transform:translate(0,0) scale(1)}100%{transform:translate(20px,-15px) scale(1.1)}}
        .hero-inner{flex:1;width:100%;max-width:1320px;margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:1.15fr 0.85fr;gap:60px;align-items:center;position:relative;z-index:2}
        .hero-overline{display:inline-flex;align-items:center;gap:10px;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:rgba(201,162,39,0.85);margin-bottom:28px}
        .hero-overline-rule{width:24px;height:1px;background:var(--gold);flex-shrink:0}
        .hero-h1{font-size:clamp(40px,4.4vw,62px);font-weight:400;line-height:1.07;letter-spacing:-0.02em;color:#fff;margin-bottom:26px;font-family:'DM Serif Display',Georgia,serif}
        .hero-h1 b{font-weight:400}
        .hero-h1 span{color:var(--gold)}
        .hero-body{font-size:17px;font-weight:300;color:rgba(255,255,255,0.82);line-height:1.82;margin-bottom:40px;letter-spacing:-0.005em}
        .hero-actions{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:52px}
        .btn-primary{background:linear-gradient(135deg,var(--gold),var(--gold-dark));color:var(--night);border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:700;padding:14px 28px;border-radius:10px;transition:color 0.25s,background-color 0.25s,border-color 0.25s,box-shadow 0.25s,transform 0.25s,opacity 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .btn-primary::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .btn-primary:hover::before{transform:translateX(100%)}
        .btn-primary:hover{transform:translateY(-2px);box-shadow:0 10px 32px rgba(201,162,39,0.35)}
        .btn-ghost{background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.82);border:1px solid rgba(255,255,255,0.14);cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:500;padding:14px 28px;border-radius:8px;transition:color 0.2s,background-color 0.2s,border-color 0.2s,box-shadow 0.2s,transform 0.2s,opacity 0.2s}
        .btn-ghost:hover{background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.28)}
        .hero-contact-bar{display:flex;gap:24px;flex-wrap:wrap}
        .hero-contact-item{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:rgba(255,255,255,0.78)}
        .hero-contact-item a{color:rgba(255,255,255,0.85);text-decoration:none;transition:color 0.15s}
        .hero-contact-item a:hover{color:var(--gold)}
        .hero-contact-item svg{width:14px;height:14px;stroke:var(--gold);fill:none;stroke-width:2;flex-shrink:0}
        .hero-panel{display:flex;justify-content:center}
        .hero-photo-wrap{position:relative;width:100%;max-width:440px;padding:14px}
        .hero-photo{margin:0;aspect-ratio:4/5;border-radius:20px;overflow:hidden;border:1px solid rgba(201,162,39,0.22);background:rgba(255,255,255,0.03);box-shadow:0 30px 70px rgba(0,0,0,0.5)}
        .hero-photo img{width:100%;height:100%;object-fit:cover;object-position:center 40%;display:block}
        .hero-photo-slot{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:rgba(201,162,39,0.55);font-size:13px;font-weight:500;letter-spacing:0.02em;border:1.5px dashed rgba(201,162,39,0.3);border-radius:20px}
        .hero-photo-wrap .badge-acmt{top:0;left:0}
        .hero-photo-wrap .badge-reviews{top:auto;right:0;bottom:0}
        a.btn-primary,a.btn-ghost{display:inline-flex;align-items:center;gap:8px;text-decoration:none}
        .btn-hero-wa{border-radius:10px}
        .btn-hero-wa svg{color:#25D366}

        /* ── TOP OF A SECTION PAGE (as .top in repair-page.css) ─────── */
        .page-top{background:var(--night);color:#fff;padding:122px var(--pad) 64px}
        .page-crumb{display:inline-block;font-size:13px;font-weight:600;color:var(--gold);text-decoration:none;padding:6px 0;margin-bottom:10px}
        .page-crumb:hover{text-decoration:underline}
        .page-h1{color:#fff;font-size:clamp(34px,4.4vw,56px);font-weight:400;letter-spacing:-0.01em;line-height:1.12;margin:0 0 20px;font-family:'DM Serif Display',Georgia,serif;text-wrap:balance}
        .page-lead{font-size:17px;line-height:1.7;color:rgba(255,255,255,0.82);margin-bottom:32px;max-width:34em}
        .page-actions{display:flex;gap:12px;flex-wrap:wrap}
        .page-call{font-size:14px;color:rgba(255,255,255,0.78);margin-top:20px}
        .page-call a{display:inline-block;padding:8px 0;color:#fff;font-weight:600;text-decoration:none}
        @media(max-width:768px){.page-top{padding:98px var(--pad) 40px}.page-lead{font-size:16px;margin-bottom:24px}}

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
        .wrap{width:100%;max-width:1320px;margin-left:auto;margin-right:auto}
        .bg-w{background:var(--white)}
        .bg-off{background:var(--off)}
        .bg-surf{background:var(--surface)}
        .sec-label{display:flex;align-items:center;gap:10px;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold);margin-bottom:16px}
        .sec-rule{width:20px;height:1.5px;background:var(--gold);flex-shrink:0}
        .h2{font-size:clamp(30px,3.8vw,50px);font-weight:400;letter-spacing:-0.01em;color:var(--ink);line-height:1.12;margin-bottom:18px;font-family:'DM Serif Display',Georgia,serif}
        .h2 b{font-weight:400}
        .h2-w{color:#fff}
        .lead{font-size:17px;font-weight:300;color:var(--ink-3);line-height:1.8;letter-spacing:-0.005em}
        .lead-w{color:rgba(255,255,255,0.75)}

        /* ── ABOUT ─────────────────────────────────────────────────── */
        .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:100px;align-items:start}
        .sec-photo{margin:0;border-radius:16px;overflow:hidden;border:1px solid var(--rule);background:var(--surface)}
        .sec-photo img{width:100%;height:auto;display:block;object-fit:cover}
        .sec-photo figcaption{font-size:12px;font-weight:500;color:var(--ink-3);padding:11px 16px;background:var(--white);border-top:1px solid var(--rule)}
        .about-photo,.inst-photo{grid-column:1/-1;margin-top:0}
        .about-grid,.inst-grid{row-gap:56px}
        .inst-photo{border-color:rgba(255,255,255,0.12);background:#111}
        .inst-photo img{aspect-ratio:21/9;object-position:center 35%}
        .inst-photo figcaption{background:#151515;color:rgba(255,255,255,0.6);border-top-color:rgba(255,255,255,0.1)}
        .about-photo img{aspect-ratio:21/9}
        .contact-find{display:grid;grid-template-columns:1.15fr 0.85fr;gap:24px;margin-top:64px;align-items:stretch}
        .contact-photo{margin:0}
        .contact-photo img{aspect-ratio:16/10}
        .find-card{border:1px solid var(--rule);border-radius:16px;background:var(--surface);padding:36px;display:flex;flex-direction:column;justify-content:center}
        .find-title{font-size:22px;font-weight:700;color:var(--ink);letter-spacing:-0.02em;line-height:1.3;margin:4px 0 12px}
        .find-body{font-size:15px;color:var(--ink-3);line-height:1.7;margin:0 0 12px}
        .find-hours{font-size:14px;font-weight:600;color:var(--ink-2);margin:0 0 28px}
        .find-actions{display:flex;flex-wrap:wrap;align-items:center;gap:20px}
        .find-call{font-size:14px;font-weight:600;color:var(--gold-text);text-decoration:none}
        .find-call:hover{text-decoration:underline}
        @media(max-width:768px){.about-photo img,.inst-photo img{aspect-ratio:4/3}.contact-find{grid-template-columns:1fr;margin-top:40px}.find-card{padding:28px}}
        .products-intro{display:grid;grid-template-columns:1fr;gap:36px}
        .photo-row{display:grid;gap:16px}
        .photo-row-3{grid-template-columns:repeat(3,1fr)}
        .photo-row img{aspect-ratio:4/3}
        .depts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}
        .dept{display:flex;flex-direction:column;gap:12px;padding-top:14px;border-top:2px solid #C9A227}
        .dept-title{font-size:15px;font-weight:700;color:var(--ink)}
        .dept-sub{font-size:13px;color:var(--ink-3);margin:2px 0 0}
        .dept-photos{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .dept-photos img{aspect-ratio:4/3}
        .dept-link{font-size:13px;font-weight:600;color:var(--gold-text);text-decoration:none}
        .acc-block{margin-top:40px;padding:28px;border:1px solid var(--rule);border-radius:20px;background:var(--surface);border-top:2px solid #C9A227;scroll-margin-top:90px}
        .acc-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:24px}
        .acc-title{font-family:'DM Serif Display',Georgia,serif;font-size:30px;font-weight:400;line-height:1.15;color:var(--ink);margin:0 0 6px}
        .acc-head .dept-sub{font-size:14px;line-height:1.5;max-width:52ch}
        .acc-same th,.acc-same td{border-top-style:dashed!important}
        .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
        .acc-chargers{background:var(--white,#fff);border:1px solid var(--rule);border-radius:14px;padding:20px 22px 16px;margin-bottom:16px}
        .acc-table{width:100%;border-collapse:collapse;font-size:14px}
        .acc-table th,.acc-table td{text-align:left;padding:11px 12px 11px 0;border-top:1px solid var(--rule);vertical-align:top}
        .acc-table thead th{border-top:0;font-size:11.5px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--ink-3);padding-top:4px}
        .acc-table tbody th{font-weight:700;color:var(--ink);width:20%}
        .acc-table td{color:var(--ink-2,var(--ink))}
        .acc-table td:last-child{width:36%;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}
        .acc-muted{color:var(--ink-4,var(--ink-3))!important}
        .acc-note{margin:14px 0 0;padding-top:12px;border-top:1px solid var(--rule);font-size:13px;line-height:1.5;color:var(--ink-3)}
        .acc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
        .acc-card{background:var(--white,#fff);border:1px solid var(--rule);border-radius:14px;padding:20px}
        .acc-card-head{display:flex;align-items:center;gap:10px;margin-bottom:14px}
        .acc-icon{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--gold-subtle,rgba(201,162,39,0.12));color:var(--gold-text);flex:none}
        .acc-card-title{margin:0;font-size:16px;font-weight:700;letter-spacing:-0.01em;color:var(--ink)}
        .acc-fold-btn{display:none}
        .acc-group + .acc-group{margin-top:14px}
        .acc-group-label{font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--ink-3);margin-bottom:6px}
        .acc-list{list-style:none;margin:0;padding:0}
        .acc-list li{font-size:14px;line-height:1.4;color:var(--ink-2,var(--ink));padding:7px 0 7px 16px;position:relative;border-top:1px solid var(--rule)}
        .acc-list li:first-child{border-top:0}
        .acc-list li::before{content:"";position:absolute;left:0;top:14px;width:6px;height:6px;border-radius:50%;background:#C9A227}
        .dept-link:hover{text-decoration:underline}
        .bench{margin:8px 0 48px}
        .bench-head{display:flex;align-items:baseline;justify-content:space-between;gap:24px;margin-bottom:16px;flex-wrap:wrap}
        .bench-title{font-size:14px;font-weight:700;color:var(--ink)}
        .bench-sub{font-size:13px;color:var(--ink-3);margin:0}
        .about-body{font-size:16px;font-weight:300;color:var(--ink-3);line-height:1.85;margin-bottom:16px;letter-spacing:-0.005em}
        .about-nums{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:var(--rule);border:1px solid var(--rule);border-radius:14px;overflow:hidden;margin-top:40px}
        .an{background:var(--white);padding:24px 20px;transition:background 0.15s}
        .an:hover{background:var(--off)}
        .an-val{font-size:32px;font-weight:300;letter-spacing:-0.04em;color:var(--gold);margin-bottom:4px}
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
        .svc-btn{width:100%;text-align:left;background:none;border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;font-weight:500;color:var(--ink-3);padding:13px 16px;border-radius:10px;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;display:flex;align-items:center;gap:12px}
        .svc-btn:hover{background:var(--surface);color:var(--ink)}
        .svc-btn.on{background:var(--white);color:var(--ink);font-weight:700;box-shadow:0 1px 8px rgba(0,0,0,0.06)}
        .svc-btn-num{font-size:11px;font-weight:600;color:var(--ink-4);flex-shrink:0;font-variant-numeric:tabular-nums}
        .svc-btn.on .svc-btn-num{color:var(--gold)}
        .svc-content{background:var(--white);padding:52px}
        .svc-content-num{font-size:11px;font-weight:700;letter-spacing:0.14em;color:var(--gold);text-transform:uppercase;margin-bottom:12px}
        .svc-tag{display:inline-block;background:var(--gold-subtle);color:var(--gold-dark);font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:5px 10px;border-radius:5px;margin-bottom:16px}
        .svc-title{font-size:28px;font-weight:300;letter-spacing:-0.025em;color:var(--ink);line-height:1.2;margin-bottom:18px}
        .svc-body{font-size:16px;font-weight:300;color:var(--ink-3);line-height:1.85;margin-bottom:36px;letter-spacing:-0.005em}
        .svc-cta{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700;color:var(--gold);background:none;border:none;cursor:pointer;padding:0;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;transition:gap 0.15s;letter-spacing:-0.01em}
        .svc-cta:hover{gap:14px}
        .svc-cta svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2}

        /* ── SUPPLY CHAIN ──────────────────────────────────────────── */

        /* ── TEAM ──────────────────────────────────────────────────── */
        .team-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:52px}
        .team-card{background:var(--white);border:1px solid var(--rule);border-radius:20px;overflow:hidden;transition:color 0.35s,background-color 0.35s,border-color 0.35s,box-shadow 0.35s,transform 0.35s,opacity 0.35s;position:relative}
        .team-card:hover{transform:translateY(-8px);box-shadow:0 20px 50px rgba(0,0,0,0.12);border-color:rgba(201,162,39,0.4)}
        .team-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,var(--gold),transparent);opacity:0;transition:opacity 0.3s}
        .team-card:hover::after{opacity:1}
        .team-img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center 15%;background:var(--surface);display:block}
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
        .partners-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:36px}
        .partner-card{border:1px solid var(--rule);border-radius:14px;padding:28px 16px 22px;background:var(--white);transition:color 0.25s,background-color 0.25s,border-color 0.25s,box-shadow 0.25s,transform 0.25s,opacity 0.25s;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px}
        .partner-card:hover{border-color:rgba(0,0,0,0.15);transform:translateY(-4px);box-shadow:0 12px 32px rgba(0,0,0,0.08)}
        .partner-logo{height:40px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .partner-name{font-size:13px;font-weight:700;color:var(--ink);letter-spacing:-0.01em}
        .partner-desc{font-size:11px;font-weight:400;color:var(--ink-3);line-height:1.5}

        /* ── PROJECTS ──────────────────────────────────────────────── */
        .projects-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:52px}
        .proj-card{border:1px solid var(--rule);border-radius:18px;padding:28px;display:flex;flex-direction:column;background:var(--white);transition:color 0.3s,background-color 0.3s,border-color 0.3s,box-shadow 0.3s,transform 0.3s,opacity 0.3s;position:relative;overflow:hidden}
        .proj-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);opacity:0;transition:opacity 0.3s}
        .proj-card:hover::before{opacity:1}
        .proj-card:hover{transform:translateY(-6px);box-shadow:0 16px 44px rgba(0,0,0,0.1);border-color:rgba(201,162,39,0.3)}
        .proj-card.feat{background:var(--night);border-color:rgba(201,162,39,0.2)}
        .proj-card.feat:hover{border-color:rgba(201,162,39,0.4);box-shadow:0 12px 36px rgba(0,0,0,0.25)}
        .proj-badge{font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:5px 10px;border-radius:5px;margin-bottom:16px;display:inline-block}
        .tag-live{background:var(--gold-subtle);color:var(--gold-dark)}
        .proj-card.feat .tag-live{background:rgba(201,162,39,0.15);color:var(--gold)}
        .tag-dev{background:var(--surface);color:var(--ink-3)}
        .proj-title{font-size:20px;font-weight:600;letter-spacing:-0.02em;color:var(--ink);margin-bottom:10px}
        .proj-card.feat .proj-title{color:#fff}
        .proj-body{font-size:13px;font-weight:400;color:var(--ink-3);line-height:1.75;flex:1;margin-bottom:24px}
        .proj-card.feat .proj-body{color:rgba(255,255,255,0.75)}
        .proj-link{font-size:13px;font-weight:700;color:var(--gold);display:inline-flex;align-items:center;gap:6px;text-decoration:none;background:none;border:none;cursor:pointer;padding:0;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;transition:gap 0.15s}
        .proj-link:hover{gap:10px}
        .proj-link svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2.2}

        /* ── INSTITUTIONAL ─────────────────────────────────────────── */
        .inst-section{background:linear-gradient(135deg,var(--dark) 0%,#0d0d0d 100%);position:relative;overflow:hidden}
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
        .if-b{font-size:13px;font-weight:300;color:rgba(255,255,255,0.75);line-height:1.72}
        .inst-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:36px}
        .btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold-dark));color:var(--night);border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:700;padding:12px 24px;border-radius:10px;transition:color 0.25s,background-color 0.25s,border-color 0.25s,box-shadow 0.25s,transform 0.25s,opacity 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .btn-gold::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .btn-gold:hover::before{transform:translateX(100%)}
        .btn-gold:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(201,162,39,0.35)}
        .btn-ghost-dark{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.14);cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:500;color:rgba(255,255,255,0.75);padding:12px 24px;border-radius:8px;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .btn-ghost-dark:hover{background:rgba(255,255,255,0.09);border-color:rgba(255,255,255,0.28)}

        /* ── INDUSTRIES + DOCS ─────────────────────────────────────── */
        .mid-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
        .mid-panel{background:var(--white);border:1px solid var(--rule);border-radius:20px;padding:44px}
        .ind-chips{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px}
        .ind-chip{border:1px solid var(--rule);border-radius:10px;padding:14px 16px;font-size:13px;font-weight:500;color:var(--ink-2);background:var(--off);transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .ind-chip:hover{border-color:var(--gold);color:var(--ink);background:#fff}
        .doc-tags{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 28px}
        .doc-tag{background:var(--off);border:1px solid var(--rule);border-radius:6px;padding:7px 14px;font-size:12px;font-weight:500;color:var(--ink-3)}
        .btn-ink{background:var(--gold);color:var(--night);border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:700;padding:12px 24px;border-radius:8px;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;letter-spacing:-0.01em}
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
        .soc{width:38px;height:38px;border:1px solid var(--rule);border-radius:9px;display:flex;align-items:center;justify-content:center;color:var(--ink-3);text-decoration:none;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .soc:hover{background:var(--gold);color:var(--night);border-color:var(--gold)}
        .soc svg{width:15px;height:15px;fill:currentColor;stroke:currentColor;stroke-width:1.5}
        .form-panel{background:var(--off);border:1px solid var(--rule);border-radius:24px;padding:48px;position:relative;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.04)}
        .form-panel::before{content:'';position:absolute;top:-80px;right:-80px;width:250px;height:250px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.08),transparent 60%);pointer-events:none}
        .form-title{font-size:22px;font-weight:300;letter-spacing:-0.02em;color:var(--ink);margin-bottom:6px}
        .form-sub{font-size:14px;font-weight:400;color:var(--ink-3);margin-bottom:32px}
        .frow{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
        .field{display:flex;flex-direction:column;gap:7px;margin-bottom:14px}
        .f-lbl{font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--ink-3)}
        .f-inp{background:var(--white);border:1.5px solid var(--rule);border-radius:10px;padding:13px 16px;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:400;color:var(--ink);;transition:border-color 0.15s,box-shadow 0.15s;width:100%;appearance:none;-webkit-appearance:none}
        .f-inp:focus{border-color:var(--gold);box-shadow:0 0 0 3px var(--gold-subtle)}
        .f-inp::placeholder{color:var(--ink-4)}
        textarea.f-inp{min-height:130px;resize:vertical}
        .f-sub{width:100%;background:linear-gradient(135deg,var(--gold),var(--gold-dark));color:var(--night);border:none;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;font-weight:700;padding:15px;border-radius:12px;transition:color 0.25s,background-color 0.25s,border-color 0.25s,box-shadow 0.25s,transform 0.25s,opacity 0.25s;letter-spacing:-0.01em;position:relative;overflow:hidden}
        .f-sub::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.2),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .f-sub:hover::before{transform:translateX(100%)}
        .f-sub:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(201,162,39,0.35)}
        .f-sub:disabled{opacity:0.5;cursor:default;transform:none;box-shadow:none}
        .f-note{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;background:var(--gold-subtle);border:1px solid var(--rule);border-radius:10px;padding:14px 16px;font-size:13px;line-height:1.6;color:var(--ink-2);margin-bottom:14px}
        .f-note>div{flex:1 1 220px}
        .f-note .btn-ink{text-decoration:none;flex:none}
        .f-error{background:#fff5f5;border:1px solid #fca5a5;border-radius:10px;padding:12px 16px;font-size:13px;color:#b91c1c;margin-bottom:14px;line-height:1.6}
        .f-done{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:70px 20px;text-align:center;gap:16px}
        .f-done-icon{width:56px;height:56px;border-radius:50%;background:var(--gold-subtle);display:flex;align-items:center;justify-content:center;color:var(--gold)}
        .f-done-icon svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.8}
        .f-done-t{font-size:20px;font-weight:300;letter-spacing:-0.02em;color:var(--ink)}
        .f-done-b{font-size:14px;font-weight:400;color:var(--ink-3)}

        /* ── FOOTER ────────────────────────────────────────────────── */
        .footer{background:var(--night);position:relative;overflow:hidden}
        .repair-feats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;max-width:900px;margin-bottom:40px}
        @media(max-width:900px){.repair-feats{grid-template-columns:minmax(0,1fr);gap:16px}}
        .footer-watermark{position:absolute;right:-40px;bottom:-60px;width:420px;opacity:0.028;pointer-events:none;filter:invert(1);user-select:none}
        .footer-top{width:100%;padding:68px var(--pad) 52px;display:grid;grid-template-columns:1.7fr 1fr 1fr 1fr;gap:52px;border-bottom:1px solid rgba(201,162,39,0.1)}
        .f-name{font-size:16px;font-weight:700;letter-spacing:-0.02em;color:#fff;margin-bottom:10px}
        .f-desc{font-size:13px;font-weight:300;color:rgba(255,255,255,0.75);line-height:1.8;margin-bottom:20px}
        .f-detail{font-size:12px;font-weight:400;color:rgba(255,255,255,0.65);line-height:2}
        .f-detail a{color:rgba(255,255,255,0.75);text-decoration:none}
        .f-detail a:hover{color:var(--gold)}
        .f-col-h{font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(201,162,39,0.45);margin-bottom:20px}
        .f-links{display:flex;flex-direction:column;gap:12px}
        .f-lnk{font-size:13px;font-weight:400;color:rgba(255,255,255,0.75);background:none;border:none;cursor:pointer;text-align:left;padding:0;text-decoration:none;transition:color 0.15s;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
        .f-lnk:hover{color:var(--gold)}
        .footer-bottom{width:100%;padding:26px var(--pad);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
        .f-copy{font-size:12px;font-weight:300;color:rgba(255,255,255,0.75)}
        .f-sister{font-size:12px;font-weight:300;color:rgba(255,255,255,0.75)}
        .f-sister a{color:var(--gold);text-decoration:none}
        .f-sister a:hover{text-decoration:underline}

        /* ── SERVICE ICONS ────────────────────────────────────────── */
        .svc-btn-icon{width:17px;height:17px;flex-shrink:0;opacity:0.35;transition:opacity 0.15s;display:flex;align-items:center}
        .svc-btn-icon svg{width:17px;height:17px}
        .svc-btn.on .svc-btn-icon{opacity:1;color:var(--gold)}
        .svc-btn:hover .svc-btn-icon{opacity:0.65}
        .svc-icon-wrap{width:52px;height:52px;border-radius:13px;background:var(--gold-subtle);border:1px solid rgba(201,162,39,0.2);display:flex;align-items:center;justify-content:center;margin-bottom:20px;color:var(--gold);flex-shrink:0}
        .svc-icon-wrap svg{width:24px;height:24px}

        /* ── HERO SHOWCASE ──────────────────────────────────────────── */
        .showcase-badge{position:absolute;display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:700;letter-spacing:0.05em;border-radius:9px;padding:7px 13px;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);white-space:nowrap;z-index:2}
        .badge-acmt{top:-2px;left:-2px;background:rgba(201,162,39,0.13);border:1px solid rgba(201,162,39,0.32);color:var(--gold);animation:badgeFloat 4s ease-in-out infinite}
        a.badge-reviews,a.reviews-score,a.reviews-google-attr,a.testi-verified{text-decoration:none;cursor:pointer}a.reviews-google-attr:hover span,a.testi-verified:hover{text-decoration:underline;text-underline-offset:3px}a.badge-reviews:hover{border-color:var(--gold);color:#fff}a.reviews-score:hover{color:var(--gold-dark)}
        .badge-reviews{top:-2px;right:-2px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.88);animation:badgeFloat 4s ease-in-out 1.5s infinite}
        @keyframes badgeFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}

        /* ── GOOGLE REVIEWS ────────────────────────────────────────── */
        .reviews-summary{display:flex;align-items:center;gap:24px;margin-bottom:20px;background:var(--white);border:1px solid var(--rule);border-radius:14px;padding:20px 26px;flex-wrap:wrap}
        .reviews-score{font-size:52px;font-weight:300;letter-spacing:-0.05em;color:var(--ink);line-height:1;flex-shrink:0}
        .reviews-meta{display:flex;flex-direction:column;gap:5px;flex:1}
        .reviews-stars-row{display:flex;gap:3px}
        .reviews-star-g{color:#fbbc04;font-size:20px;line-height:1}
        .reviews-count{font-size:13px;font-weight:400;color:var(--ink-3)}
        .reviews-google-attr{margin-left:auto;display:flex;align-items:center;gap:10px;flex-shrink:0}
        .reviews-google-attr span{font-size:12px;font-weight:500;color:var(--ink-4)}
        .testimonials-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:0}
        .testi-card{background:var(--white);border:1px solid var(--rule);border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;transition:color 0.3s,background-color 0.3s,border-color 0.3s,box-shadow 0.3s,transform 0.3s,opacity 0.3s;position:relative}
        .testi-card:hover{transform:translateY(-3px);box-shadow:0 16px 44px rgba(0,0,0,0.07);border-color:rgba(0,0,0,0.14)}
        .testi-header{display:flex;align-items:center;gap:10px;margin-bottom:10px}
        .testi-avatar{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff;flex-shrink:0}
        .testi-meta{flex:1;min-width:0}
        .testi-name{font-size:13px;font-weight:700;color:var(--ink);letter-spacing:-0.01em}
        .testi-date{font-size:11px;font-weight:400;color:var(--ink-4);margin-top:1px}
        .testi-g-logo{flex-shrink:0;opacity:0.7}
        .testi-stars{display:flex;align-items:center;gap:2px;margin-bottom:8px}
        .testi-star{color:#fbbc04;font-size:13px;line-height:1}
        .testi-quote{font-size:14px;font-weight:400;color:var(--ink-2);line-height:1.55;flex:1;margin-bottom:12px}
        .testi-verified{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:600;color:var(--link);margin-top:auto;padding-top:10px;border-top:1px solid var(--rule)}

        /* ── PRODUCT VISUAL SHOWCASE ──────────────────────────────── */
        .products-visual{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:44px 0 52px}
        .pv-card{background:var(--night);border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:28px 20px 22px;display:flex;flex-direction:column;align-items:center;text-align:center;transition:color 0.35s,background-color 0.35s,border-color 0.35s,box-shadow 0.35s,transform 0.35s,opacity 0.35s;position:relative;overflow:hidden}
        .pv-card::before{content:'';position:absolute;top:-50px;left:50%;transform:translateX(-50%);width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(201,162,39,0.1),transparent 65%);pointer-events:none}
        @media (hover:hover){.pv-card:hover{border-color:rgba(201,162,39,0.28);transform:translateY(-8px);box-shadow:0 24px 60px rgba(0,0,0,0.35)}}
        .pv-models{list-style:none;margin:16px 0 0;padding:12px 0 0;width:100%;display:grid;grid-template-columns:1fr 1fr;column-gap:12px;row-gap:8px;text-align:left;border-top:1px solid rgba(255,255,255,0.08);position:relative;z-index:1}
        .pv-models li{font-size:12px;line-height:1.3;color:rgba(255,255,255,0.86);padding-left:12px;position:relative;min-width:0;overflow-wrap:anywhere}
        .pv-models li::before{content:"";position:absolute;left:0;top:6px;width:5px;height:5px;border-radius:50%;background:var(--gold)}
        .pv-models li.pv-more{color:var(--gold);font-weight:600}
        .pv-models li.pv-more::before{display:none}
        .pv-prices{width:100%;margin:18px 0 18px;padding:12px 0 0;border-top:1px solid rgba(255,255,255,0.08);text-align:left;position:relative;z-index:1;font-size:12px}
        .pv-prices div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}
        .pv-prices dt{color:rgba(255,255,255,0.6)}
        .pv-prices dd{margin:0;color:#fff;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
        .pv-prices-ask{color:rgba(255,255,255,0.6)}
        .cat-price.cat-price-set{color:var(--ink);font-weight:700;font-size:15px}
        .cat-price-set small{font-weight:500;color:var(--ink-3);font-size:0.85em}
        .pv-card > .pv-prices{margin-top:auto}
        .pv-popular{margin:-28px 0 52px;padding:22px 24px;border:1px solid var(--rule);border-radius:16px;background:var(--off)}
        .pv-popular-title{margin:0 0 6px;font-size:15px;font-weight:700;color:var(--ink)}
        .pv-popular-group{display:grid;grid-template-columns:90px 1fr;gap:16px;padding:12px 0;border-top:1px solid var(--rule)}
        .pv-popular-group:first-of-type{border-top:0}
        .pv-popular-brand{font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--gold-text);padding-top:8px}
        .pv-popular-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 20px}
        .pv-popular-list button{all:unset;cursor:pointer;display:block;font-size:14px;line-height:1.4;color:var(--ink-2,var(--ink));padding:6px 0 6px 14px;position:relative;border-bottom:1px solid var(--rule)}
        .pv-popular-list button::before{content:"";position:absolute;left:0;top:13px;width:6px;height:6px;border-radius:50%;background:#C9A227}
        .pv-popular-list button.has-photo{display:flex;align-items:center;gap:10px;padding:6px 0;min-height:36px;width:100%;height:100%;box-sizing:border-box}
        .pv-popular-list button.has-photo::before{display:none}
        .pv-popular-list button.has-photo span{min-width:0;overflow-wrap:anywhere}
        .pv-popular-list img{width:48px;height:36px;flex-shrink:0;box-sizing:border-box;object-fit:contain;padding:2px;background:#fff;border:1px solid var(--rule);border-radius:6px}
        .pv-popular-list button:hover{color:var(--gold-text)}
        .pv-popular-list button:focus-visible{outline:2px solid #C9A227;outline-offset:2px;border-radius:4px}
        .pv-popular-note{margin:14px 0 0;font-size:13px;color:var(--ink-3)}
        .pv-card > .pv-view-btn{margin-top:0}
        .pv-visual{height:120px;width:100%;max-width:180px;display:flex;align-items:center;justify-content:center;margin-bottom:18px;filter:drop-shadow(0 8px 24px rgba(0,0,0,0.55));transition:filter 0.3s;position:relative;z-index:1;flex-shrink:0;overflow:hidden}
        .pv-visual svg{max-width:100%;max-height:120px;width:auto;height:auto}
        .pv-card:hover .pv-visual{filter:drop-shadow(0 14px 36px rgba(0,0,0,0.65)) drop-shadow(0 0 30px rgba(201,162,39,0.12))}
        .pv-badge{font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold);background:rgba(201,162,39,0.1);border:1px solid rgba(201,162,39,0.2);border-radius:5px;padding:4px 10px;margin-bottom:10px;position:relative;z-index:1}
        .pv-label{font-size:15px;font-weight:600;color:#fff;letter-spacing:-0.02em;margin-bottom:4px;position:relative;z-index:1}
        .pv-sub{font-size:12px;font-weight:400;color:rgba(255,255,255,0.72);position:relative;z-index:1;line-height:1.6}

        /* ── PRODUCT CATALOG OVERLAY ──────────────────────────────── */
        .cat-overlay{position:fixed;inset:0;z-index:10000;display:flex;align-items:flex-end;background:rgba(0,0,0,0.65);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:catFadeIn 0.25s ease}
        @keyframes catFadeIn{from{opacity:0}to{opacity:1}}
        .cat-sheet{background:#fff;border-radius:28px 28px 0 0;width:100%;max-height:90vh;display:flex;flex-direction:column;animation:catSlideUp 0.35s cubic-bezier(0.34,1.08,0.64,1)}
        @keyframes catSlideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .cat-header{display:flex;align-items:center;gap:16px;padding:28px 36px 20px;border-bottom:1px solid var(--rule);flex-shrink:0}
        .cat-brand-dot{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .cat-title{flex:1}
        .cat-title h3{font-size:22px;font-weight:700;color:var(--ink);letter-spacing:-0.03em;margin:0 0 2px}
        .cat-title p{font-size:13px;color:var(--ink-4);margin:0;font-weight:400}
        .cat-close{width:36px;height:36px;border-radius:50%;border:1px solid var(--rule);background:var(--white);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;font-size:18px;color:var(--ink-3);transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .cat-close:hover{background:var(--ink);color:var(--on-ink);border-color:var(--ink)}
        .cat-tabs{display:flex;gap:6px;padding:16px 36px 0;overflow-x:auto;scrollbar-width:none;flex-shrink:0}
        .cat-tabs::-webkit-scrollbar{display:none}
        .cat-tab{font-size:12px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;padding:7px 16px;border-radius:20px;border:1px solid var(--rule);background:transparent;color:var(--ink-4);cursor:pointer;white-space:nowrap;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;flex-shrink:0}
        .cat-tab.active{background:var(--ink);color:var(--on-ink);border-color:var(--ink)}
        .cat-body{flex:1;overflow-y:auto;padding:20px 36px 40px;display:flex;flex-direction:column;gap:14px}
        .cat-section-desc{font-size:13px;color:var(--ink-3);line-height:1.65;margin:0;padding-bottom:14px;border-bottom:1px solid var(--rule)}
        .cat-cards-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;align-content:start}
        .cat-card-img{width:96px;height:72px;flex-shrink:0;border-radius:10px;overflow:hidden;background:#fff;border:1px solid var(--rule);margin-right:4px}
        .cat-card-img img{width:100%;height:100%;object-fit:contain;padding:4px;display:block}
        .cat-card-text{flex:1;min-width:0}
        .cat-card{border:1px solid var(--rule);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:6px;transition:border-color 0.2s,box-shadow 0.2s;background:#fff}
        .cat-card:hover{border-color:rgba(201,162,39,0.4);box-shadow:0 4px 24px rgba(0,0,0,0.08)}
        .cat-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
        .cat-model{font-size:14px;font-weight:700;color:var(--ink);letter-spacing:-0.02em;line-height:1.3}
        .cat-year{font-size:11px;font-weight:600;color:var(--ink-4);background:#f2f2f0;border-radius:5px;padding:3px 8px;white-space:nowrap;flex-shrink:0}
        .cat-chip{font-size:11px;font-weight:600;color:var(--ink-3);margin-top:2px}
        .cat-spec-tags{display:flex;flex-wrap:wrap;gap:4px;padding-top:9px;border-top:1px solid var(--rule);margin-top:2px}
        .cat-spec-tag{font-size:11px;color:var(--ink-3);background:#f5f5f3;border-radius:5px;padding:3px 8px;white-space:nowrap;line-height:1.4}
        .cat-badge{display:inline-block;font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;padding:2px 7px;border-radius:5px;background:var(--gold-subtle);color:var(--gold-dark,#8a6b00);border:1px solid rgba(201,162,39,0.25);margin-left:6px;vertical-align:middle}
        .cat-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px solid var(--rule);margin-top:2px}
        .cat-price{font-size:11px;font-weight:500;color:var(--ink-4)}
        .cat-mini-wa{display:inline-flex;align-items:center;gap:6px;height:32px;font-size:12px;font-weight:600;color:#fff;background:#15803d;border:none;border-radius:8px;padding:0 12px;text-decoration:none;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;flex-shrink:0;white-space:nowrap}
        .cat-mini-wa:hover{opacity:0.85}
        .cat-tab-count{display:inline-block;font-size:10px;font-weight:700;background:rgba(0,0,0,0.07);border-radius:4px;padding:1px 5px;margin-left:5px;vertical-align:middle}
        .cat-tab.active .cat-tab-count{background:rgba(255,255,255,0.25)}
        .cat-search-wrap{position:relative;display:flex;align-items:center;padding:14px 36px 0;flex-shrink:0}
        .cat-search-icon{position:absolute;left:52px;color:var(--ink-4);pointer-events:none;flex-shrink:0}
        .cat-search{width:100%;border:1px solid var(--rule);border-radius:10px;padding:10px 36px 10px 36px;font-size:13px;color:var(--ink);background:var(--off);transition:border-color 0.15s,box-shadow 0.15s;-webkit-appearance:none}
        .cat-search:focus{border-color:rgba(201,162,39,0.5);box-shadow:0 0 0 3px rgba(201,162,39,0.1);background:#fff}
        .cat-search-clear{position:absolute;right:52px;width:22px;height:22px;border:none;background:rgba(0,0,0,0.06);cursor:pointer;color:var(--ink-3);display:flex;align-items:center;justify-content:center;font-size:14px;border-radius:50%;line-height:1}
        .cat-search-clear:hover{background:rgba(0,0,0,0.12);color:var(--ink)}
        .cat-search-count{font-size:12px;color:var(--ink-3);margin:0;padding-bottom:4px}
        .cat-search-count strong{color:var(--ink);font-weight:700}
        .cat-search-group-label{font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:var(--ink-4);padding:4px 0 2px}
        .cat-search-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;gap:14px;padding:60px 20px;text-align:center;color:var(--ink-4)}
        .cat-search-empty p{font-size:14px;color:var(--ink-3);margin:0}
        .cat-search-empty strong{color:var(--ink)}
        .cat-search-empty button{font-size:13px;font-weight:600;color:var(--gold-dark,#8a6c14);background:var(--gold-subtle);border:1px solid rgba(201,162,39,0.3);border-radius:8px;padding:8px 18px;cursor:pointer;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .cat-search-empty button:hover{background:rgba(201,162,39,0.18)}
        @media(max-width:768px){.cat-search-wrap{padding:12px 20px 0}.cat-search-icon{left:36px}.cat-search-clear{right:36px}}
        .cat-cta-row{display:flex;align-items:center;gap:10px;padding:16px 36px 20px;border-top:1px solid var(--rule);flex-shrink:0}
        .cat-whatsapp{flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 20px;background:#15803d;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:600;letter-spacing:-0.01em;cursor:pointer;transition:opacity 0.15s;text-decoration:none;white-space:nowrap}
        .cat-whatsapp:hover{opacity:0.85}
        .cat-enquire{flex:1 1 0;min-width:0;height:48px;background:var(--ink);color:var(--on-ink);border:none;border-radius:12px;padding:0 20px;white-space:nowrap;font-size:14px;font-weight:600;letter-spacing:-0.01em;cursor:pointer;transition:opacity 0.15s}
        .cat-enquire:hover{opacity:0.85}
        @media(max-width:480px){.cat-enq-long{display:none}}
        .pv-view-btn{margin-top:12px;font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;white-space:nowrap;color:var(--gold);background:transparent;border:1px solid rgba(201,162,39,0.35);border-radius:7px;padding:6px 12px;cursor:pointer;transition:color 0.2s,background-color 0.2s,border-color 0.2s,box-shadow 0.2s,transform 0.2s,opacity 0.2s;position:relative;z-index:2;flex-shrink:0}
        .pv-view-btn:hover{background:rgba(201,162,39,0.1);border-color:var(--gold)}
        @media(max-width:768px){
          .cat-header{padding:20px 20px 16px}
          .cat-tabs{padding:12px 20px 0}
          .cat-body{padding:12px 20px 32px}
          .cat-cards-grid{grid-template-columns:1fr}
          .cat-cta-row{padding:12px 20px}
        }

        /* ── REPAIR PRICING ───────────────────────────────────────── */
        .rp-wrap{width:100%;margin:44px 0 48px}
        .rp-diag-banner{display:flex;align-items:center;gap:14px;background:var(--gold-subtle);border:1px solid rgba(201,162,39,0.25);border-radius:14px;padding:14px 20px;margin-bottom:20px}
        .rp-diag-icon{width:34px;height:34px;border-radius:50%;background:rgba(201,162,39,0.15);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--gold-dark,#8a6c14)}
        .rp-diag-title{font-size:14px;font-weight:600;color:var(--ink);display:block;margin-bottom:2px}
        .rp-diag-sub{font-size:12px;color:var(--ink-3)}
        .rp-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
        .rp-card{background:var(--white);border:1px solid var(--rule);border-radius:20px;padding:24px;display:flex;flex-direction:column;transition:border-color 0.2s,box-shadow 0.2s}
        .rp-card:hover{border-color:rgba(201,162,39,0.35);box-shadow:0 4px 28px rgba(0,0,0,0.07)}
        .rp-card-head{display:flex;align-items:center;gap:14px;margin-bottom:20px}
        .rp-card-icon{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .rp-card-title{font-size:16px;font-weight:700;color:var(--ink);letter-spacing:-0.02em;margin-bottom:2px}
        .rp-card-sub{font-size:12px;color:var(--ink-4);font-weight:500}
        .rp-list{flex:1;border-top:1px solid var(--rule);margin-bottom:18px}
        .rp-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:11px 0;border-bottom:1px solid var(--rule)}
        .rp-row:last-child{border-bottom:none}
        .rp-name{font-size:13px;color:var(--ink-2);font-weight:500;line-height:1.4}
        .rp-price{font-size:12px;color:var(--ink-3);white-space:nowrap;flex-shrink:0}
        .rp-price strong{color:var(--ink);font-weight:700}
        .rp-enquire-wa{display:flex;align-items:center;justify-content:center;gap:8px;height:46px;font-size:13px;font-weight:600;color:var(--ink);background:var(--white);border:1px solid var(--rule);border-radius:10px;padding:0 20px;text-decoration:none;transition:border-color 0.15s,background-color 0.15s;margin-top:auto}
        .rp-enquire-wa svg{color:#1a9c4e;flex-shrink:0}
        .rp-enquire-wa:hover{border-color:#1a9c4e;background:rgba(37,211,102,0.06)}
        .rp-track{font-size:14px;font-weight:600;color:var(--gold-text);text-decoration:none}
        .rp-track:hover{text-decoration:underline}
        .rp-guides{display:flex;flex-wrap:wrap;gap:0 28px;margin-top:18px}
        .rp-guides a{font-size:14px;font-weight:600;color:var(--gold-deep);text-decoration:none;padding:10px 0}
        .rp-guides a:hover{text-decoration:underline}
        .rp-note{font-size:12px;color:var(--ink-4);text-align:center;margin:16px 0 0;line-height:1.6}
        @media(max-width:640px){.rp-grid{grid-template-columns:1fr}}

        /* ── REVIEWER PILL / EXPAND ───────────────────────────────── */
        .reviewer-pill{font-size:12px;font-weight:500;color:var(--ink-3);background:var(--white);border:1px solid var(--rule);border-radius:20px;padding:5px 14px;text-decoration:none;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;display:inline-flex;align-items:center;gap:5px;cursor:pointer}
        .reviewer-pill:hover,.reviewer-pill.active{border-color:var(--gold);color:var(--ink);background:var(--white)}
        .reviewer-pill.active{background:var(--gold-subtle)}
        .reviewer-expand{margin-top:20px;background:var(--white);border:1px solid rgba(201,162,39,0.25);border-radius:16px;padding:24px 28px;display:flex;align-items:flex-start;gap:18px;animation:expandIn 0.2s ease}
        @keyframes expandIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
        .re-avatar{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:700;color:#fff;flex-shrink:0}
        .re-body{flex:1}
        .re-name{font-size:14px;font-weight:700;color:var(--ink);margin-bottom:2px}
        .re-meta{font-size:11px;font-weight:400;color:var(--ink-4);margin-bottom:10px}
        .re-stars{display:flex;gap:2px;margin-bottom:12px}
        .re-star{color:#fbbc04;font-size:16px}
        .re-text{font-size:14px;font-weight:400;color:var(--ink-2);line-height:1.8;font-style:italic;margin-bottom:14px}
        .re-notext{font-size:13px;font-weight:400;color:var(--ink-4);margin-bottom:14px;font-style:italic}
        .re-cta{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--link);text-decoration:none}
        .re-cta:hover{text-decoration:underline}
        .re-close{margin-left:auto;background:none;border:none;cursor:pointer;color:var(--ink-4);font-size:18px;line-height:1;padding:0;flex-shrink:0}
        .re-close:hover{color:var(--ink)}

        /* ── TEAM INITIALS ─────────────────────────────────────────── */
        .team-initials{font-size:28px;font-weight:300;color:rgba(201,162,39,0.6);letter-spacing:-0.02em}

        /* ── RESPONSIVE ────────────────────────────────────────────── */
        .fade-in{opacity:0;transform:translateY(24px);transition:opacity 0.7s ease,transform 0.7s ease}
        .fade-in.visible{opacity:1;transform:translateY(0)}
        @media(max-width:1100px){
          :root{--pad:36px}
          .hero-inner{grid-template-columns:1fr}
          .hero-panel{justify-content:flex-start;margin-top:8px}
          .hero-photo-wrap{max-width:420px}
          .testimonials-grid{grid-template-columns:1fr 1fr}
          .products-visual{grid-template-columns:1fr 1fr}
          .about-grid,.inst-grid,.contact-grid{grid-template-columns:1fr;gap:52px}
          .products-intro{grid-template-columns:1fr;gap:32px}
          .depts{gap:16px}
          .acc-grid{grid-template-columns:1fr 1fr}

          .team-grid{grid-template-columns:1fr 1fr}
          .partners-grid{grid-template-columns:repeat(3,1fr)}.projects-grid{grid-template-columns:1fr 1fr}
          .footer-top{grid-template-columns:1fr 1fr;gap:36px}
          .svc-layout{grid-template-columns:220px 1fr}
        }
        @media(max-width:768px){
          :root{--pad:20px}
          .testimonials-grid{grid-template-columns:1fr}
          .nav-links,.nav-right{display:none}
          .hamburger{display:flex}
          .hero{padding-bottom:52px}
          .hero-h1{font-size:34px;margin-bottom:18px}
          .hero-body{font-size:15px;line-height:1.7;margin-bottom:24px}
          .hero-contact-bar{flex-direction:column;gap:10px}
          .hero-contact-bar .hero-contact-item:last-child{display:none}
          .hero-actions{gap:10px;margin-bottom:28px}
          .hero-photo{aspect-ratio:4/5}
          .products-intro{grid-template-columns:1fr;gap:28px}
          .photo-row-3{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:78%;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;margin:0 calc(var(--pad) * -1);padding:0 var(--pad) 6px;scroll-padding:0 var(--pad)}
          .photo-row-3 figure{scroll-snap-align:start}
          .photo-row figcaption,.dept-photos figcaption{font-size:11px;padding:9px 10px}
          .depts{grid-template-columns:1fr;gap:28px}
          .acc-grid{grid-template-columns:1fr}
          .acc-chargers{padding:18px 16px 14px}
          .acc-table thead{display:none}
          .acc-table,.acc-table tbody,.acc-table tr,.acc-table th,.acc-table td{display:block;width:auto!important}
          .acc-table tr{padding:12px 0;border-top:1px solid var(--rule)}
          .acc-table tbody tr:first-child{border-top:0}
          .acc-table th,.acc-table td{border:0;padding:0}
          .acc-table td{font-size:13px;margin-top:3px}
          .acc-table td::before{content:attr(data-label) ": ";color:var(--ink-3)}
          .acc-table td.acc-muted{display:none}
          .acc-block{padding:22px 18px}
          .acc-grid{gap:10px}.acc-chargers{margin-bottom:10px}
          .acc-fold{padding:0 16px}
          .acc-fold .acc-card-head{position:relative;margin:0;padding:13px 0}
          .acc-fold-btn{display:grid;place-items:center;margin-left:auto;width:24px;height:24px;padding:0;border:0;background:none;color:var(--gold-text);cursor:pointer}
          .acc-fold-btn::after{content:"";position:absolute;inset:0 -16px}
          .acc-fold-btn:focus-visible{outline:none}
          .acc-fold-btn:focus-visible::after{outline:2px solid var(--gold-text);outline-offset:-2px;border-radius:14px}
          .acc-fold-btn svg{transition:transform 0.2s}
          .acc-fold.open .acc-fold-btn svg{transform:rotate(180deg)}
          .acc-fold-body{display:none;padding-bottom:16px}
          .acc-fold.open .acc-fold-body{display:block}
          .dept-photos{grid-template-columns:1fr 1fr;gap:10px}
          .hero-photo img{object-position:center}
          .hero-photo-wrap{padding:12px 6px}
          .sec{padding:60px var(--pad)}
          .sec-sm{padding:52px var(--pad)}
          .h2{margin-bottom:12px}
          .lead{font-size:15px;line-height:1.65}
          .about-body{font-size:14px;line-height:1.72;margin-bottom:12px}
          .svc-layout{grid-template-columns:1fr}
          .svc-sidebar{border-right:none;border-bottom:1px solid var(--rule);display:flex;flex-wrap:wrap;gap:6px;padding:12px}
          .svc-btn{flex:1;min-width:110px;justify-content:center}
          .svc-btn-num{display:none}
          .svc-content{padding:24px}
          .svc-title{font-size:22px}
          .svc-body{font-size:14px;line-height:1.72;margin-bottom:24px}
          .team-grid{grid-template-columns:1fr 1fr}
          .products-visual{grid-template-columns:1fr 1fr;gap:10px}
          .pv-card{padding:16px 12px 14px}
          .pv-visual{height:70px;margin-bottom:12px}.pv-visual svg{max-height:70px;max-width:120px}
          .pv-badge{padding:3px 8px;font-size:9px;margin-bottom:7px}
          .pv-label{font-size:12px;margin-bottom:2px}.pv-sub{display:none}
          .pv-models{grid-template-columns:1fr;row-gap:6px;margin-top:10px;padding-top:10px}.pv-models li{font-size:11px}
          .pv-prices{margin:10px 0 12px;padding-top:10px;font-size:11px}.pv-prices div{flex-direction:column;gap:1px;padding:3px 0}
          .pv-card > .pv-prices{margin-top:auto}
          .pv-popular-group{grid-template-columns:1fr;gap:4px}.pv-popular-brand{padding-top:0}
          .pv-popular{margin:-20px 0 36px;padding:18px 16px}.pv-popular-list{grid-template-columns:1fr 1fr;gap:4px 14px}.pv-popular-list button{font-size:13px}
          .pv-card > .pv-view-btn{margin-top:0}
          .pv-view-btn{font-size:9px;padding:5px 8px;margin-top:8px;width:100%;box-sizing:border-box;letter-spacing:0.04em}
          .partners-grid{grid-template-columns:repeat(3,1fr)}.projects-grid{grid-template-columns:1fr 1fr}
          .mid-grid{grid-template-columns:1fr}
          .mid-panel{padding:26px 20px}
          .ind-chips{gap:8px;margin-top:18px}.ind-chip{padding:10px 12px;font-size:12px}
          .frow{grid-template-columns:1fr}
          .footer-top{grid-template-columns:1fr;gap:32px}
          .footer-bottom{flex-direction:column;align-items:flex-start}
          .about-nums{grid-template-columns:1fr 1fr}
          .an:last-child{grid-column:1 / -1}
          .value-body{font-size:12px;line-height:1.65}
          .proj-body{font-size:12px;line-height:1.65}
        }
        @media(max-width:480px){
          .projects-grid{grid-template-columns:1fr}
          .team-grid{gap:12px;margin-top:32px}.team-body{padding:14px 12px}.team-name{font-size:14px}.team-role{margin-bottom:0}
          .partners-grid{grid-template-columns:1fr 1fr;gap:10px;margin-top:24px}
          .partner-card{padding:14px 10px 12px;gap:6px}.partner-logo{height:30px}.partner-logo svg,.partner-logo img{max-height:28px}
          .hero-h1{font-size:28px}
          .hero-body{font-size:14px;line-height:1.65}
          .hero-contact-bar .hero-contact-item:nth-child(n+2){display:none}
          .lead{font-size:14px;line-height:1.6}
          .h2{font-size:26px}
          .about-body{font-size:13px;line-height:1.68}
          .svc-content{padding:18px}
          .svc-body{font-size:13px}
          .svc-title{font-size:20px}
          .sec{padding:48px var(--pad)}
          .sec-sm{padding:44px var(--pad)}
          .proj-body{font-size:12px}
          .value-body{font-size:11px}
          .team-bio{display:none}
          .partner-desc{display:none}
        }

        /* ── SCROLL TO TOP ──────────────────────────────────────────── */
        .top-float{position:fixed;bottom:28px;left:24px;width:44px;height:44px;border-radius:50%;background:rgba(10,10,15,0.85);border:1px solid rgba(201,162,39,0.5);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:10000;opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity 0.3s,transform 0.3s,border-color 0.2s,box-shadow 0.2s}
        .top-float.visible{opacity:1;transform:translateY(0);pointer-events:auto}
        .top-float:hover{border-color:var(--gold);box-shadow:0 4px 20px rgba(201,162,39,0.3)}
        .top-float svg{stroke:var(--gold);fill:none;stroke-width:2.2;width:18px;height:18px}
        @media(max-width:480px){.top-float{bottom:72px;left:16px;width:42px;height:42px}}
        /* ── FLOATING WHATSAPP ─────────────────────────────────────── */
        .wa-float{
          position:fixed;bottom:80px;right:24px;z-index:8000;
          width:52px;height:52px;border-radius:50%;
          background:#25D366;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 4px 20px rgba(37,211,102,0.45),0 2px 8px rgba(0,0,0,0.15);
          transition:transform 0.2s,box-shadow 0.2s;
          text-decoration:none;
        }
        .wa-float:hover{
          transform:scale(1.1);
          box-shadow:0 6px 28px rgba(37,211,102,0.55),0 4px 12px rgba(0,0,0,0.2);
        }
        .wa-float:active{transform:scale(0.96)}
        @media(max-width:768px){
          .wa-float{bottom:72px;right:16px;width:48px;height:48px}
        }
        /* ── DARK MODE ─────────────────────────────────────────────────
           Follows the visitor's device. The dark sections above already set
           the look (hero, ticker, institutional, footer); the light ones take
           the same near-black, one step lifted so they read as separate. */
        @media(prefers-color-scheme:dark){
          :root{
            --ink:#f2efe8;
            --ink-2:#d9d5cc;
            --ink-3:#aaa59b;
            --ink-4:#8c887f;
            --white:#141414;
            --off:#111111;
            --surface:#1b1b1b;
            --rule:rgba(255,255,255,0.1);
            --on-ink:#0f0f0f;
            --gold-text:#C9A227;
            --gold-deep:#C9A227;
            --gold-subtle:rgba(201,162,39,0.13);
            --link:#8ab4f8;
          }
          body{background:#111111;color:var(--ink)}
          .nav.up{background:rgba(17,17,17,0.94);box-shadow:0 1px 24px rgba(0,0,0,0.5)}
          .mob-overlay{background:rgba(12,12,12,0.98)}
          .logo-mono{fill:#f5f5f7}
          /* Apple's tiles are tinted from its near-black accent, so they vanish on dark: give them the same light tint. */
          .rp-card-icon:has(.logo-mono),.cat-brand-dot:has(.logo-mono){background:rgba(255,255,255,0.06)!important;border-color:rgba(255,255,255,0.14)!important}
          .svc-tag,.tag-live,.cat-badge,.cat-search-empty button,.rp-diag-icon{color:var(--gold)}
          .ind-chip:hover{background:var(--surface)}
          .partner-card:hover,.testi-card:hover{border-color:rgba(255,255,255,0.2)}
          .f-error{background:rgba(185,28,28,0.14);border-color:rgba(252,165,165,0.35);color:#fca5a5}
          .cat-sheet{background:#141414}
          .cat-card{background:var(--surface)}
          .cat-year,.cat-spec-tag{background:rgba(255,255,255,0.07)}
          .cat-search:focus{background:var(--off)}
          .cat-tab-count{background:rgba(255,255,255,0.1)}
          .cat-tab.active .cat-tab-count{background:rgba(0,0,0,0.12)}
          .cat-search-clear{background:rgba(255,255,255,0.08)}
          .cat-search-clear:hover{background:rgba(255,255,255,0.14)}
        }
      `}</style>

      <div className="scroll-progress"/>
      <a className="skip-link" href="#main">Skip to main content</a>

      {/* ── NAV ── */}
      <header className={`nav${scrolled?" up":""}`}>
        <div className="nav-inner">
          <a className="brand" href="/" onClick={(e)=>onNavClick(e,"top")}>
            <div className="brand-mark">
              <img src="/Eagle Logo Black.png" alt="Eagle Info Solutions" />
            </div>
            <div>
              <div className="brand-name">Eagle Info Solutions</div>
              <div className="brand-sub">ICT supply, repairs and institutional support</div>
            </div>
          </a>
          <nav className="nav-links">
            {NAV.map(({id,label})=>(
              <a key={id} href={`/${id}`} aria-current={route===id?"page":undefined} onClick={(e)=>onNavClick(e,id)}>{label}</a>
            ))}
          </nav>
          <div className="nav-right">
            <a href="/company-profile.html" target="_blank" rel="noopener noreferrer" className="nav-ghost" style={{textDecoration:"none"}}>Company Profile</a>
            <button className="nav-cta"  onClick={()=>goTo("contact")}>Get a Quote</button>
          </div>
          <button className="hamburger" onClick={()=>setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}><span/><span/><span/></button>
        </div>
      </header>

      {/* ── MOBILE MENU ── */}
      <div className={`mob-overlay${menuOpen?" show":""}`}>
        <button className="mob-link" style={{fontSize:"12px",fontWeight:600,letterSpacing:"0.1em",color:"var(--ink-3)",borderBottom:"none"}} onClick={()=>setMenuOpen(false)}>✕ CLOSE</button>
        {NAV.map(({id,label})=>(
          <button key={id} className="mob-link" onClick={()=>{goTo(id);setMenuOpen(false)}}>{label}</button>
        ))}
        <button className="btn-gold" style={{marginTop:"28px",width:"100%",padding:"16px"}} onClick={()=>{goTo("contact");setMenuOpen(false)}}>Get a Quote</button>
      </div>

      <main id="main">
      {/* ── TOP OF A SECTION PAGE ── */}
      {route && (
        <section className="page-top">
          <div className="wrap">
            <a className="page-crumb" href="/">Home</a>
            <h1 className="page-h1">{ROUTE_META[route].h1}</h1>
            <p className="page-lead">{ROUTE_META[route].lead}</p>
            <div className="page-actions">
              {REPAIR_ROUTES.includes(route)
                ? <a className="btn-primary" href={REPAIR_PORTAL_URL} target="_blank" rel="noopener noreferrer">Book a repair</a>
                : <button className="btn-primary" onClick={()=>goTo("contact")}>{route==="contact"?"Send a message":"Get a Quote"}</button>}
              <a className="btn-ghost" href={waLink("Hello Eagle Info Solutions, I would like to enquire about your services.")} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
            </div>
            <p className="page-call">Or call <a href="tel:+256772006344">0772 006 344</a></p>
          </div>
        </section>
      )}
      {/* ── HERO ── */}
      {!route && (
      <section id="top" className="hero">
        <div className="hero-grid-bg"/>
        <div className="hero-glow"/>
        <div className="hero-glow-2"/>
        <div className="hero-cursor-glow"/>
        <div className="hero-inner">
          <div>
            <div className="hero-overline"><span className="hero-overline-rule"/>Eagle Info Solutions SMC Limited · Kampala, Uganda</div>
            <h1 className="hero-h1">Apple, HP, Dell and Lenovo repairs <span style={{fontStyle:"italic"}}>in Kampala.</span></h1>
            <p className="hero-body">ACMT-certified technicians. Free diagnosis and a quote before any work starts. No fix, no fee.</p>
              <div className="hero-actions">
                <a className="btn-primary" href={REPAIR_PORTAL_URL} target="_blank" rel="noopener noreferrer">Book a repair</a>
                <a className="btn-ghost btn-hero-wa" href={waLink("Hello Eagle Info Solutions, I would like to get a device repaired.")} target="_blank" rel="noopener noreferrer">
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                  WhatsApp us
                </a>
              </div>
            <div className="hero-contact-bar">
              <div className="hero-contact-item">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 012 1.18 2 2 0 014 .03h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                <a href="tel:+256772006344">+256 772 006 344</a>, <a href="tel:+256754006344">+256 754 006 344</a>
              </div>
              <div className="hero-contact-item">
                <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>
                <a href="mailto:info@eagleinfosolutions.com">info@eagleinfosolutions.com</a>
              </div>
              <div className="hero-contact-item">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0112 2a8 8 0 018 8.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="10" r="3"/></svg>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Shop L28, 1st Floor, Nalubega Complex, Kampala, Uganda (Opp Watoto Church, Bombo Road)</a>
              </div>
            </div>
          </div>
          <div className="hero-panel">
            <div className="hero-photo-wrap">
              <figure className="hero-photo">
                {HERO_PHOTO
                  ? <img src={HERO_PHOTO} alt="An Eagle Info Solutions technician working on an opened MacBook at the shop counter" width={1080} height={1350} fetchPriority="high" decoding="async"/>
                  : <div className="hero-photo-slot" role="img" aria-label="Photo of the Eagle Info Solutions shop, coming soon">
                      <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
                      <span>Shop photo goes here</span>
                    </div>}
              </figure>
              <div className="showcase-badge badge-acmt">
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
                ACMT Certified
              </div>
              <a className="showcase-badge badge-reviews" href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="Rated 4.9 on Google. See our Google reviews">
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="rgba(201,162,39,0.85)" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                4.9 Google Reviews
              </a>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ── TICKER ── */}
      {!route && (
      <div className="ticker">
        <div className="ticker-track">
          {["Eagle Info Solutions","Apple & Windows Repairs","Device Sales","ICT Support & Maintenance","Network & Infrastructure","Power & Backup Solutions","Software Licensing","Institutional Procurement","Windows Accessories","Open Monday to Saturday","Kampala Uganda","eagleinfosolutions.com",
            "Eagle Info Solutions","Apple & Windows Repairs","Device Sales","ICT Support & Maintenance","Network & Infrastructure","Power & Backup Solutions","Software Licensing","Institutional Procurement","Windows Accessories","Open Monday to Saturday","Kampala Uganda","eagleinfosolutions.com"
          ].map((t,i)=><span key={i} className="ticker-item">{t} <span className="ticker-sep">·</span></span>)}
        </div>
      </div>
      )}

      {/* ── REQUEST A REPAIR ── */}
      {show("repairs") && (
      <section id="repairs" className="sec bg-off fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Repairs</div>
          <h2 className="h2">Book <b>a repair.</b></h2>
          <p className="lead" style={{marginBottom:"40px"}}>Tell us what's wrong with your Mac, iPhone, iPad or Windows laptop. We'll log it, assign a technician and keep you updated.</p>
          <div className="repair-feats">
            {[
              {icon:<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>, title:"ACMT-Certified Technicians", body:"Every Apple repair handled by ACMT-certified staff to factory standards."},
              {icon:<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>, title:"24-Hour Response", body:"We respond to all repair requests within 24 hours with a diagnosis and quote."},
              {icon:<><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></>, title:"All Brands Covered", body:"MacBook, iMac, iPhone, iPad, Dell, HP, Lenovo, Acer — we repair them all."},
            ].map(({icon,title,body})=>(
              <div key={title} style={{background:"var(--white)",border:"1px solid var(--rule)",borderRadius:"20px",padding:"28px"}}>
                <div style={{display:"flex",gap:"12px",marginBottom:"8px",alignItems:"center"}}>
                  <div style={{width:"36px",height:"36px",borderRadius:"50%",background:"rgba(201,162,39,0.1)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="2">{icon}</svg>
                  </div>
                  <div style={{fontSize:"14px",fontWeight:700,color:"var(--ink)"}}>{title}</div>
                </div>
                <p style={{fontSize:"13px",color:"var(--ink-3)",margin:0}}>{body}</p>
              </div>
            ))}
          </div>
          <div className="bench">
            <div className="bench-head">
              <div className="bench-title">From our bench</div>
              <p className="bench-sub">Real faults on customers' machines before we repaired them.</p>
            </div>
            <div className="photo-row photo-row-3" tabIndex={0} role="group" aria-label="Photos of faults from our repair bench">
              <figure className="sec-photo">
                <img src="/repair-liquid.jpg" alt="Liquid damage and corrosion spread across the logic board inside a MacBook" width={800} height={600} loading="lazy" decoding="async"/>
                <figcaption>Liquid damage inside a MacBook</figcaption>
              </figure>
              <figure className="sec-photo">
                <img src="/repair-corrosion.jpg" alt="White and blue corrosion around a chip on a MacBook logic board" width={800} height={600} loading="lazy" decoding="async"/>
                <figcaption>Corrosion around a logic-board chip</figcaption>
              </figure>
              <figure className="sec-photo">
                <img src="/repair-burnt.jpg" alt="A burnt component on the power circuit of a Windows laptop motherboard" width={800} height={600} loading="lazy" decoding="async"/>
                <figcaption>Burnt power component, Windows laptop</figcaption>
              </figure>
            </div>
          </div>
          {/* ── Pricing Guide ── */}
          <div className="rp-wrap">
            <div className="rp-diag-banner">
              <div className="rp-diag-icon">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
              </div>
              <div>
                <span className="rp-diag-title">No fix, <strong>no fee</strong></span>
                <span className="rp-diag-sub">Diagnosis is free. If we can't repair it, you pay nothing.</span>
              </div>
            </div>
            <div className="rp-grid">
              {REPAIR_PRICING.map(cat=>(
                <div key={cat.key} className="rp-card">
                  <div className="rp-card-head">
                    <div className="rp-card-icon" style={{background:`${cat.accent}10`,border:`1px solid ${cat.accent}20`}}>
                      {cat.key==="apple"
                        ? <svg aria-hidden="true" className="logo-mono" viewBox="0 0 24 24" height="20" fill={cat.accent}><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11"/></svg>
                        : <svg aria-hidden="true" viewBox="0 0 24 24" height="20" fill="none" stroke={cat.accent} strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>
                      }
                    </div>
                    <div>
                      <div className="rp-card-title">{cat.title}</div>
                      <div className="rp-card-sub">{cat.sub}</div>
                    </div>
                  </div>
                  <div className="rp-list">
                    {cat.items.map(item=>(
                      <div key={item.name} className="rp-row">
                        <span className="rp-name">{item.name}</span>
                        <span className="rp-price">From <strong>{item.from}</strong></span>
                      </div>
                    ))}
                  </div>
                  <a className="rp-enquire-wa" href={waLink(cat.waMsg)} target="_blank" rel="noopener noreferrer">
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                    Enquire about {cat.title}
                  </a>
                </div>
              ))}
            </div>
            <nav className="rp-guides" aria-label="Repair guides">
              {REPAIR_PAGES.map(p=><a key={p.slug} href={`/${p.slug}`}>{p.nav}</a>)}
            </nav>
            <p className="rp-note">All prices are starting from in UGX and vary by device model and condition. Final quote confirmed after in-person assessment.</p>
          </div>

          <div style={{display:"flex",gap:"12px",flexWrap:"wrap",alignItems:"center"}}>
            <a className="btn-gold" href={REPAIR_PORTAL_URL} target="_blank" rel="noopener noreferrer" style={{fontSize:"16px",padding:"16px 40px",textDecoration:"none",display:"inline-block"}}>
              Book a repair
            </a>
            <a className="rp-track" href={`${REPAIR_PORTAL_URL}/status`} target="_blank" rel="noopener noreferrer">
              Already dropped off a device? Track your repair →
            </a>
          </div>
        </div>
      </section>
      )}

      {/* ── SERVICES ── */}
      {show("services") && (
      <section id="services" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Services</div>
          <h2 className="h2">Sales, repairs <b>and IT support.</b></h2>
          <p className="lead">From device supply to full ICT infrastructure, with support Monday to Saturday.</p>
          {route==="services" ? (
            <div className="values-list" style={{marginTop:"40px"}}>
              {SERVICES.map(v=>(
                <div key={v.num} className="value-row">
                  <div className="value-num">{v.num}</div>
                  <div><h3 className="value-title">{v.title}</h3><div className="value-body">{v.body}</div></div>
                </div>
              ))}
            </div>
          ) : (
          <div className="svc-layout">
            <div className="svc-sidebar">
              {SERVICES.map((s,i)=>(
                <button key={i} className={`svc-btn${activeSvc===i?" on":""}`} onClick={()=>setActiveSvc(i)}>
                  <span className="svc-btn-icon">{SVC_ICONS[i]}</span>
                  <span className="svc-btn-num">{s.num}</span>{s.short}
                </button>
              ))}
            </div>
            <div className="svc-content">
              <div className="svc-icon-wrap">{SVC_ICONS[activeSvc]}</div>
              <div className="svc-content-num">{SERVICES[activeSvc].num}</div>
              <span className="svc-tag">{SERVICES[activeSvc].tag}</span>
              <div className="svc-title">{SERVICES[activeSvc].title}</div>
              <div className="svc-body">{SERVICES[activeSvc].body}</div>
              <button className="svc-cta" onClick={()=>goTo("contact")}>
                Enquire about this service
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* ── ABOUT ── */}
      {show("about") && (
      <section id="about" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="about-grid">
            <div>
              <div className="sec-label"><span className="sec-rule"/>About Us</div>
              <h2 className="h2">Computer sales, repairs and ICT supply <b>in Kampala.</b></h2>
              <p className="about-body">We sell and repair Apple and Windows devices, and provide ICT support to homes, small businesses, NGOs and institutions across Uganda. ACMT-certified technicians handle our Apple repairs.</p>
              <p className="about-body">For institutions, we handle RFQs, compliance documents, delivery and after-sales support.</p>
              <div className="about-nums">
                {([["ACMT","Apple Certified",null],["Mon–Sat","8:00 AM – 6:00 PM",null],["6+","Service Lines","6"]] as [string,string,string|null][]).map(([v,l,t])=>(
                  <div key={l} className="an"><div className="an-val" data-target={t||undefined}>{v}</div><div className="an-label">{l}</div></div>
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
            <figure className="sec-photo about-photo">
              <img src="/about-shop.jpg" alt="Inside the Eagle Info Solutions shop: MacBooks on the shelves, iMacs on the table and the logo wall" width={960} height={720} loading="lazy" decoding="async"/>
              <figcaption>Our shop at Nalubega Complex, Kampala</figcaption>
            </figure>
          </div>
        </div>
      </section>
      )}

      {/* ── SUPPLY CHAIN / PRODUCTS ── */}
      {show("products","accessories") && (
      <section id="products" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="products-intro">
            {show("products") && <>
            <div>
              <div className="sec-label"><span className="sec-rule"/>Products</div>
              <h2 className="h2">New and refurbished <b>computers.</b></h2>
              <p className="lead">Genuine Apple, HP, Dell and Lenovo laptops and desktops, delivered and set up for you.</p>
            </div>
            <div className="depts">
              <div className="dept dept-new">
                <div className="dept-head">
                  <div className="dept-title">Brand new</div>
                  <p className="dept-sub">Sealed in the box, Apple and Windows.</p>
                </div>
                <div className="dept-photos">
                  <figure className="sec-photo">
                    <img src="/products-new.jpg" alt="Sealed, brand-new Mac mini, MacBook Air and MacBook Pro boxes in front of the Eagle Info Solutions logo" width={800} height={600} loading="lazy" decoding="async"/>
                    <figcaption>Sealed Macs</figcaption>
                  </figure>
                  <figure className="sec-photo">
                    <img src="/products-windows.jpg" alt="A row of sealed, brand-new HP All-in-One PC boxes at Eagle Info Solutions" width={800} height={600} loading="lazy" decoding="async"/>
                    <figcaption>HP All-in-One PCs</figcaption>
                  </figure>
                </div>
              </div>
              <div className="dept dept-refurb">
                <div className="dept-head">
                  <div className="dept-title">Refurbished</div>
                  <p className="dept-sub">Pre-owned Macs, checked on our bench.</p>
                </div>
                <div className="dept-photos">
                  <figure className="sec-photo">
                    <img src="/products-refurb-macbooks.jpg" alt="Refurbished MacBooks on display on the shelves at Eagle Info Solutions" width={800} height={600} loading="lazy" decoding="async"/>
                    <figcaption>MacBooks</figcaption>
                  </figure>
                  <figure className="sec-photo">
                    <img src="/products-display.jpg" alt="A row of refurbished iMacs on the table at Eagle Info Solutions" width={800} height={600} loading="lazy" decoding="async"/>
                    <figcaption>iMacs</figcaption>
                  </figure>
                </div>
              </div>
            </div>
            </>}
            {route==="products" && <a className="dept-link" href="/accessories">See chargers, cables, bags and other accessories →</a>}
            {show("accessories") && <>
            <div id="accessories" className="acc-block">
              <div className="acc-head">
                <div>
                  <h3 className="acc-title">Accessories</h3>
                  <p className="dept-sub">Chargers, cables, bags, Mac accessories and storage, in stock at our Kampala shop.</p>
                </div>
                <a className="dept-link" href="https://api.whatsapp.com/send/?phone=256772006344&text=Hello%20Eagle%20Info%20Solutions%2C%20I%20am%20looking%20for%20an%20accessory." target="_blank" rel="noopener noreferrer">Ask for your model on WhatsApp →</a>
              </div>
              <AccFold id="chargers" title="Laptop chargers" className="acc-chargers" icon={<><path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 01-12 0z"/><path d="M12 18v4"/></>}>
                <table className="acc-table">
                  <thead><tr><th scope="col">Brand</th><th scope="col">Connector</th><th scope="col">Power</th></tr></thead>
                  <tbody>
                    {CHARGERS.map((c, i) => (
                      <tr key={c.brand + c.type} className={i > 0 && CHARGERS[i - 1].brand === c.brand ? "acc-same" : undefined}>
                        <th scope="row">{i > 0 && CHARGERS[i - 1].brand === c.brand ? <span className="sr-only">{c.brand}</span> : c.brand}</th>
                        <td data-label="Connector">{c.type}</td>
                        <td data-label="Power" className={c.power ? "" : "acc-muted"}>{c.power || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="acc-note">Also in stock: laptop power cables. Not sure which charger fits? Send us your laptop model on WhatsApp.</p>
              </AccFold>
              <div className="acc-grid">
                {ACCESSORIES.map(c => (
                  <AccFold key={c.key} id={c.key} title={c.title} icon={c.icon} className="acc-card">
                    {c.groups.map((g, i) => (
                      <div key={i} className="acc-group">
                        {g.label && <div className="acc-group-label">{g.label}</div>}
                        <ul className="acc-list">{g.items.map(t => <li key={t}>{t}</li>)}</ul>
                      </div>
                    ))}
                  </AccFold>
                ))}
              </div>
            </div>
            </>}
          </div>

          {show("products") && <>
          {/* ── Product Device Showcase ── */}
          <div className="products-visual">
            {/* Apple — single card */}
            <div className="pv-card">
              <div className="pv-visual" style={{display:"flex",alignItems:"flex-end",justifyContent:"center",gap:"10px",height:"120px"}}>
                {/* MacBook */}
                <svg aria-hidden="true" width="100" height="66" viewBox="0 0 156 102" fill="none"><defs><linearGradient id="pvMacScr2" x1="15" y1="9" x2="141" y2="82" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#07070e"/><stop offset="100%" stopColor="#090912"/></linearGradient></defs><rect x="7" y="2" width="142" height="86" rx="7" fill="#c2c2c2" stroke="#a8a8a8" strokeWidth="1"/><rect x="13" y="7" width="130" height="75" rx="4" fill="#040408"/><rect x="15" y="9" width="126" height="71" rx="3" fill="url(#pvMacScr2)"/><rect x="15" y="9" width="126" height="11" rx="3" fill="rgba(0,0,0,0.45)"/><circle cx="23" cy="14.5" r="2.5" fill="#ff5f57"/><circle cx="30" cy="14.5" r="2.5" fill="#febc2e"/><circle cx="37" cy="14.5" r="2.5" fill="#28c840"/><rect x="21" y="27" width="52" height="3" rx="1.5" fill="rgba(201,162,39,0.7)"/><rect x="21" y="34" width="88" height="2" rx="1" fill="rgba(255,255,255,0.14)"/><rect x="21" y="48" width="46" height="16" rx="3" fill="rgba(201,162,39,0.08)" stroke="rgba(201,162,39,0.2)" strokeWidth="0.5"/><rect x="7" y="87" width="142" height="2" rx="1" fill="#a0a0a0"/><rect x="0" y="88" width="156" height="14" rx="5" fill="#b8b8b8" stroke="#a0a0a0" strokeWidth="0.8"/><rect x="60" y="91" width="36" height="9" rx="3" fill="#a8a8a8"/></svg>
                {/* iPhone */}
                <svg aria-hidden="true" width="34" height="62" viewBox="0 0 70 128" fill="none"><rect x="1" y="1" width="68" height="126" rx="16" fill="#1c1c1e" stroke="#2c2c2e" strokeWidth="1"/><rect x="5" y="5" width="60" height="118" rx="13" fill="#000"/><rect x="23" y="9" width="24" height="8" rx="4" fill="#1c1c1e"/><rect x="9" y="24" width="52" height="32" rx="6" fill="rgba(255,255,255,0.03)"/><circle cx="20" cy="36" r="7" fill="rgba(201,162,39,0.1)" stroke="rgba(201,162,39,0.2)" strokeWidth="0.7"/><circle cx="20" cy="36" r="3.5" fill="rgba(201,162,39,0.5)"/><rect x="32" y="30" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.5)"/><rect x="9" y="62" width="24" height="24" rx="6" fill="rgba(201,162,39,0.08)" stroke="rgba(201,162,39,0.18)" strokeWidth="0.7"/><rect x="37" y="62" width="24" height="24" rx="6" fill="rgba(255,255,255,0.04)"/><rect x="2" y="30" width="3" height="18" rx="1.5" fill="#2a2a2a"/><rect x="65" y="38" width="3" height="22" rx="1.5" fill="#2a2a2a"/></svg>
              </div>
              <div className="pv-badge">Apple</div>
              <div className="pv-label">MacBook, iPhone, iPad</div>
              <div className="pv-sub">Full Apple lineup, M-series, genuine stock</div>
              <ul className="pv-models" aria-label="Apple models">{CATALOG.apple.sections.filter(m=>m.title!=="Current prices").slice(0,6).map(m=><li key={m.title}>{m.title}</li>)}{CATALOG.apple.sections.filter(m=>m.title!=="Current prices").length>6 && <li className="pv-more">+{CATALOG.apple.sections.filter(m=>m.title!=="Current prices").length-6} more ranges</li>}</ul>
              <p className="pv-prices pv-prices-ask">Prices on request</p>
              <button className="pv-view-btn" onClick={()=>setCatalog({brand:"Apple",key:"apple"})}>View all Apple models</button>
            </div>

            {/* HP */}
            <div className="pv-card">
              <div className="pv-visual">
                <svg aria-hidden="true" width="156" height="102" viewBox="0 0 156 102" fill="none"><defs><linearGradient id="pvHPScr" x1="15" y1="9" x2="141" y2="82" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#001830"/><stop offset="100%" stopColor="#002244"/></linearGradient></defs><rect x="7" y="2" width="142" height="86" rx="7" fill="#2e2e30" stroke="#1e1e20" strokeWidth="1"/><rect x="13" y="7" width="130" height="75" rx="4" fill="#040408"/><rect x="15" y="9" width="126" height="71" rx="3" fill="url(#pvHPScr)"/><rect x="15" y="71" width="126" height="9" fill="rgba(0,0,0,0.5)"/><rect x="21" y="16" width="60" height="3" rx="1.5" fill="rgba(0,150,214,0.9)"/><rect x="21" y="23" width="114" height="2" rx="1" fill="rgba(255,255,255,0.09)"/><rect x="21" y="29" width="88" height="2" rx="1" fill="rgba(255,255,255,0.06)"/><rect x="21" y="38" width="52" height="22" rx="4" fill="rgba(0,150,214,0.08)" stroke="rgba(0,150,214,0.25)" strokeWidth="0.5"/><rect x="80" y="38" width="52" height="22" rx="4" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/><circle cx="78" cy="5" r="1.5" fill="#1a1a1c"/><rect x="7" y="87" width="142" height="2" rx="1" fill="#1e1e20"/><rect x="0" y="88" width="156" height="14" rx="5" fill="#262628" stroke="#1c1c1e" strokeWidth="0.8"/><rect x="60" y="91" width="36" height="9" rx="3" fill="#1e1e20"/></svg>
              </div>
              <div className="pv-badge" style={{background:"rgba(0,150,214,0.15)",color:"var(--brand-hp)",borderColor:"rgba(0,150,214,0.3)"}}>HP</div>
              <div className="pv-label">HP Laptops & Printers</div>
              <div className="pv-sub">EliteBook, ProBook, enterprise hardware</div>
              <ul className="pv-models" aria-label="HP models">{CATALOG.hp.sections.filter(m=>m.title!=="Current prices").slice(0,6).map(m=><li key={m.title}>{m.title}</li>)}{CATALOG.hp.sections.filter(m=>m.title!=="Current prices").length>6 && <li className="pv-more">+{CATALOG.hp.sections.filter(m=>m.title!=="Current prices").length-6} more ranges</li>}</ul>
              <p className="pv-prices pv-prices-ask">Prices on request</p>
              <button className="pv-view-btn" onClick={()=>setCatalog({brand:"HP",key:"hp"})}>View HP models</button>
            </div>

            {/* Dell */}
            <div className="pv-card">
              <div className="pv-visual">
                <svg aria-hidden="true" width="156" height="102" viewBox="0 0 156 102" fill="none"><defs><linearGradient id="pvDellScr" x1="15" y1="9" x2="141" y2="82" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#001020"/><stop offset="100%" stopColor="#001828"/></linearGradient></defs><rect x="7" y="2" width="142" height="86" rx="7" fill="#2e2e30" stroke="#1e1e20" strokeWidth="1"/><rect x="13" y="7" width="130" height="75" rx="4" fill="#040408"/><rect x="15" y="9" width="126" height="71" rx="3" fill="url(#pvDellScr)"/><rect x="15" y="71" width="126" height="9" fill="rgba(0,0,0,0.5)"/><rect x="21" y="16" width="60" height="3" rx="1.5" fill="rgba(0,123,184,0.9)"/><rect x="21" y="23" width="114" height="2" rx="1" fill="rgba(255,255,255,0.09)"/><rect x="21" y="29" width="88" height="2" rx="1" fill="rgba(255,255,255,0.06)"/><rect x="21" y="38" width="52" height="22" rx="4" fill="rgba(0,123,184,0.08)" stroke="rgba(0,123,184,0.25)" strokeWidth="0.5"/><rect x="80" y="38" width="52" height="22" rx="4" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/><circle cx="78" cy="5" r="1.5" fill="#1a1a1c"/><rect x="7" y="87" width="142" height="2" rx="1" fill="#1e1e20"/><rect x="0" y="88" width="156" height="14" rx="5" fill="#262628" stroke="#1c1c1e" strokeWidth="0.8"/><rect x="60" y="91" width="36" height="9" rx="3" fill="#1e1e20"/></svg>
              </div>
              <div className="pv-badge" style={{background:"rgba(0,123,184,0.15)",color:"var(--brand-dell)",borderColor:"rgba(0,123,184,0.3)"}}>Dell</div>
              <div className="pv-label">Dell Laptops & Desktops</div>
              <div className="pv-sub">XPS, Latitude, Inspiron, workstations</div>
              <ul className="pv-models" aria-label="Dell models">{CATALOG.dell.sections.filter(m=>m.title!=="Current prices").slice(0,6).map(m=><li key={m.title}>{m.title}</li>)}{CATALOG.dell.sections.filter(m=>m.title!=="Current prices").length>6 && <li className="pv-more">+{CATALOG.dell.sections.filter(m=>m.title!=="Current prices").length-6} more ranges</li>}</ul>
              <p className="pv-prices pv-prices-ask">Prices on request</p>
              <button className="pv-view-btn" onClick={()=>setCatalog({brand:"Dell",key:"dell"})}>View Dell models</button>
            </div>

            {/* Lenovo */}
            <div className="pv-card">
              <div className="pv-visual">
                <svg aria-hidden="true" width="156" height="102" viewBox="0 0 156 102" fill="none"><defs><linearGradient id="pvLenScr" x1="15" y1="9" x2="141" y2="82" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#1a0000"/><stop offset="100%" stopColor="#220000"/></linearGradient></defs><rect x="7" y="2" width="142" height="86" rx="7" fill="#2e2e30" stroke="#1e1e20" strokeWidth="1"/><rect x="13" y="7" width="130" height="75" rx="4" fill="#040408"/><rect x="15" y="9" width="126" height="71" rx="3" fill="url(#pvLenScr)"/><rect x="15" y="71" width="126" height="9" fill="rgba(0,0,0,0.5)"/><rect x="21" y="16" width="60" height="3" rx="1.5" fill="rgba(230,0,18,0.9)"/><rect x="21" y="23" width="114" height="2" rx="1" fill="rgba(255,255,255,0.09)"/><rect x="21" y="29" width="88" height="2" rx="1" fill="rgba(255,255,255,0.06)"/><rect x="21" y="38" width="52" height="22" rx="4" fill="rgba(230,0,18,0.08)" stroke="rgba(230,0,18,0.25)" strokeWidth="0.5"/><rect x="80" y="38" width="52" height="22" rx="4" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/><circle cx="78" cy="5" r="1.5" fill="#1a1a1c"/><rect x="7" y="87" width="142" height="2" rx="1" fill="#1e1e20"/><rect x="0" y="88" width="156" height="14" rx="5" fill="#262628" stroke="#1c1c1e" strokeWidth="0.8"/><rect x="60" y="91" width="36" height="9" rx="3" fill="#1e1e20"/></svg>
              </div>
              <div className="pv-badge" style={{background:"rgba(230,0,18,0.12)",color:"var(--brand-lenovo)",borderColor:"rgba(230,0,18,0.3)"}}>Lenovo</div>
              <div className="pv-label">Lenovo Laptops & Servers</div>
              <div className="pv-sub">ThinkPad, IdeaPad, server solutions</div>
              <ul className="pv-models" aria-label="Lenovo models">{CATALOG.lenovo.sections.filter(m=>m.title!=="Current prices").slice(0,6).map(m=><li key={m.title}>{m.title}</li>)}{CATALOG.lenovo.sections.filter(m=>m.title!=="Current prices").length>6 && <li className="pv-more">+{CATALOG.lenovo.sections.filter(m=>m.title!=="Current prices").length-6} more ranges</li>}</ul>
              <p className="pv-prices pv-prices-ask">Prices on request</p>
              <button className="pv-view-btn" onClick={()=>setCatalog({brand:"Lenovo",key:"lenovo"})}>View Lenovo models</button>
            </div>
          </div>

          <div className="pv-popular">
            <h3 className="pv-popular-title">Popular models</h3>
            {(["apple","hp","dell","lenovo"] as BrandKey[]).map(key => ({
              key, brand: BRAND_NAME[key],
              names: popularToday(products, key),
            })).filter(g => g.names.length).map(g => (
              <div key={g.key} className="pv-popular-group">
                <div className="pv-popular-brand">{g.brand}</div>
                <ul className="pv-popular-list">
                  {g.names.map(name => {
                    const photo = sheetPhoto(name);
                    return (
                      <li key={name}><button type="button" className={photo ? "has-photo" : undefined} onClick={()=>setCatalog({brand:g.brand,key:g.key})}>{photo && <img src={photo} alt="" width={48} height={36} loading="lazy" decoding="async"/>}<span>{name}</span></button></li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <p className="pv-popular-note">Prices on request. Tap a model to see its specifications and, where listed, its current price.</p>
          </div>
          </>}
        </div>
      </section>
      )}

      {/* ── TEAM ── */}
      {show("team") && (
      <section id="team" className="sec bg-off fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Our Team</div>
          <h2 className="h2">Meet <b>the team.</b></h2>
          <p className="lead">The people behind your repairs, quotations and deliveries.</p>
          <div className="team-grid">
            {TEAM.map(m=>(
              <div key={m.name} className="team-card">
                <img src={m.img} alt={m.name} className="team-img" loading="lazy" decoding="async" onError={e=>{(e.target as HTMLImageElement).style.display="none";const next=((e.target as HTMLImageElement).nextElementSibling as HTMLElement);if(next)next.style.display="flex"}}/>
                <div className="team-placeholder" style={{display:"none"}}>
                  <div className="team-initials">{m.name.split(" ").map(w=>w[0]).slice(0,2).join("")}</div>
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
            <button className="btn-ink" onClick={()=>{goTo("contact","?about=careers");setForm(f=>({...f,service:"Something else",message:"I am interested in joining your team. Please contact me about available positions."}))}}>View Open Positions</button>
          </div>
        </div>
      </section>
      )}

      {/* ── GOOGLE REVIEWS ── */}
      {show("about") && (
      <section className="sec bg-surf fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Google Reviews</div>
          <h2 className="h2">What our clients <b>say about us.</b></h2>
          {/* Summary bar */}
          <div className="reviews-summary">
            <a className="reviews-score" href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="Rated 4.9 on Google. See our Google reviews">4.9</a>
            <div className="reviews-meta">
              <div className="reviews-stars-row">{[1,2,3,4,5].map(i=><span key={i} className="reviews-star-g">★</span>)}</div>
              <div className="reviews-count">21+ verified Google reviews · Eagle Info Solutions, Kampala</div>
            </div>
            <a className="reviews-google-attr" href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="See our reviews on Google">
              <span>Reviews on</span>
              <svg aria-hidden="true" width="58" height="20" viewBox="0 0 58 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <text x="0" y="15" fontFamily="Arial,sans-serif" fontSize="14" fontWeight="700" fill="#4285f4">G</text>
                <text x="10" y="15" fontFamily="Arial,sans-serif" fontSize="14" fontWeight="400" fill="#ea4335">o</text>
                <text x="18" y="15" fontFamily="Arial,sans-serif" fontSize="14" fontWeight="400" fill="#fbbc05">o</text>
                <text x="26" y="15" fontFamily="Arial,sans-serif" fontSize="14" fontWeight="400" fill="#4285f4">g</text>
                <text x="34" y="15" fontFamily="Arial,sans-serif" fontSize="14" fontWeight="400" fill="#34a853">l</text>
                <text x="39" y="15" fontFamily="Arial,sans-serif" fontSize="14" fontWeight="400" fill="#ea4335">e</text>
              </svg>
            </a>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t,i)=>{
              const avatarColors = ["#4285f4","#ea4335","#34a853","#fbbc04"];
              const starCount = ("stars" in t ? t.stars : undefined) ?? 5;
              return (
                <div key={t.name} className="testi-card">
                  <div className="testi-header">
                    <div className="testi-avatar" style={{background:avatarColors[i % avatarColors.length]}}>{t.name.charAt(0).toUpperCase()}</div>
                    <div className="testi-meta">
                      <div className="testi-name">{t.name}</div>
                      <div className="testi-date">{t.role}</div>
                    </div>
                    <svg aria-hidden="true" className="testi-g-logo" width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </div>
                  <div className="testi-stars">
                    {[1,2,3,4,5].map(j=><span key={j} className="testi-star" style={{opacity: j<=starCount ? 1 : 0.2}}>★</span>)}
                    <span style={{fontSize:"11px",fontWeight:500,color:"var(--ink-4)",marginLeft:"6px"}}>{t.org}</span>
                  </div>
                  <p className="testi-quote">"{t.quote}"</p>
                  <a className="testi-verified" href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">
                    <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                    Verified Google Review
                  </a>
                </div>
              );
            })}
          </div>
          {/* Reviewer pills — click to expand */}
          <div style={{marginTop:"32px"}}>
            <div style={{fontSize:"12px",fontWeight:500,color:"var(--ink-4)",marginBottom:"12px",letterSpacing:"0.06em",textTransform:"uppercase",textAlign:"center"}}>Also reviewed by · click to view</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"8px",justifyContent:"center"}}>
              {REVIEWER_DATA.map((r)=>(
                <button key={r.name} onClick={()=>setActiveReviewer(activeReviewer===r.name?null:r.name)} className={`reviewer-pill${activeReviewer===r.name?" active":""}`}>
                  {r.name}
                  <svg aria-hidden="true" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{transform:activeReviewer===r.name?"rotate(90deg)":"rotate(0deg)",transition:"transform 0.2s"}}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              ))}
            </div>
            {/* Expanded card */}
            {activeReviewer && (()=>{
              const r = REVIEWER_DATA.find(x=>x.name===activeReviewer);
              if(!r) return null;
              const colors=["#4285f4","#ea4335","#34a853","#fbbc04","#9c27b0","#ff5722","#00acc1","#43a047"];
              const color=colors[REVIEWER_DATA.indexOf(r)%colors.length];
              return (
                <div className="reviewer-expand">
                  <div className="re-avatar" style={{background:color}}>{r.name.charAt(0).toUpperCase()}</div>
                  <div className="re-body">
                    <div className="re-name">{r.name}</div>
                    <div className="re-meta">{r.meta ? r.meta+" · " : ""}{r.date}</div>
                    <div className="re-stars">{[1,2,3,4,5].map(j=><span key={j} className="re-star" style={{opacity:j<=r.stars?1:0.2}}>★</span>)}</div>
                    {r.text
                      ? <p className="re-text">"{r.text}"</p>
                      : <p className="re-notext">Left a {r.stars}-star rating with no written review yet. Share a few words about your experience!</p>
                    }
                    <a href="https://g.page/r/CWWQ5YM1JfUsEAE/review" target="_blank" rel="noopener noreferrer" className="re-cta">
                      {r.text ? "Update your review on Google" : "Add a written review on Google"}
                      <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </a>
                  </div>
                  <button className="re-close" onClick={()=>setActiveReviewer(null)}>✕</button>
                </div>
              );
            })()}
            <div style={{textAlign:"center",marginTop:"20px"}}>
              <a href="https://g.page/r/CWWQ5YM1JfUsEAE/review" target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:"6px",fontSize:"13px",fontWeight:700,color:"var(--link)",textDecoration:"none"}}>
                Leave a Review on Google
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ── PARTNERS ── */}
      {show("services") && (
      <section className="sec-sm bg-w">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Brands</div>
          <h2 className="h2" style={{marginBottom:"12px"}}>Brands <b>we work with.</b></h2>
          <p className="lead">The computers, software and power backup we supply and support.</p>
          <div className="partners-grid">
            {PARTNERS.map(p=>(
              <div key={p.name} className="partner-card">
                <div className="partner-logo">{p.logo}</div>
                <div className="partner-name">{p.name}</div>
                <div className="partner-desc">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ── PROJECTS ── */}
      {show("projects") && (
      <section id="projects" className="sec bg-off fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Projects & Innovation</div>
          <h2 className="h2">Software <b>we have built.</b></h2>
          <p className="lead">Websites and business apps made by our in-house team.</p>
          <div className="projects-grid">
            {PROJECTS.map(p=>(
              <div key={p.title} className={`proj-card${p.live?" feat":""}`}>
                <span className={`proj-badge tag-${p.live?"live":"dev"}`}>{p.tag}</span>
                <div className="proj-title">{p.title}</div>
                <div className="proj-body">{p.body}</div>
                {p.live
                  ?<a href={p.href} target="_blank" rel="noopener noreferrer" className="proj-link">Visit Platform <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>
                  :<button className="proj-link" onClick={()=>goTo("contact")}>Learn More <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>
                }
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ── INSTITUTIONAL ── */}
      {show("institutional") && (
      <section id="institutional" className="sec inst-section fade-in">
        <div className="wrap">
          <div className="inst-grid">
            <div>
              <div className="sec-label" style={{color:"var(--gold)"}}>
                <span style={{width:"20px",height:"1.5px",background:"var(--gold)",flexShrink:0,display:"block"}}/>
                Bids & Institutional Supply
              </div>
              <h2 className="h2 h2-w">ICT supply for <b>institutions across Uganda.</b></h2>
              <p className="lead lead-w" style={{marginBottom:"16px"}}>Compliant supply of ICT and office equipment, professional installation, and full procurement documentation for government, NGOs, schools, and private sector organisations, including RFQ/RFP/ITB responses and company certifications.</p>
              <div className="inst-actions">
                <a href="/company-profile.html" target="_blank" rel="noopener noreferrer" className="btn-gold" style={{textDecoration:"none",display:"inline-block"}}>View Company Profile</a>
                <button className="btn-ghost-dark" onClick={()=>goTo("contact")}>Request Institutional Support</button>
              </div>
            </div>
            <div className="inst-feats">
              {INST_FEATS.map(f=>(
                <div key={f.title} className="inst-feat">
                  <div className="if-icon"><svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor" fill="none">{f.icon}</svg></div>
                  <div className="if-t">{f.title}</div>
                  <div className="if-b">{f.body}</div>
                </div>
              ))}
            </div>
            <figure className="sec-photo inst-photo">
              <img src="/inst-expo.jpg" alt="An Eagle Info Solutions team member showing a MacBook to a visitor at our exhibition stand" width={960} height={720} loading="lazy" decoding="async"/>
              <figcaption>Our stand at the Tusker Lite Rwenzori Marathon exhibition, August 2025</figcaption>
            </figure>
          </div>
        </div>
      </section>
      )}

      {/* ── INDUSTRIES + DOCS ── */}
      {show("institutional") && (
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
              <a href="/company-profile.html" target="_blank" rel="noopener noreferrer" style={{marginRight:"12px",textDecoration:"none",display:"inline-block"}} className="btn-ink">View Company Profile</a>
              <a href="/Eagle_Info_Solutions_Company_Profile_2026.pdf" download className="btn-ink" style={{marginRight:"12px",textDecoration:"none",display:"inline-block",background:"transparent",border:"1.5px solid var(--ink)",color:"var(--ink)"}}>Download PDF</a>
              <button className="btn-ink" style={{background:"transparent",border:"1.5px solid var(--rule)",color:"var(--ink-3)"}} onClick={()=>goTo("contact")}>Request More</button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ── FAQ ── */}
      {show("faq") && (
      <section id="faq" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="sec-label"><span className="sec-rule"/>Frequently Asked Questions</div>
          <h2 className="h2">Common questions <b>answered.</b></h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:"24px",marginTop:"40px"}}>
            {FAQ.map(({q,a})=><div key={q} style={{background:"var(--off)",padding:"24px",borderRadius:"12px",border:"1px solid var(--rule)"}}><div style={{fontWeight:600,fontSize:"15px",marginBottom:"10px",color:"var(--ink)"}}>{q}</div><div style={{fontSize:"14px",color:"var(--ink-3)",lineHeight:1.7}}>{a}</div></div>)}
          </div>
        </div>
      </section>
      )}

      {show("contact") && (
      <section id="contact" className="sec bg-w fade-in">
        <div className="wrap">
          <div className="contact-grid">
            <div>
              <div className="sec-label"><span className="sec-rule"/>Contact Us</div>
              <h2 className="h2">Get <b>in touch.</b></h2>
              <p className="lead">Ask us about a quotation, a repair, institutional supply or technical help. We respond within 24 hours.</p>
              <div className="contact-facts">
                {([["Phone",<><a href="tel:+256772006344">+256 772 006 344</a>, <a href="tel:+256754006344">+256 754 006 344</a></>],["Email",<a href="mailto:info@eagleinfosolutions.com">info@eagleinfosolutions.com</a>],["Location",<a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Shop L28, 1st Floor, Nalubega Complex, Kampala, Uganda (Opp Watoto Church, Bombo Road)</a>],["Hours","Monday to Saturday · 8:00 AM – 6:00 PM EAT"],["WhatsApp",<a href={waLink("Hello Eagle Info Solutions, I would like to enquire about your services.")} target="_blank" rel="noopener noreferrer">+256 772 006 344</a>],["EagleStays",<a href="https://eaglestays.ug" target="_blank" rel="noopener noreferrer">eaglestays.ug ↗</a>]] as [string, ReactNode][]).map(([l,v])=>(
                  <div key={String(l)} id={l==="Location" ? "Address" : undefined} className="c-row"><div className="c-lbl">{l}</div><div className="c-val">{v}</div></div>
                ))}
              </div>
              <div className="social-row">
                <a href="https://www.linkedin.com/company/104326797/" target="_blank" rel="noopener noreferrer" className="soc" aria-label="LinkedIn">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
                </a>
                <a href="https://www.facebook.com/EagleInfoSolutions" target="_blank" rel="noopener noreferrer" className="soc" aria-label="Facebook">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
                </a>
                <a href="https://www.instagram.com/EagleInfo_UG" target="_blank" rel="noopener noreferrer" className="soc" aria-label="Instagram">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>
                </a>
                <a href="https://www.tiktok.com/@EagleInfo_UG" target="_blank" rel="noopener noreferrer" className="soc" aria-label="TikTok">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.78a4.85 4.85 0 01-1.01-.09z"/></svg>
                </a>
                <a href="https://x.com/Eagleinfo_ug" target="_blank" rel="noopener noreferrer" className="soc" aria-label="X">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M18.9 2H22l-7.2 8.2L23.3 22h-6.6l-5.2-6.8L5.5 22H2.4l7.7-8.8L2 2h6.8l4.7 6.2L18.9 2zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20z"/></svg>
                </a>
                <a href={waLink("Hello Eagle Info Solutions, I would like to enquire about your services.")} target="_blank" rel="noopener noreferrer" className="soc" aria-label="WhatsApp">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM11.498 0C5.147 0 0 5.147 0 11.498c0 2.002.521 3.883 1.43 5.514L.04 23.416l6.573-1.372C8.18 23.009 9.82 23.5 11.498 23.5c6.351 0 11.498-5.147 11.498-11.502C22.996 5.147 17.849 0 11.498 0zm0 21.496c-1.71 0-3.39-.46-4.84-1.33l-.345-.208-3.6.752.765-3.506-.227-.361C2.508 15.27 2 13.426 2 11.498 2 6.245 6.245 2 11.498 2c5.254 0 9.498 4.245 9.498 9.498 0 5.254-4.244 9.498-9.498 9.498z"/></svg>
                </a>
                <a href="mailto:info@eagleinfosolutions.com" className="soc" aria-label="Email">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>
                </a>
              </div>
            </div>
            <div className="form-panel">
              {fState==="done"?(
                <div className="f-done">
                  <div className="f-done-icon"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
                  <div className="f-done-t">Inquiry received.</div>
                  <div className="f-done-b">We will respond within 24 hours. Thank you for contacting Eagle Info Solutions.</div>
                  <button className="f-sub" style={{marginTop:"8px",maxWidth:"260px"}} onClick={()=>{setFState("idle");setForm({name:"",org:"",email:"",phone:"",service:"",message:""});}}>Send Another Message</button>
                </div>
              ):(
                <form onSubmit={send}>
                  <div className="form-title">Send Us a Message</div>
                  <div className="form-sub">Fill in your details and we will respond within 24 hours.</div>
                  <div className="frow">
                    <div className="field"><label className="f-lbl" htmlFor="f-name">Full Name *</label><input id="f-name" type="text" className="f-inp" placeholder="Your full name" autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
                    <div className="field"><label className="f-lbl" htmlFor="f-org">Organisation</label><input id="f-org" type="text" className="f-inp" placeholder="Company or institution" autoComplete="organization" value={form.org} onChange={e=>setForm({...form,org:e.target.value})}/></div>
                  </div>
                  <div className="frow">
                    <div className="field"><label className="f-lbl" htmlFor="f-email">Email Address *</label><input id="f-email" type="email" className="f-inp" placeholder="your@email.com" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
                    <div className="field"><label className="f-lbl" htmlFor="f-phone">Phone / WhatsApp</label><input id="f-phone" type="tel" className="f-inp" placeholder="+256 …" autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
                  </div>
                  <div className="field"><label className="f-lbl" htmlFor="f-service">What do you need help with?</label>
                    <select id="f-service" className="f-inp" value={form.service} onChange={e=>setForm({...form,service:e.target.value})}>
                      <option value="">Choose one</option>
                      {FORM_SERVICES.map(s=><option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div role="status">
                    {form.service===FORM_SERVICES[0] && (
                      <div className="f-note">
                        <div><strong>Book your repair online.</strong> It's the quickest way, and you can track it too. Just have a question? Write to us below.</div>
                        <a href={REPAIR_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="btn-ink">Book a repair</a>
                      </div>
                    )}
                  </div>
                  <div className="field"><label className="f-lbl" htmlFor="f-message">Message *</label><textarea id="f-message" className="f-inp" placeholder="Describe your requirement in as much detail as possible…" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} required/></div>
                  {fError && <div className="f-error" role="alert">{fError}</div>}
                  <button type="submit" className="f-sub" disabled={fState==="sending"}>{fState==="sending"?"Sending…":"Send Message"}</button>
                </form>
              )}
            </div>
          </div>
          <div className="contact-find">
            <figure className="sec-photo contact-photo">
              <img src="/contact-shop.jpg" alt="The gold Eagle Info Solutions sign above our shop counter" width={640} height={400} loading="lazy" decoding="async"/>
              <figcaption>Our sign above the shop counter</figcaption>
            </figure>
            <div className="find-card">
              <div className="sec-label"><span className="sec-rule"/>Find Us</div>
              <h3 className="find-title">Shop L28, 1st Floor, Nalubega Complex</h3>
              <p className="find-body">Bombo Road, Kampala, opposite Watoto Church. Look for the gold Eagle Info Solutions sign above our counter.</p>
              <p className="find-hours">Monday to Saturday · 8:00 AM – 6:00 PM EAT</p>
              <div className="find-actions">
                <a className="btn-gold" href={MAPS_URL} target="_blank" rel="noopener noreferrer" style={{textDecoration:"none",display:"inline-block"}}>Open in Google Maps</a>
                <a className="find-call" href="tel:+256772006344">Call +256 772 006 344</a>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      </main>

      {/* ── PRODUCT CATALOG OVERLAY ── */}
      {catalog && <CatalogOverlay catalog={catalog} onClose={()=>setCatalog(null)} priced={products}/>}


      {/* ── FOOTER ── */}
      <footer className="footer">
        <img src="/Eagle Logo Black.png" className="footer-watermark" alt="" aria-hidden="true"/>
        <div className="footer-top">
          <div>
            <div className="f-name">Eagle Info Solutions SMC Limited</div>
            <div className="f-desc">Delivering innovative IT solutions and services to power your business growth and digital transformation across Uganda.</div>
            <div className="f-detail">
              <div><a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Shop L28, 1st Floor, Nalubega Complex, Kampala, Uganda (Opp Watoto Church, Bombo Road)</a></div>
              <div><a href="tel:+256772006344">+256 772 006 344</a>, <a href="tel:+256754006344">+256 754 006 344</a></div>
              <div><a href="mailto:info@eagleinfosolutions.com">info@eagleinfosolutions.com</a></div>
            </div>
          </div>
          <div>
            <div className="f-col-h">Services</div>
            <div className="f-links">
              {["Device Sales","Apple & Windows Repairs","ICT Support","Networking","Power Solutions","Software Licensing"].map(s=>(
                <button key={s} className="f-lnk" onClick={()=>goTo("services")}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="f-col-h">Company</div>
            <div className="f-links">
              <button className="f-lnk" onClick={()=>goTo("about")}>About Us</button>
              <button className="f-lnk" onClick={()=>goTo("team")}>Our Team</button>
              <button className="f-lnk" onClick={()=>goTo("projects")}>Projects</button>
              <button className="f-lnk" onClick={()=>goTo("institutional")}>Institutional Supply</button>
              <button className="f-lnk" onClick={()=>goTo("documents")}>Company Profile</button>
              <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className="f-lnk">Privacy Policy</a>
              <a href="/data-deletion.html" target="_blank" rel="noopener noreferrer" className="f-lnk">User Data Deletion</a>
              <a href="/terms.html" target="_blank" rel="noopener noreferrer" className="f-lnk">Terms of Service</a>
              <a href="/contact?about=careers" onClick={(e)=>{onNavClick(e,"contact");setForm(f=>({...f,...CAREERS}))}} className="f-lnk">Careers</a>
            </div>
          </div>
          <div>
            <div className="f-col-h">Connect</div>
            <div className="f-links">
              <a href="tel:+256772006344" className="f-lnk">+256 772 006 344</a>
              <a href="tel:+256754006344" className="f-lnk">+256 754 006 344</a>
              <a href="mailto:info@eagleinfosolutions.com" className="f-lnk">Email Us</a>
              <a href={waLink("Hello Eagle Info Solutions, I would like to enquire about your services.")} target="_blank" rel="noopener noreferrer" className="f-lnk">WhatsApp</a>
              <a href="https://www.linkedin.com/company/104326797/" target="_blank" rel="noopener noreferrer" className="f-lnk">LinkedIn</a>
              <a href="https://www.facebook.com/EagleInfoSolutions" target="_blank" rel="noopener noreferrer" className="f-lnk">Facebook</a>
              <a href="https://www.instagram.com/EagleInfo_UG" target="_blank" rel="noopener noreferrer" className="f-lnk">Instagram</a>
              <a href="https://www.tiktok.com/@EagleInfo_UG" target="_blank" rel="noopener noreferrer" className="f-lnk">TikTok</a>
              <a href="https://x.com/Eagleinfo_ug" target="_blank" rel="noopener noreferrer" className="f-lnk">X</a>
              <a href="https://eaglestays.ug" target="_blank" rel="noopener noreferrer" className="f-lnk">EagleStays.ug ↗</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="f-copy">System built by Almeida @ 2026 all rights reserved</span>
          <span className="f-sister">A sister initiative: <a href="https://eaglestays.ug" target="_blank" rel="noopener noreferrer">EagleStays.ug</a></span>
        </div>
      </footer>

      {/* ── COOKIE NOTICE ── */}
      {!cookieAccepted && (
        <div style={{position:"fixed",bottom:0,left:0,right:0,zIndex:9999,background:"var(--dark)",borderTop:"1px solid rgba(201,162,39,0.2)",padding:"16px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"16px",flexWrap:"wrap"}}>
          <p style={{fontSize:"13px",color:"rgba(255,255,255,0.6)",margin:0,flex:1,minWidth:"260px"}}>
            We use essential cookies to ensure this site works. By continuing, you agree to our use of cookies. <a href="/company-profile.html" style={{color:"var(--gold)",textDecoration:"none"}}>Learn more ↗</a>
          </p>
          <div style={{display:"flex",gap:"10px",flexShrink:0}}>
            <button onClick={()=>{localStorage.setItem("eis_cookie","1");setCookieAccepted(true);}} style={{background:"var(--gold)",color:"var(--dark)",border:"none",borderRadius:"8px",padding:"9px 20px",fontSize:"13px",fontWeight:700,cursor:"pointer",fontFamily:"'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"}}>Accept</button>
            <button onClick={()=>{localStorage.setItem("eis_cookie","1");setCookieAccepted(true);}} style={{background:"transparent",color:"rgba(255,255,255,0.4)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:"8px",padding:"9px 16px",fontSize:"13px",cursor:"pointer",fontFamily:"'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"}}>Dismiss</button>
          </div>
        </div>
      )}

      {/* ── SCROLL TO TOP ── */}
      <button
        className={`top-float${showTop&&!catalog?" visible":""}`}
        onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}
        aria-label="Scroll to top"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"/></svg>
      </button>

      {/* ── FLOATING WHATSAPP ── */}
      {!catalog && <a
        href={waLink("Hello Eagle Info Solutions, I would like to enquire about your services.")}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float"
        aria-label="Chat on WhatsApp"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="#fff">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM11.498 0C5.147 0 0 5.147 0 11.498c0 2.002.521 3.883 1.43 5.514L.04 23.416l6.573-1.372C8.18 23.009 9.82 23.5 11.498 23.5c6.351 0 11.498-5.147 11.498-11.502C22.996 5.147 17.849 0 11.498 0zm0 21.496c-1.71 0-3.39-.46-4.84-1.33l-.345-.208-3.6.752.765-3.506-.227-.361C2.508 15.27 2 13.426 2 11.498 2 6.245 6.245 2 11.498 2c5.254 0 9.498 4.245 9.498 9.498 0 5.254-4.244 9.498-9.498 9.498z"/>
        </svg>
      </a>}
    </>
  );
}
