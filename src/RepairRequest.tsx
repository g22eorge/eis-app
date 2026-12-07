import { useState, useEffect, type ReactNode, type CSSProperties } from "react";

/* ─── TYPES ────────────────────────────────────────────────────────────────── */

type HandoverMethod = "self_dropoff" | "send_with_delivery_person" | "request_pickup" | "";

interface DeviceEntry {
  device_type: string;       // API enum e.g. "PHONE_IPHONE"
  device_type_label: string; // Display label e.g. "iPhone"
  brand: string;
  model: string;
  problem_description: string;
}

interface RepairFormData {
  // Step 1 — Client
  customer_name: string;
  phone: string;
  email: string;
  preferred_contact_method: string;
  // Step 2 — Device
  device_type: string;
  brand: string;
  model: string;
  serial_number: string;
  // Step 3 — Problem
  problem_description: string;
  // Step 4 — Handover
  handover_method: HandoverMethod;
  // Drop-off
  preferred_dropoff_date: string;
  preferred_dropoff_time: string;
  dropoff_notes: string;
  // Delivery person
  delivery_person_name: string;
  delivery_person_phone: string;
  delivery_company: string;
  dispatch_date: string;
  expected_arrival_time: string;
  delivery_tracking_reference: string;
  delivery_fee_responsibility: string;
  delivery_notes: string;
  // Pickup
  pickup_address: string;
  pickup_landmark: string;
  preferred_pickup_date: string;
  preferred_pickup_time: string;
  alternate_contact_person: string;
  alternate_contact_phone: string;
  pickup_notes: string;
}

type FieldErrors = Partial<Record<keyof RepairFormData | "submit", string>>;

const EMPTY: RepairFormData = {
  customer_name: "", phone: "", email: "", preferred_contact_method: "whatsapp",
  device_type: "", brand: "", model: "", serial_number: "",
  problem_description: "",
  handover_method: "",
  preferred_dropoff_date: "", preferred_dropoff_time: "", dropoff_notes: "",
  delivery_person_name: "", delivery_person_phone: "", delivery_company: "",
  dispatch_date: "", expected_arrival_time: "", delivery_tracking_reference: "",
  delivery_fee_responsibility: "customer", delivery_notes: "",
  pickup_address: "", pickup_landmark: "", preferred_pickup_date: "",
  preferred_pickup_time: "", alternate_contact_person: "", alternate_contact_phone: "",
  pickup_notes: "",
};

const DEVICE_TYPES = [
  "MacBook Air", "MacBook Pro", "iMac", "Mac mini", "Mac Studio", "Mac Pro",
  "iPhone", "iPad", "AirPods",
  "Android Phone",
  "Windows Laptop", "Windows Desktop / All-in-One",
  "Printer", "Other",
];
const DEVICE_TYPE_MAP: Record<string, string> = {
  "MacBook Air": "MAC",
  "MacBook Pro": "MAC",
  "iMac": "MAC",
  "Mac mini": "MAC",
  "Mac Studio": "MAC",
  "Mac Pro": "MAC",
  "iPhone": "PHONE_IPHONE",
  "iPad": "TABLET",
  "AirPods": "OTHER",
  "Android Phone": "PHONE_ANDROID",
  "Windows Laptop": "WINDOWS_PC",
  "Windows Desktop / All-in-One": "WINDOWS_PC",
  "Printer": "OTHER",
  "Other": "OTHER",
};
const BRANDS = ["Apple", "Dell", "HP", "Lenovo", "Acer", "Asus", "Samsung", "Huawei", "MSI", "Other"];
const STEPS = ["Your Details", "Your Device", "Device Handover"];
const GOLD = "var(--gold)";
const INK = "var(--ink)";
const INK3 = "var(--ink-3)";
const DARK = "var(--dark)";
const WHITE = "var(--white)";
const SURFACE = "var(--surface)";
const RULE = "var(--rule)";

/* ─── SHARED FIELD COMPONENTS ──────────────────────────────────────────────── */

function Field({ label, error, helper, children, required }: {
  label: string; error?: string; helper?: string; children: ReactNode; required?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      <label style={{ fontSize: "12px", fontWeight: 600, color: error ? "var(--error)" : INK3, letterSpacing: "0.02em" }}>
        {label}{required && <span style={{ color: GOLD, marginLeft: "3px" }}>*</span>}
      </label>
      {children}
      {helper && !error && <div style={{ fontSize: "11px", color: "var(--muted)", lineHeight: 1.5 }}>{helper}</div>}
      {error && <div style={{ fontSize: "11px", color: "var(--error)", display: "flex", alignItems: "center", gap: "4px" }}>
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        {error}
      </div>}
    </div>
  );
}

const inputStyle = (err?: string): CSSProperties => ({
  width: "100%", padding: "11px 14px", fontSize: "14px", fontFamily: "'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
  border: `1.5px solid ${err ? "var(--error-line)" : RULE}`, borderRadius: "10px",
  background: err ? "var(--error-bg)" : WHITE, color: INK,
  transition: "border-color 0.15s", boxSizing: "border-box",
});

function Inp({ id, type = "text", placeholder, value, onChange, error, autoComplete }: {
  id: string; type?: string; placeholder?: string; value: string;
  onChange: (v: string) => void; error?: string; autoComplete?: string;
}) {
  return (
    <input
      id={id} type={type} placeholder={placeholder} value={value} autoComplete={autoComplete}
      onChange={e => onChange(e.target.value)}
      style={inputStyle(error)}
      onFocus={e => { e.currentTarget.style.borderColor = GOLD; }}
      onBlur={e => { e.currentTarget.style.borderColor = error ? "var(--error-line)" : RULE; }}
    />
  );
}

