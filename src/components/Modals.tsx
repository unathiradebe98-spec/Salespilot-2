import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import type {
  Lead,
  LeadTemperature,
  LostReason,
  Product,
  Quote,
  QuoteLineItem,
  StageKey,
} from "../types/crm";
import {
  PIPELINE_STAGES,
  calculateQuoteTotal,
  formatShortDate,
  formatZar,
  parseLeadsCsv,
} from "../utils/crm";
import { AppIcon } from "./AppIcon";

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <AppIcon name="close" size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none";
const labelCls = "block text-xs font-semibold text-slate-700 mb-1.5";

export function LeadModal({
  editing,
  defaultOwner,
  onClose,
  onSave,
}: {
  editing: Lead | null;
  defaultOwner: string;
  onClose: () => void;
  onSave: (payload: Omit<Lead, "id" | "created_at">) => void;
}) {
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const businessName = String(f.get("business_name") || "").trim();
    if (!businessName) {
      setError("Business name is required.");
      return;
    }

    onSave({
      business_name: businessName,
      contact_person: String(f.get("contact_person") || "").trim() || null,
      phone: String(f.get("phone") || "").trim() || null,
      email: String(f.get("email") || "").trim() || null,
      business_type: String(f.get("business_type") || "").trim() || null,
      products_needed: String(f.get("products_needed") || "").trim() || null,
      temperature: String(f.get("temperature") || "warm") as LeadTemperature,
      status: String(f.get("status") || "new") as StageKey,
      estimated_value: Math.max(0, Number(f.get("estimated_value") || 0)),
      source: String(f.get("source") || "Manual entry").trim(),
      owner: String(f.get("owner") || defaultOwner).trim() || defaultOwner,
      notes: String(f.get("notes") || "").trim() || null,
    });
  }

  return (
    <Modal
      title={editing ? "Edit contact & opportunity" : "Add new contact"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-business" className={labelCls}>
              Business name
            </label>
            <input
              id="lead-business"
              name="business_name"
              required
              defaultValue={editing?.business_name || ""}
              placeholder="e.g. Kalahari Boutique Lodge"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="lead-contact" className={labelCls}>
              Contact person
            </label>
            <input
              id="lead-contact"
              name="contact_person"
              defaultValue={editing?.contact_person || ""}
              placeholder="e.g. Sipho Mthembu"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-phone" className={labelCls}>
              Phone
            </label>
            <input
              id="lead-phone"
              name="phone"
              defaultValue={editing?.phone || ""}
              placeholder="+27 11 000 0000"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="lead-email" className={labelCls}>
              Email
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              defaultValue={editing?.email || ""}
              placeholder="contact@business.co.za"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-type" className={labelCls}>
              Business type
            </label>
            <select
              id="lead-type"
              name="business_type"
              defaultValue={editing?.business_type || ""}
              className={inputCls}
            >
              <option value="">Select type</option>
              {[
                "Guesthouse",
                "Hotel",
                "Lodge",
                "Airbnb",
                "Retail",
                "Property group",
                "Professional services",
                "Other",
              ].map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lead-temp" className={labelCls}>
              Temperature
            </label>
            <select
              id="lead-temp"
              name="temperature"
              defaultValue={editing?.temperature || "warm"}
              className={inputCls}
            >
              <option value="hot">Hot</option>
              <option value="warm">Warm</option>
              <option value="cold">Cold</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-products" className={labelCls}>
              Products / services
            </label>
            <input
              id="lead-products"
              name="products_needed"
              defaultValue={editing?.products_needed || ""}
              placeholder="e.g. Linen starter bundle"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="lead-value" className={labelCls}>
              Estimated value (ZAR)
            </label>
            <input
              id="lead-value"
              name="estimated_value"
              type="number"
              min="0"
              step="1"
              defaultValue={editing?.estimated_value ?? 0}
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="lead-stage" className={labelCls}>
              Deal stage
            </label>
            <select
              id="lead-stage"
              name="status"
              defaultValue={editing?.status || "new"}
              className={inputCls}
            >
              {PIPELINE_STAGES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
              <option value="lost">Lost</option>
            </select>
          </div>
          <div>
            <label htmlFor="lead-source" className={labelCls}>
              Lead source
            </label>
            <select
              id="lead-source"
              name="source"
              defaultValue={editing?.source || "Manual entry"}
              className={inputCls}
            >
              {[
                "Manual entry",
                "Website",
                "Referral",
                "Social media",
                "Prospecting",
                "Walk-in",
                "CSV import",
                "Other",
              ].map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lead-owner" className={labelCls}>
              Owner
            </label>
            <input
              id="lead-owner"
              name="owner"
              defaultValue={editing?.owner || defaultOwner}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="lead-notes" className={labelCls}>
            Notes
          </label>
          <textarea
            id="lead-notes"
            name="notes"
            rows={2}
            defaultValue={editing?.notes || ""}
            placeholder="Optional context from initial call or inquiry..."
            className={inputCls}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            {editing ? "Save changes" : "Add contact"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function FollowUpModal({
  activeLeads,
  defaultLeadId,
  onClose,
  onSave,
}: {
  activeLeads: Lead[];
  defaultLeadId?: string;
  onClose: () => void;
  onSave: (payload: {
    lead_id: string;
    business_name: string;
    title: string;
    due_at: string;
    notes: string | null;
  }) => void;
}) {
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const leadId = String(f.get("lead_id") || "");
    const title = String(f.get("title") || "").trim();
    const dueDate = String(f.get("due_date") || "");
    const dueTime = String(f.get("due_time") || "09:00");

    if (!leadId || !title || !dueDate) {
      setError(
        "Please select a business, enter a task title, and choose a due date."
      );
      return;
    }

    const match = activeLeads.find((l) => l.id === leadId);
    onSave({
      lead_id: leadId,
      business_name: match?.business_name || "Customer",
      title,
      due_at: new Date(`${dueDate}T${dueTime}:00`).toISOString(),
      notes: String(f.get("notes") || "").trim() || null,
    });
  }

  return (
    <Modal title="Create follow-up task" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="task-lead" className={labelCls}>
            Business / lead
          </label>
          <select
            id="task-lead"
            name="lead_id"
            required
            defaultValue={defaultLeadId || ""}
            className={inputCls}
          >
            <option value="" disabled>
              Select a lead
            </option>
            {activeLeads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.business_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="task-title" className={labelCls}>
            Task title
          </label>
          <input
            id="task-title"
            name="title"
            required
            placeholder="e.g. Call to confirm quotation"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="task-date" className={labelCls}>
              Due date
            </label>
            <input
              id="task-date"
              name="due_date"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="task-time" className={labelCls}>
              Due time
            </label>
            <input
              id="task-time"
              name="due_time"
              type="time"
              required
              defaultValue="09:00"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label htmlFor="task-notes" className={labelCls}>
            Notes
          </label>
          <textarea
            id="task-notes"
            name="notes"
            rows={2}
            placeholder="Optional details for the call or email..."
            className={inputCls}
          />
        </div>
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!activeLeads.length}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            Create reminder
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function QuoteModal({
  leads,
  products,
  defaultLeadId,
  initialQuote,
  onClose,
  onSave,
}: {
  leads: Lead[];
  products: Product[];
  defaultLeadId?: string;
  initialQuote?: Quote | null;
  onClose: () => void;
  onSave: (payload: {
    quote_number: string;
    lead_id: string;
    business_name: string;
    total: number;
    line_items: QuoteLineItem[];
    valid_until: string | null;
    status: Quote["status"];
  }) => void;
}) {
  const [error, setError] = useState("");
  const [defaultNum] = useState(() =>
    initialQuote
      ? `${initialQuote.quote_number.replace(/-R\d+$/, "")}-R2`
      : `SP-${Math.floor(1050 + Math.random() * 890)}`
  );
  const [lineItems, setLineItems] = useState<QuoteLineItem[]>(
    () => initialQuote?.line_items || []
  );
  const [selectedProdId, setSelectedProdId] = useState(
    products.find((p) => p.active)?.id || products[0]?.id || ""
  );
  const [manualTotal, setManualTotal] = useState(
    String(initialQuote?.total ?? 15000)
  );

  const catalogueTotal = useMemo(
    () => calculateQuoteTotal(lineItems),
    [lineItems]
  );

  function addLineItem() {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod) return;
    setLineItems((prev) => {
      const existing = prev.find((item) => item.product_id === prod.id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === prod.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          product_id: prod.id,
          name: prod.name,
          unit_price: prod.unit_price,
          quantity: 1,
        },
      ];
    });
  }

  function updateQty(prodId: string, qty: number) {
    if (qty <= 0) {
      setLineItems((prev) => prev.filter((i) => i.product_id !== prodId));
      return;
    }
    setLineItems((prev) =>
      prev.map((i) => (i.product_id === prodId ? { ...i, quantity: qty } : i))
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const quoteNumber = String(f.get("quote_number") || "").trim();
    const leadId = String(f.get("lead_id") || "");
    if (!quoteNumber || !leadId) {
      setError("Quote number and business are required.");
      return;
    }
    const match = leads.find((l) => l.id === leadId);
    const finalTotal =
      lineItems.length > 0
        ? catalogueTotal
        : Math.max(0, Number(manualTotal || 0));

    onSave({
      quote_number: quoteNumber,
      lead_id: leadId,
      business_name: match?.business_name || "Customer",
      total: finalTotal,
      line_items: lineItems,
      valid_until: String(f.get("valid_until") || "") || null,
      status: String(f.get("status") || "draft") as Quote["status"],
    });
  }

  return (
    <Modal
      title={initialQuote ? `Revise quotation ${initialQuote.quote_number}` : "Create quotation"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quote-number" className={labelCls}>
              Quote number
            </label>
            <input
              id="quote-number"
              name="quote_number"
              required
              defaultValue={defaultNum}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="quote-lead" className={labelCls}>
              Business
            </label>
            <select
              id="quote-lead"
              name="lead_id"
              required
              defaultValue={initialQuote?.lead_id || defaultLeadId || ""}
              className={inputCls}
            >
              <option value="" disabled>
                Select a business
              </option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.business_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Auto-fill from Product Catalogue */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              Auto-fill from product catalogue
            </span>
            <span className="text-xs font-semibold text-blue-700 tabular-nums">
              {lineItems.length > 0 ? formatZar(catalogueTotal) : "Optional"}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
              aria-label="Select product from catalogue"
              value={selectedProdId}
              onChange={(e) => setSelectedProdId(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatZar(p.unit_price)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addLineItem}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              + Add item
            </button>
          </div>

          {lineItems.length > 0 && (
            <div className="space-y-2 pt-1">
              {lineItems.map((item) => (
                <div
                  key={item.product_id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900 truncate">
                      {item.name}
                    </div>
                    <div className="text-slate-500 tabular-nums">
                      {formatZar(item.unit_price)} each
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      min="1"
                      aria-label={`Quantity for ${item.name}`}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQty(item.product_id, Number(e.target.value))
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-center font-semibold tabular-nums"
                    />
                    <span className="font-bold text-slate-900 tabular-nums w-20 text-right">
                      {formatZar(item.unit_price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.product_id, 0)}
                      aria-label={`Remove ${item.name}`}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <AppIcon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quote-total" className={labelCls}>
              Total value (ZAR)
            </label>
            <input
              id="quote-total"
              name="total"
              type="number"
              min="0"
              step="1"
              required
              readOnly={lineItems.length > 0}
              value={lineItems.length > 0 ? catalogueTotal : manualTotal}
              onChange={(e) => setManualTotal(e.target.value)}
              className={`${inputCls} tabular-nums ${
                lineItems.length > 0 ? "bg-slate-50 font-bold" : ""
              }`}
            />
          </div>
          <div>
            <label htmlFor="quote-valid" className={labelCls}>
              Valid until
            </label>
            <input
              id="quote-valid"
              name="valid_until"
              type="date"
              defaultValue={
                initialQuote?.valid_until
                  ? initialQuote.valid_until.slice(0, 10)
                  : new Date(Date.now() + 14 * 86400000)
                      .toISOString()
                      .slice(0, 10)
              }
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label htmlFor="quote-status" className={labelCls}>
            Status
          </label>
          <select
            id="quote-status"
            name="status"
            defaultValue="draft"
            className={inputCls}
          >
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!leads.length}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            Save quotation
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function PrintQuoteModal({
  quote,
  lead,
  workspaceName,
  onClose,
}: {
  quote: Quote;
  lead: Lead | undefined;
  workspaceName: string;
  onClose: () => void;
}) {
  return (
    <Modal title={`Quotation ${quote.quote_number}`} onClose={onClose}>
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="font-display text-base font-bold text-slate-900">
                {workspaceName}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Prepared for {quote.business_name}
              </div>
              {lead?.contact_person && (
                <div className="text-xs text-slate-500">
                  Attn: {lead.contact_person} {lead.email ? `· ${lead.email}` : ""}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="font-mono text-sm font-bold text-slate-900">
                {quote.quote_number}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Issued {formatShortDate(quote.created_at)}
              </div>
              {quote.valid_until && (
                <div className="text-xs text-slate-500 tabular-nums">
                  Valid until {formatShortDate(quote.valid_until)}
                </div>
              )}
            </div>
          </div>

          {quote.line_items && quote.line_items.length > 0 ? (
            <div className="space-y-2">
              {quote.line_items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-slate-200/70 last:border-b-0"
                >
                  <span className="text-slate-800">
                    {item.name} × <span className="tabular-nums">{item.quantity}</span>
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatZar(item.unit_price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between text-sm py-1">
              <span className="text-slate-700">
                {lead?.products_needed || "Hospitality supply package"}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatZar(quote.total)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
            <span className="text-sm font-bold text-slate-900">Total (ZAR)</span>
            <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
              {formatZar(quote.total)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <AppIcon name="printer" size={15} />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function CsvImportModal({
  defaultOwner,
  onClose,
  onImport,
}: {
  defaultOwner: string;
  onClose: () => void;
  onImport: (rows: Omit<Lead, "id" | "created_at">[]) => void;
}) {
  const [rawCsv, setRawCsv] = useState(
    "Business Name,Contact Person,Email,Phone,Type,Temperature,Stage,Estimated Value,Source\nSavanna Bush Lodge,Thandi Nkosi,thandi@savannalodge.co.za,+27 13 750 1120,Lodge,hot,new,29500,Referral"
  );
  const preview = useMemo(
    () => parseLeadsCsv(rawCsv, defaultOwner),
    [rawCsv, defaultOwner]
  );

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setRawCsv(reader.result);
    };
    reader.readAsText(file);
  }

  return (
    <Modal title="Import contacts from CSV" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Upload a `.csv` file or paste rows below. Columns: Business Name,
          Contact Person, Email, Phone, Type, Temperature, Stage, Value, Source.
        </p>

        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          aria-label="Choose CSV file"
          className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-200 file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-100 cursor-pointer"
        />

        <textarea
          rows={5}
          value={rawCsv}
          onChange={(e) => setRawCsv(e.target.value)}
          aria-label="CSV rows input"
          className={`${inputCls} font-mono text-xs`}
        />

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-700 tabular-nums">
            {preview.length} {preview.length === 1 ? "contact" : "contacts"} ready to import
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={preview.length === 0}
              onClick={() => onImport(preview)}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              Import {preview.length}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function ProductModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (payload: {
    name: string;
    sku: string | null;
    category: string | null;
    unit_price: number;
  }) => void;
}) {
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    if (!name) {
      setError("Product or service name is required.");
      return;
    }
    onSave({
      name,
      sku: String(f.get("sku") || "").trim() || null,
      category: String(f.get("category") || "").trim() || null,
      unit_price: Math.max(0, Number(f.get("unit_price") || 0)),
    });
  }

  return (
    <Modal title="Add product or service" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prod-name" className={labelCls}>
              Product / service
            </label>
            <input
              id="prod-name"
              name="name"
              required
              placeholder="e.g. Percale duvet cover"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="prod-sku" className={labelCls}>
              SKU / code
            </label>
            <input
              id="prod-sku"
              name="sku"
              placeholder="e.g. LIN-602"
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prod-cat" className={labelCls}>
              Category
            </label>
            <input
              id="prod-cat"
              name="category"
              placeholder="e.g. Bedding"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="prod-price" className={labelCls}>
              Unit price (ZAR)
            </label>
            <input
              id="prod-price"
              name="unit_price"
              type="number"
              min="0"
              step="1"
              defaultValue="0"
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Add product
          </button>
        </div>
      </form>
    </Modal>
  );
}

const LOST_REASONS: LostReason[] = [
  "Price",
  "Timing",
  "Competitor",
  "Unresponsive",
  "Other",
];

export function LostReasonModal({
  lead,
  onCancel,
  onConfirm,
}: {
  lead: Lead;
  onCancel: () => void;
  onConfirm: (reason: LostReason) => void;
}) {
  return (
    <Modal title={`Mark ${lead.business_name} as Lost`} onClose={onCancel}>
      <div className="space-y-5">
        <p className="text-sm text-slate-600 leading-relaxed">
          Capturing why a deal slipped turns lost opportunities into clear
          pipeline insights. Choose a reason below:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {LOST_REASONS.map((reason) => (
            <button
              key={reason}
              type="button"
              onClick={() => onConfirm(reason)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-800 hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer transition-colors"
            >
              {reason}
            </button>
          ))}
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Keep deal active
          </button>
        </div>
      </div>
    </Modal>
  );
}
