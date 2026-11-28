"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { catalogApi } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { Product } from "@/types";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [popular, setPopular] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
    catalogApi.products().then((r) => setPopular(r.products.slice(0, 5))).catch(() => setPopular([]));
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      catalogApi.products({ search: query.trim() })
        .then((r) => { if (active) setResults(r.products.slice(0, 6)); })
        .catch(() => { if (active) setResults([]); })
        .finally(() => { if (active) setLoading(false); });
    }, 200);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const trimmed = query.trim();
  const goToResults = () => {
    if (!trimmed) return;
    onClose();
    // Full navigation guarantees /collection reads the query even if we are already there.
    window.location.assign(`/collection?search=${encodeURIComponent(trimmed)}`);
  };

  const row = (product: Product) => (
    <Link
      key={product.id}
      href={`/product/${product.slug}`}
      onClick={onClose}
      className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-container-low transition-colors"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.imageUrl} alt={product.name} className="w-12 h-14 rounded-lg object-cover bg-surface-container shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="font-headline text-headline-sm text-primary block truncate">{product.name}</span>
        <span className="font-body text-body-sm text-on-surface-variant block truncate">{product.notes || product.shortDescription}</span>
      </span>
      <span className="font-price-md text-primary shrink-0">{formatINR(product.price)}</span>
    </Link>
  );

  return (
    <div className="fixed inset-0 z-[70] bg-primary/40 backdrop-blur-sm" onClick={onClose} role="presentation">
      <div
        className="mx-auto mt-20 w-[calc(100%-2rem)] max-w-2xl bg-surface rounded-2xl shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search perfumes"
      >
        <form
          onSubmit={(event) => { event.preventDefault(); goToResults(); }}
          className="flex items-center gap-3 px-4 py-2.5 border-b border-surface-container-high"
        >
          <span className="material-symbols-outlined text-secondary text-xl shrink-0">search</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search perfumes, notes, e.g. rose, oud, saffron"
            className="flex-1 min-w-0 h-11 bg-transparent font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none"
          />
          <button type="button" aria-label="Close search" onClick={onClose} className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {trimmed.length < 2 ? (
            <div>
              <p className="font-label-md text-label-md uppercase tracking-wider text-secondary px-2 pb-2 pt-1">Popular fragrances</p>
              {popular.length ? popular.map(row) : <p className="font-body text-body-sm text-on-surface-variant p-3">Type at least 2 characters to search all perfumes.</p>}
            </div>
          ) : loading ? (
            <p className="font-body text-body-sm text-on-surface-variant p-3 text-center">Searching perfumes...</p>
          ) : results.length ? (
            <div>
              <p className="font-label-md text-label-md uppercase tracking-wider text-secondary px-2 pb-2 pt-1">Matches for “{trimmed}”</p>
              {results.map(row)}
            </div>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant p-3 text-center">No perfumes found for “{trimmed}”. Try a note like rose, oud, saffron, or musk.</p>
          )}
        </div>

        {trimmed.length >= 2 && (
          <button type="button" onClick={goToResults} className="w-full min-h-[44px] py-2.5 border-t border-surface-container-high font-label-md text-label-md uppercase tracking-wider text-secondary hover:text-primary hover:bg-surface-container-low transition-colors">
            See all results for “{trimmed}”
          </button>
        )}
      </div>
    </div>
  );
}