function Sel({ id, value, onChange, error, children }: {
  id: string; value: string; onChange: (v: string) => void; error?: string; children: ReactNode;
}) {
  return (
    <select id={id} value={value} onChange={e => onChange(e.target.value)} style={{ ...inputStyle(error), cursor: "pointer" }}>
      {children}
    </select>
  );
}

function Txt({ id, placeholder, value, onChange, error, rows = 4 }: {
  id: string; placeholder?: string; value: string;
  onChange: (v: string) => void; error?: string; rows?: number;
}) {
  return (
    <textarea
      id={id} placeholder={placeholder} value={value} rows={rows}
      onChange={e => onChange(e.target.value)}
      style={{ ...inputStyle(error), resize: "vertical", lineHeight: 1.65 }}
      onFocus={e => { e.currentTarget.style.borderColor = GOLD; }}
      onBlur={e => { e.currentTarget.style.borderColor = error ? "var(--error-line)" : RULE; }}
    />
  );
}

function RadioCard({ selected, onSelect, title, sub, icon }: {
  value: string; selected: boolean; onSelect: () => void;
  title: string; sub: string; icon: ReactNode;
}) {
  return (
    <button type="button" onClick={onSelect} style={{
      display: "flex", alignItems: "flex-start", gap: "14px", padding: "18px 20px",
      border: `2px solid ${selected ? GOLD : RULE}`, borderRadius: "14px",
      background: selected ? "rgba(201,162,39,0.04)" : WHITE,
      cursor: "pointer", textAlign: "left", width: "100%", transition: "all 0.15s",
      fontFamily: "'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
    }}>
      <div style={{
        width: "40px", height: "40px", borderRadius: "50%", flexShrink: 0,
        background: selected ? "rgba(201,162,39,0.12)" : SURFACE,
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "background 0.15s",
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: "14px", fontWeight: 700, color: selected ? INK : INK3, marginBottom: "3px" }}>{title}</div>
        <div style={{ fontSize: "12px", color: INK3, lineHeight: 1.5 }}>{sub}</div>
      </div>
      <div style={{ marginLeft: "auto", marginTop: "2px", flexShrink: 0 }}>
        <div style={{
          width: "18px", height: "18px", borderRadius: "50%",
          border: `2px solid ${selected ? GOLD : "var(--line-soft)"}`,
          background: selected ? GOLD : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
        }}>
          {selected && <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10"><path d="M2 5l2 2 4-4" style={{stroke:WHITE}} strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>}
        </div>
      </div>
    </button>
  );
}

function SectionDivider({ title }: { title: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "4px 0" }}>
      <div style={{ width: "20px", height: "1px", background: GOLD }} />
      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: GOLD }}>{title}</div>
    </div>
  );
}

/* ─── MAIN OVERLAY ─────────────────────────────────────────────────────────── */

export function RepairRequestOverlay({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<RepairFormData>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ request_numbers: string[]; message: string } | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [devices, setDevices] = useState<DeviceEntry[]>([]);
  const [reviewMode, setReviewMode] = useState(false);
  const [agreedToServiceTerms, setAgreedToServiceTerms] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const set = (k: keyof RepairFormData) => (v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined, submit: undefined }));
  };

  const err = (k: keyof RepairFormData) => errors[k];

  /* ── Validation ── */
  const validate = (s: number): boolean => {
    const e: FieldErrors = {};
    if (s === 0) {
      if (!form.customer_name.trim()) e.customer_name = "Full name is required";
      if (!form.phone.trim()) e.phone = "Phone number is required";
      else if (!/^\+?[\d\s\-(). ]{7,20}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number";
      if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address";
    }
    if (s === 1) {
      if (!form.device_type) e.device_type = "Select a device type";
      if (!form.brand) e.brand = "Select a brand";
      if (!form.model.trim()) e.model = "Enter the device model";
      if (!form.problem_description.trim()) e.problem_description = "Please describe the problem";
      else if (form.problem_description.trim().length < 20) e.problem_description = "Please provide a bit more detail — minimum 20 characters";
    }
    if (s === 2) {
      if (!form.handover_method) e.handover_method = "Please choose how your device will reach us";
      if (form.handover_method === "self_dropoff") {
        if (!form.preferred_dropoff_date) e.preferred_dropoff_date = "Select a preferred drop-off date";
        if (!form.preferred_dropoff_time) e.preferred_dropoff_time = "Select a preferred time";
      }
      if (form.handover_method === "send_with_delivery_person") {
        if (!form.delivery_person_name.trim()) e.delivery_person_name = "Delivery person name is required";
        if (!form.delivery_person_phone.trim()) e.delivery_person_phone = "Delivery person phone is required";
        if (!form.dispatch_date) e.dispatch_date = "Dispatch date is required";
      }
      if (form.handover_method === "request_pickup") {
        if (!form.pickup_address.trim()) e.pickup_address = "Pickup address is required";
        if (!form.preferred_pickup_date) e.preferred_pickup_date = "Preferred pickup date is required";
        if (!form.preferred_pickup_time) e.preferred_pickup_time = "Preferred pickup time is required";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const clearDeviceFields = () => setForm(f => ({ ...f, device_type: "", brand: "", model: "", serial_number: "", problem_description: "" }));

  const saveCurrentDevice = () => {
    setDevices(d => [...d, {
      device_type: DEVICE_TYPE_MAP[form.device_type] ?? form.device_type,
      device_type_label: form.device_type,
      brand: form.brand,
      model: form.model.trim(),
      problem_description: form.problem_description.trim(),
    }]);
  };

  const removeDevice = (i: number) => setDevices(d => d.filter((_, idx) => idx !== i));

  const next = () => {
    if (!validate(step)) return;
    if (step === 1) {
      saveCurrentDevice();
      clearDeviceFields();
      setErrors({});
      setReviewMode(true);
      return;
    }
    setStep(s => s + 1);
  };

  const addAnotherDevice = () => {
    setReviewMode(false);
    setStep(1);
  };

  const continueToHandover = () => {
    setReviewMode(false);
    setStep(2);
  };

  const back = () => {
    if (step === 2) {
      // Going back from Handover returns to the device review panel
      setReviewMode(true);
      setStep(1);
      return;
    }
    if (reviewMode) {
      // Restore the last saved device into the form and go back to device step
      const last = devices[devices.length - 1];
      if (last) {
        setDevices(d => d.slice(0, -1));
        setForm(f => ({ ...f, device_type: last.device_type_label, brand: last.brand, model: last.model, problem_description: last.problem_description }));
      }
      setReviewMode(false);
      setStep(1);
      return;
    }
    setStep(s => s - 1);
  };

  /* ── Submit to MRMS ── */
  const submit = async () => {
    if (!validate(2)) return;
    setSubmitting(true);

    const apiBase = import.meta.env.VITE_MRMS_API_BASE_URL;
    if (!apiBase) {
      setErrors({ submit: "Service temporarily unavailable. Please contact us on WhatsApp: +256 772 006 344" });
      setSubmitting(false);
      return;
    }

    const payload: Record<string, unknown> = {
      _hp: honeypot,
      customer_name: form.customer_name.trim(),
      phone: form.phone.trim(),
      preferred_contact_method: form.preferred_contact_method,
      handover_method: form.handover_method,
    };
    if (form.email.trim()) payload.email = form.email.trim();

    if (devices.length > 1) {
      payload.devices = devices.map(d => ({ device_type: d.device_type, brand: d.brand, model: d.model, problem_description: d.problem_description }));
    } else {
      const d = devices[0];
      payload.device_type = d.device_type;
      payload.brand = d.brand;
      payload.model = d.model;
      payload.problem_description = d.problem_description;
    }

    if (form.handover_method === "self_dropoff") {
      payload.preferred_dropoff_date = form.preferred_dropoff_date;
      payload.preferred_dropoff_time = form.preferred_dropoff_time;
      if (form.dropoff_notes.trim()) payload.dropoff_notes = form.dropoff_notes.trim();
    }
    if (form.handover_method === "send_with_delivery_person") {
      payload.delivery_person_name = form.delivery_person_name.trim();
      payload.delivery_person_phone = form.delivery_person_phone.trim();
      if (form.delivery_company.trim()) payload.delivery_company = form.delivery_company.trim();
      payload.dispatch_date = form.dispatch_date;
      payload.delivery_fee_responsibility = form.delivery_fee_responsibility;
      if (form.expected_arrival_time) payload.expected_arrival_time = form.expected_arrival_time;
      if (form.delivery_tracking_reference.trim()) payload.delivery_tracking_reference = form.delivery_tracking_reference.trim();
      if (form.delivery_notes.trim()) payload.delivery_notes = form.delivery_notes.trim();
    }
    if (form.handover_method === "request_pickup") {
      payload.pickup_address = form.pickup_address.trim();
      payload.preferred_pickup_date = form.preferred_pickup_date;
      payload.preferred_pickup_time = form.preferred_pickup_time;
      if (form.pickup_landmark.trim()) payload.pickup_landmark = form.pickup_landmark.trim();
      if (form.alternate_contact_person.trim()) payload.alternate_contact_person = form.alternate_contact_person.trim();
      if (form.alternate_contact_phone.trim()) payload.alternate_contact_phone = form.alternate_contact_phone.trim();
      if (form.pickup_notes.trim()) payload.pickup_notes = form.pickup_notes.trim();
    }

    try {
      const res = await fetch(`${apiBase}/api/repair-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        const nums: string[] = data.request_numbers ?? (data.request_number ? [data.request_number] : [`REQ-${Date.now()}`]);
        setSuccess({ request_numbers: nums, message: data.message || "Your repair request has been submitted." });
      } else {
        const msg = (Array.isArray(data?.errors) ? (data.errors as string[]).join(", ") : null)
          || data?.error
          || data?.message
          || "Submission failed. Please try again or contact us directly.";
        setErrors({ submit: msg });
      }
    } catch {
      setErrors({ submit: "Network error. Please check your connection and try again, or reach us on WhatsApp." });
    } finally {
      setSubmitting(false);
    }
  };

  /* ── RENDER ── */
  return (
    <>
      <style>{`
        .rr-overlay a:focus-visible,.rr-overlay button:focus-visible,.rr-overlay input:focus-visible,.rr-overlay select:focus-visible,.rr-overlay textarea:focus-visible{outline:3px solid var(--gold);outline-offset:2px;box-shadow:0 0 0 2px var(--ink);transition:none}
        .rr-overlay button:not(:disabled):active{transform:scale(0.98)}
        .rr-overlay button:disabled,.rr-overlay input:disabled,.rr-overlay select:disabled,.rr-overlay textarea:disabled{opacity:0.55;cursor:not-allowed}
        .rr-overlay{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;background:var(--white)}
        .rr-header{background:${DARK};padding:20px 32px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
        .rr-close{background:rgba(255,255,255,0.08);border:none;border-radius:8px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background 0.15s;color:#fff}
        .rr-close:hover{background:rgba(255,255,255,0.15)}
        .rr-body{flex:1;overflow-y:auto;padding:0 0 40px}
        .rr-step-bar{background:${SURFACE};border-bottom:1px solid ${RULE};padding:0 32px}
        .rr-steps{display:flex;gap:0;max-width:640px;margin:0 auto}
        .rr-step{flex:1;padding:14px 8px;text-align:center;font-size:11px;font-weight:600;color:#aaa;border-bottom:2px solid transparent;cursor:default;transition:color 0.2s,background-color 0.2s,border-color 0.2s,box-shadow 0.2s,transform 0.2s,opacity 0.2s;white-space:nowrap}
        .rr-step.done{color:${GOLD};border-color:${GOLD}}
        .rr-step.active{color:${INK};border-color:${INK};font-weight:700}
        .rr-content{max-width:640px;margin:0 auto;padding:36px 32px}
        .rr-grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
        .rr-footer{border-top:1px solid ${RULE};padding:20px 32px;display:flex;gap:12px;justify-content:flex-end;background:#fff;position:sticky;bottom:0}
        .rr-btn-back{background:transparent;border:1.5px solid ${RULE};border-radius:10px;padding:12px 24px;font-size:14px;font-weight:600;color:${INK3};cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s}
        .rr-btn-back:hover{border-color:#aaa;color:${INK}}
        .rr-btn-next{background:${INK};border:none;border-radius:10px;padding:12px 32px;font-size:14px;font-weight:700;color:#fff;cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;display:flex;align-items:center;gap:8px}
        .rr-btn-next:hover{background:#222}
        .rr-btn-next:disabled{opacity:0.5;cursor:not-allowed}
        .rr-btn-submit{background:${GOLD};border:none;border-radius:10px;padding:12px 32px;font-size:14px;font-weight:700;color:${DARK};cursor:pointer;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;transition:color 0.15s,background-color 0.15s,border-color 0.15s,box-shadow 0.15s,transform 0.15s,opacity 0.15s;display:flex;align-items:center;gap:8px}
        .rr-btn-submit:hover{background:#b8911f}
        .rr-btn-submit:disabled{opacity:0.6;cursor:not-allowed}
        .rr-err-box{background:#fff5f5;border:1px solid #fca5a5;border-radius:10px;padding:14px 16px;font-size:13px;color:#b91c1c;display:flex;gap:10px;align-items:flex-start;margin-bottom:4px}
        .rr-handover-label{font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${GOLD};margin-bottom:8px}
        .rr-conditional{background:${SURFACE};border-radius:14px;padding:24px;margin-top:4px;display:flex;flex-direction:column;gap:16px}
        .rr-info-note{background:rgba(201,162,39,0.07);border-left:3px solid ${GOLD};border-radius:0 8px 8px 0;padding:12px 16px;font-size:12px;color:${INK3};line-height:1.6}
        @media(max-width:600px){
          .rr-header{padding:16px 20px}
          .rr-content{padding:24px 20px}
          .rr-footer{padding:16px 20px}
          .rr-grid2{grid-template-columns:1fr}
          .rr-step{font-size:10px;padding:12px 4px}
          .rr-step-bar{padding:0 12px}
        }
      `}</style>

      <div className="rr-overlay" role="dialog" aria-modal="true" aria-label="Repair Request">

        {/* Header */}
        <div className="rr-header">
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(201,162,39,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" style={{stroke:GOLD}} strokeWidth="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>
            </div>
            <div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--white)", letterSpacing: "-0.01em" }}>Request a Repair</div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", marginTop: "1px" }}>Eagle Info Solutions · ACMT-Certified Technicians</div>
            </div>
          </div>
          <button className="rr-close" onClick={onClose} aria-label="Close">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Success State */}
        {success ? (
          <div className="rr-body">
            <div style={{ maxWidth: "520px", margin: "60px auto", padding: "0 32px", textAlign: "center" }}>
              <div style={{ width: "72px", height: "72px", borderRadius: "50%", background: "rgba(201,162,39,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", border: "2px solid rgba(201,162,39,0.2)" }}>
                <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" style={{stroke:GOLD}} strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
              </div>
              <div style={{ fontSize: "26px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK, marginBottom: "8px", letterSpacing: "-0.02em" }}>Request received.</div>
              <p style={{ fontSize: "15px", color: INK3, lineHeight: 1.7, marginBottom: "32px" }}>
                {success.message}
              </p>
              <div style={{ background: SURFACE, border: "1px solid rgba(201,162,39,0.25)", borderRadius: "16px", padding: "24px", marginBottom: "32px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: GOLD, marginBottom: "8px" }}>
                  {success.request_numbers.length > 1 ? "Your Request References" : "Your Request Reference"}
                </div>
                {success.request_numbers.length > 1 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {success.request_numbers.map((num, i) => (
                      <div key={num} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ fontSize: "11px", color: INK3, minWidth: "60px" }}>Device {i + 1}</span>
                        <span style={{ fontSize: "20px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK }}>{num}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: "28px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK, letterSpacing: "-0.01em" }}>{success.request_numbers[0]}</div>
                )}
                <div style={{ fontSize: "12px", color: INK3, marginTop: "6px" }}>Keep these references for follow-up enquiries</div>
              </div>
              <div className="rr-info-note" style={{ textAlign: "left", marginBottom: "28px" }}>
                <strong>What happens next:</strong> Submit request → WhatsApp confirmation → Intake review → Device handover → Diagnosis → Quotation → Repair updates
              </div>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <a href={`https://api.whatsapp.com/send/?phone=256772006344&text=${encodeURIComponent(`Hello Eagle Info Solutions,\n\nI submitted a repair request. Reference: ${success.request_numbers.join(", ")}\n\nPlease assist. Thank you.`)}`}
                  target="_blank" rel="noopener noreferrer"
                  style={{ background: "var(--whatsapp)", color: "var(--white)", border: "none", borderRadius: "10px", padding: "12px 24px", fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM11.498 0C5.147 0 0 5.147 0 11.498c0 2.002.521 3.883 1.43 5.514L.04 23.416l6.573-1.372C8.18 23.009 9.82 23.5 11.498 23.5c6.351 0 11.498-5.147 11.498-11.502C22.996 5.147 17.849 0 11.498 0z"/></svg>
                  WhatsApp Us
                </a>
                <a href="https://eagleinfosolutions.com#contact" target="_blank" rel="noopener noreferrer"
                  style={{ background: SURFACE, border: `1.5px solid ${RULE}`, borderRadius: "10px", padding: "12px 24px", fontSize: "14px", fontWeight: 600, color: INK, cursor: "pointer", fontFamily: "'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" style={{stroke:INK3}} strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
                  Contact Page
                </a>
                <button onClick={() => { setSuccess(null); setForm(EMPTY); setStep(0); setDevices([]); setReviewMode(false); }}
                  style={{ background: "transparent", border: `1.5px solid ${RULE}`, borderRadius: "10px", padding: "12px 24px", fontSize: "14px", fontWeight: 600, color: INK3, cursor: "pointer", fontFamily: "'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
                  Submit Another Request
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Step bar */}
            <div className="rr-step-bar">
              <div className="rr-steps">
                {STEPS.map((s, i) => {
                  const done = reviewMode ? i <= 1 : i < step;
                  const active = !reviewMode && i === step;
                  const label = i === 1 && devices.length > 0 ? `Device${devices.length > 1 ? `s (${devices.length})` : ""}` : s;
                  return (
                    <div key={s} className={`rr-step${done ? " done" : active ? " active" : ""}`}>
                      {done ? "✓ " : `${i + 1}. `}{label}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Form body */}
            <div className="rr-body">
              <div className="rr-content">

                {/* ── STEP 1: Your Details ── */}
                {step === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    {/* Honeypot — hidden from real users, bots fill it */}
                    <input
                      type="text"
                      name="website"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0, pointerEvents: "none" }}
                    />
                    <div>
                      <div style={{ fontSize: "22px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK, marginBottom: "6px" }}>Your Details</div>
                      <p style={{ fontSize: "13px", color: INK3, margin: 0 }}>We'll use this to send you a confirmation and keep you updated on your repair.</p>
                    </div>
                    <Field label="Full Name" required error={err("customer_name")}>
                      <Inp id="r-name" placeholder="Your full name" value={form.customer_name} onChange={set("customer_name")} error={err("customer_name")} autoComplete="name" />
                    </Field>
                    <Field label="Phone / WhatsApp" required error={err("phone")} helper="We'll send your repair confirmation to this number via WhatsApp">
                      <Inp id="r-phone" type="tel" placeholder="+256 772 000 000" value={form.phone} onChange={set("phone")} error={err("phone")} autoComplete="tel" />
                    </Field>
                    <Field label="Email Address" error={err("email")} helper="Optional — if you prefer email updates">
                      <Inp id="r-email" type="email" placeholder="your@email.com" value={form.email} onChange={set("email")} error={err("email")} autoComplete="email" />
                    </Field>
                    <Field label="Preferred Contact Method" required>
                      <Sel id="r-contact" value={form.preferred_contact_method} onChange={set("preferred_contact_method")}>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="call">Phone Call</option>
                        <option value="email">Email</option>
                      </Sel>
                    </Field>
                    <div className="rr-info-note">
                      You will receive a WhatsApp confirmation after submission. Please ensure your number is active on WhatsApp.
                    </div>
                  </div>
                )}

                {/* ── REVIEW: Devices added ── */}
                {reviewMode && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <div>
                      <div style={{ fontSize: "22px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK, marginBottom: "6px" }}>Devices Added</div>
                      <p style={{ fontSize: "13px", color: INK3, margin: 0 }}>Review the devices below. Add more or continue to handover details.</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {devices.map((d, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "16px 18px", border: `1.5px solid ${RULE}`, borderRadius: "14px", background: WHITE }}>
                          <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(201,162,39,0.1)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: GOLD }}>{i + 1}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: "14px", fontWeight: 700, color: INK }}>{d.device_type_label}: {d.brand} {d.model}</div>
                            <div style={{ fontSize: "12px", color: INK3, marginTop: "3px", lineHeight: 1.5 }}>{d.problem_description.length > 80 ? d.problem_description.slice(0, 80) + "…" : d.problem_description}</div>
                          </div>
                          {devices.length > 1 && (
                            <button type="button" onClick={() => removeDevice(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--error)", padding: "4px", flexShrink: 0 }} title="Remove">
                              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <button type="button" onClick={addAnotherDevice} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "13px 20px", border: `1.5px dashed ${GOLD}`, borderRadius: "14px", background: "rgba(201,162,39,0.04)", cursor: "pointer", fontSize: "14px", fontWeight: 600, color: GOLD, fontFamily: "'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", width: "100%", justifyContent: "center" }}>
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
                      Add Another Device
                    </button>
                    <div className="rr-info-note">Each device gets its own request number and is tracked independently. You'll receive one WhatsApp confirmation listing all of them.</div>
                  </div>
                )}

                {/* ── STEP 2: Your Device + Problem ── */}
                {step === 1 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <div>
                      <div style={{ fontSize: "22px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK, marginBottom: "6px" }}>
                        {devices.length > 0 ? `Device ${devices.length + 1}` : "Your Device"}
                      </div>
                      <p style={{ fontSize: "13px", color: INK3, margin: 0 }}>Tell us what device needs repair and describe the issue — the more detail, the faster we can prepare.</p>
                    </div>

                    {/* Device details card */}
                    <div style={{ background: SURFACE, borderRadius: "16px", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: GOLD }}>Device Details</div>
                      <Field label="Device Type" required error={err("device_type")}>
                        <Sel id="r-dtype" value={form.device_type} onChange={set("device_type")} error={err("device_type")}>
                          <option value="">Select device type</option>
                          {DEVICE_TYPES.map(d => <option key={d}>{d}</option>)}
                        </Sel>
                      </Field>
                      <div className="rr-grid2">
                        <Field label="Brand" required error={err("brand")}>
                          <Sel id="r-brand" value={form.brand} onChange={set("brand")} error={err("brand")}>
                            <option value="">Select brand</option>
                            {BRANDS.map(b => <option key={b}>{b}</option>)}
                          </Sel>
                        </Field>
                        <Field label="Model" required error={err("model")} helper='e.g. "MacBook Pro 14-inch M4"'>
                          <Inp id="r-model" placeholder="Device model" value={form.model} onChange={set("model")} error={err("model")} />
                        </Field>
                      </div>
                      <Field label="Serial Number" helper="Optional — found in Settings › About or on the device label">
                        <Inp id="r-serial" placeholder="e.g. C02X1234ABCD" value={form.serial_number} onChange={set("serial_number")} />
                      </Field>
                    </div>

                    {/* Problem description card */}
                    <div style={{ background: WHITE, border: `1.5px solid ${RULE}`, borderRadius: "16px", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: GOLD }}>What&apos;s Wrong</div>
                      <Field label="Problem Description" required error={err("problem_description")}
                        helper={"e.g. \"Screen cracked after a drop\" or \"Won't turn on at all, no response to charger\""}>
                        <Txt id="r-problem" rows={5}
                          placeholder="Describe the issue — what happened, what symptoms you see, how long it's been happening…"
                          value={form.problem_description} onChange={set("problem_description")} error={err("problem_description")} />
                      </Field>
                      {form.problem_description.trim().length > 0 && (
                        <div style={{ fontSize: "11px", color: form.problem_description.trim().length < 20 ? "var(--error)" : "var(--success)", marginTop: "-8px" }}>
                          {form.problem_description.trim().length} / 20 characters minimum
                        </div>
                      )}
                    </div>

                    <div className="rr-info-note">
                      <strong>Common issues we repair:</strong> cracked screens, battery replacement, logic board failure, liquid damage, won't turn on, keyboard problems, overheating, data recovery and software issues.
                    </div>
                  </div>
                )}

                {/* ── STEP 3: Device Handover ── */}
                {step === 2 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <div>
                      <div style={{ fontSize: "22px", fontFamily: "'DM Serif Display',Georgia,serif", color: INK, marginBottom: "6px" }}>Device Handover</div>
                      <p style={{ fontSize: "13px", color: INK3, margin: 0 }}>Choose how your device will reach us. This is critical for our operations team to prepare.</p>
                    </div>

                    {err("handover_method") && (
                      <div className="rr-err-box">
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: "1px" }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        {err("handover_method")}
                      </div>
                    )}

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <RadioCard value="self_dropoff" selected={form.handover_method === "self_dropoff"}
                        onSelect={() => set("handover_method")("self_dropoff")}
                        title="I will drop it off myself"
                        sub="Bring your device to Shop L28, 1st Floor, Nalubega Complex, Bombo Road (Opp Watoto Church), Kampala"
                        icon={<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={form.handover_method === "self_dropoff" ? GOLD : INK3} strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>} />
                      <RadioCard value="send_with_delivery_person" selected={form.handover_method === "send_with_delivery_person"}
                        onSelect={() => set("handover_method")("send_with_delivery_person")}
                        title="I'll send it with a delivery person"
                        sub="Send via boda, SafeBoda, or courier — provide the delivery person's details"
                        icon={<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={form.handover_method === "send_with_delivery_person" ? GOLD : INK3} strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>} />
                      <RadioCard value="request_pickup" selected={form.handover_method === "request_pickup"}
                        onSelect={() => set("handover_method")("request_pickup")}
                        title="Request a pickup"
                        sub="We'll arrange to collect your device — subject to availability in Kampala"
                        icon={<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={form.handover_method === "request_pickup" ? GOLD : INK3} strokeWidth="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>} />
                    </div>

                    {/* Conditional: Drop-off */}
                    {form.handover_method === "self_dropoff" && (
                      <div className="rr-conditional">
                        <SectionDivider title="Drop-off Details" />
                        <div className="rr-grid2">
                          <Field label="Preferred Drop-off Date" required error={err("preferred_dropoff_date")}>
                            <Inp id="r-ddate" type="date" value={form.preferred_dropoff_date} onChange={set("preferred_dropoff_date")} error={err("preferred_dropoff_date")} />
                          </Field>
                          <Field label="Preferred Time" required error={err("preferred_dropoff_time")}>
                            <Sel id="r-dtime" value={form.preferred_dropoff_time} onChange={set("preferred_dropoff_time")} error={err("preferred_dropoff_time")}>
                              <option value="">Select time slot</option>
                              <option value="08:00-10:00">8:00 AM – 10:00 AM</option>
                              <option value="10:00-12:00">10:00 AM – 12:00 PM</option>
                              <option value="12:00-14:00">12:00 PM – 2:00 PM</option>
                              <option value="14:00-16:00">2:00 PM – 4:00 PM</option>
                              <option value="16:00-17:00">4:00 PM – 5:00 PM</option>
                            </Sel>
                          </Field>
                        </div>
                        <Field label="Drop-off Notes" helper="Any special instructions? e.g. you'll call ahead, a colleague is bringing it">
                          <Txt id="r-dnotes" placeholder="Optional notes…" value={form.dropoff_notes} onChange={set("dropoff_notes")} rows={2} />
                        </Field>
                        <div className="rr-info-note">Shop L28, 1st Floor, Nalubega Complex, Bombo Road (Opp Watoto Church), Kampala. Open Mon–Sat, 8:00 AM to 5:00 PM EAT.</div>
                      </div>
                    )}

                    {/* Conditional: Delivery person */}
                    {form.handover_method === "send_with_delivery_person" && (
                      <div className="rr-conditional">
                        <SectionDivider title="Delivery Person Details" />
                        <div className="rr-grid2">
                          <Field label="Delivery Person Name" required error={err("delivery_person_name")}>
                            <Inp id="r-dpname" placeholder="Full name" value={form.delivery_person_name} onChange={set("delivery_person_name")} error={err("delivery_person_name")} />
                          </Field>
                          <Field label="Delivery Person Phone" required error={err("delivery_person_phone")}>
                            <Inp id="r-dpphone" type="tel" placeholder="+256 …" value={form.delivery_person_phone} onChange={set("delivery_person_phone")} error={err("delivery_person_phone")} />
                          </Field>
                        </div>
                        <div className="rr-grid2">
                          <Field label="Delivery Company / Service" helper="e.g. SafeBoda, YoYo, DHL, personal boda">
                            <Inp id="r-dpco" placeholder="Optional" value={form.delivery_company} onChange={set("delivery_company")} />
                          </Field>
                          <Field label="Tracking Reference" helper="If available from your courier">
                            <Inp id="r-dpref" placeholder="Optional" value={form.delivery_tracking_reference} onChange={set("delivery_tracking_reference")} />
                          </Field>
                        </div>
                        <div className="rr-grid2">
                          <Field label="Dispatch Date" required error={err("dispatch_date")}>
                            <Inp id="r-dpdate" type="date" value={form.dispatch_date} onChange={set("dispatch_date")} error={err("dispatch_date")} />
                          </Field>
                          <Field label="Expected Arrival Time" helper="Approximate time at our shop">
                            <Inp id="r-dparr" type="time" value={form.expected_arrival_time} onChange={set("expected_arrival_time")} />
                          </Field>
                        </div>
                        <Field label="Delivery Fee Responsibility">
                          <Sel id="r-dpfee" value={form.delivery_fee_responsibility} onChange={set("delivery_fee_responsibility")}>
                            <option value="customer">Customer pays delivery fee</option>
                            <option value="shop">Eagle Info Solutions pays delivery fee</option>
                            <option value="negotiated">To be negotiated</option>
                          </Sel>
                        </Field>
                        <Field label="Delivery Notes" helper="Any other instructions for receiving the device">
                          <Txt id="r-dpnotes" placeholder="Optional notes…" value={form.delivery_notes} onChange={set("delivery_notes")} rows={2} />
                        </Field>
                      </div>
                    )}

                    {/* Conditional: Pickup */}
                    {form.handover_method === "request_pickup" && (
                      <div className="rr-conditional">
                        <SectionDivider title="Pickup Details" />
                        <Field label="Pickup Address" required error={err("pickup_address")} helper="Full address where we should collect the device">
                          <Txt id="r-padr" placeholder="e.g. Plot 45, Kololo Hill Drive, Kampala" value={form.pickup_address} onChange={set("pickup_address")} error={err("pickup_address")} rows={2} />
                        </Field>
                        <Field label="Nearby Landmark" helper="Helps our driver locate you">
                          <Inp id="r-plm" placeholder="e.g. Next to Shell petrol station" value={form.pickup_landmark} onChange={set("pickup_landmark")} />
                        </Field>
                        <div className="rr-grid2">
                          <Field label="Preferred Pickup Date" required error={err("preferred_pickup_date")}>
                            <Inp id="r-ppdate" type="date" value={form.preferred_pickup_date} onChange={set("preferred_pickup_date")} error={err("preferred_pickup_date")} />
                          </Field>
                          <Field label="Preferred Pickup Time" required error={err("preferred_pickup_time")}>
                            <Sel id="r-pptime" value={form.preferred_pickup_time} onChange={set("preferred_pickup_time")} error={err("preferred_pickup_time")}>
                              <option value="">Select time slot</option>
                              <option value="08:00-10:00">8:00 AM – 10:00 AM</option>
                              <option value="10:00-12:00">10:00 AM – 12:00 PM</option>
                              <option value="12:00-14:00">12:00 PM – 2:00 PM</option>
                              <option value="14:00-16:00">2:00 PM – 4:00 PM</option>
                            </Sel>
                          </Field>
                        </div>
                        <SectionDivider title="Alternate Contact (Optional)" />
                        <div className="rr-grid2">
                          <Field label="Alternate Contact Person">
                            <Inp id="r-pac" placeholder="Name" value={form.alternate_contact_person} onChange={set("alternate_contact_person")} />
                          </Field>
                          <Field label="Alternate Contact Phone">
                            <Inp id="r-pacp" type="tel" placeholder="+256 …" value={form.alternate_contact_phone} onChange={set("alternate_contact_phone")} />
                          </Field>
                        </div>
                        <Field label="Pickup Notes" helper="Gate codes, access instructions, or anything else useful">
                          <Txt id="r-ppnotes" placeholder="Optional notes…" value={form.pickup_notes} onChange={set("pickup_notes")} rows={2} />
                        </Field>
                        <div className="rr-info-note">Pickup is subject to availability within Kampala. We will confirm via WhatsApp after reviewing your request.</div>
                      </div>
                    )}

                    {/* Submit error */}
                    {errors.submit && (
                      <div className="rr-err-box">
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: "1px" }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        <div>
                          <div style={{ fontWeight: 600, marginBottom: "2px" }}>Submission failed</div>
                          {errors.submit}
                        </div>
                      </div>
                    )}

                    <div className="rr-info-note">
                      <strong>What happens next:</strong> Once submitted, our team reviews your request and sends a WhatsApp confirmation. Keep your request reference number for all follow-up communication.
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Service assurance notice — shown only on the final submit step */}
            {step === 2 && !reviewMode && (
              <div style={{ margin: "0 24px 16px" }}>
                <div style={{
                  background: SURFACE,
                  borderRadius: "14px",
                  padding: "20px 20px 16px",
                  border: `1px solid ${RULE}`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                    <div style={{
                      width: "34px", height: "34px", borderRadius: "50%", flexShrink: 0,
                      background: `rgba(201,162,39,0.12)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" style={{stroke:GOLD}} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: INK }}>Service Assurance</div>
                  </div>
                  <p style={{ fontSize: "12.5px", color: INK3, lineHeight: 1.6, margin: "0 0 14px" }}>
                    Your repair will be handled by Eagle Info Solutions. For specialised cases, we may engage verified technical partners under our supervision. We remain fully responsible for your device, repair quality, and all communication.
                  </p>
                  <label style={{
                    display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer",
                    background: WHITE, borderRadius: "10px", padding: "12px 14px",
                    border: `2px solid ${agreedToServiceTerms ? GOLD : RULE}`,
                    transition: "border-color 0.15s",
                  }}>
                    <div style={{
                      marginTop: "1px", width: "18px", height: "18px", borderRadius: "50%", flexShrink: 0,
                      border: `2px solid ${agreedToServiceTerms ? GOLD : "var(--line-soft)"}`,
                      background: agreedToServiceTerms ? GOLD : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.15s",
                    }}>
                      {agreedToServiceTerms && <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10"><path d="M2 5l2 2 4-4" style={{stroke:WHITE}} strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>}
                    </div>
                    <input
                      type="checkbox"
                      checked={agreedToServiceTerms}
                      onChange={(e) => setAgreedToServiceTerms(e.target.checked)}
                      style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{ fontSize: "12.5px", color: agreedToServiceTerms ? INK : INK3, lineHeight: 1.55, transition: "color 0.15s" }}>
                      I understand and agree that Eagle Info Solutions manages all repairs, including those handled by verified partner technicians.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Footer nav */}
            <div className="rr-footer">
              {(step > 0 || reviewMode) && (
                <button className="rr-btn-back" onClick={back}>← Back</button>
              )}
              <button className="rr-btn-back" style={{ marginRight: "auto" }} onClick={onClose}>Cancel</button>
              {reviewMode ? (
                <button className="rr-btn-next" onClick={continueToHandover}>
                  Continue to Handover
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              ) : step < 2 ? (
                <button className="rr-btn-next" onClick={next}>
                  {step === 1 ? "Save Device" : "Continue"}
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              ) : (
                <button className="rr-btn-submit" onClick={submit} disabled={submitting || !agreedToServiceTerms}>
                  {submitting ? (
                    <>
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity=".25"/><path d="M21 12a9 9 0 00-9-9"/></svg>
                      Submitting…
                    </>
                  ) : (
                    <>
                      {devices.length > 1 ? `Submit ${devices.length} Repair Requests` : "Submit Repair Request"}
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                    </>
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </>
  );
}
