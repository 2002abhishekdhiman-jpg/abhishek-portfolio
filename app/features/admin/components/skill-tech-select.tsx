"use client";

import { Check, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TechIcon } from "@/components/ui/tech-icon";
import {
  SKILL_CATEGORY_LABELS,
  TECH_CATALOG,
  findTechByKey,
  findTechByName,
  type TechCatalogItem,
} from "@/lib/tech-catalog";
import { cn } from "@/lib/utils";

export function SkillTechSelect({
  id,
  value,
  logo,
  disabled,
  invalid,
  onTextChange,
  onSelect,
}: {
  id: string;
  value: string;
  logo?: string;
  disabled?: boolean;
  invalid?: boolean;
  onTextChange: (name: string) => void;
  onSelect: (tech: TechCatalogItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedTech = findTechByKey(logo) ?? findTechByName(value);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return TECH_CATALOG;
    return TECH_CATALOG.filter((item) => {
      const categoryLabel = SKILL_CATEGORY_LABELS[item.category].toLowerCase();
      return (
        item.name.toLowerCase().includes(query) ||
        item.key.includes(query) ||
        categoryLabel.includes(query) ||
        (item.aliases ?? []).some((alias) => alias.includes(query))
      );
    });
  }, [search]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center">
          {selectedTech ? (
            <TechIcon logo={selectedTech.key} className="size-5" />
          ) : (
            <Search aria-hidden="true" className="size-4 text-muted-foreground" />
          )}
        </span>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-options`}
          aria-autocomplete="list"
          aria-invalid={invalid}
          autoComplete="off"
          value={value}
          disabled={disabled}
          placeholder="Search and select a skill"
          className={cn(
            "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 pl-10 text-sm text-foreground transition-colors",
            "placeholder:text-muted-foreground",
            "focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
            "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
          onFocus={() => {
            if (disabled) return;
            setSearch("");
            setOpen(true);
          }}
          onChange={(event) => {
            const next = event.target.value;
            setSearch(next);
            setOpen(true);
            onTextChange(next);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              setSearch("");
            }
          }}
        />
      </div>

      {open ? (
        <div
          id={`${id}-options`}
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1 max-h-72 overflow-y-auto rounded-lg border border-border bg-surface p-1.5 shadow-xl"
        >
          {filtered.length === 0 ? (
            <p className="type-small px-2.5 py-3 text-muted-foreground">
              No tech found. You can still save this name as a custom skill.
            </p>
          ) : (
            filtered.map((item) => {
              const selected = selectedTech?.key === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors",
                    "hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none",
                    selected && "bg-muted/60",
                  )}
                  onClick={() => {
                    onSelect(item);
                    setSearch("");
                    setOpen(false);
                  }}
                >
                  <TechIcon logo={item.key} className="size-6 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="type-small block font-medium text-foreground">
                      {item.name}
                    </span>
                    <span className="type-small block text-muted-foreground">
                      {SKILL_CATEGORY_LABELS[item.category]}
                    </span>
                  </span>
                  {selected ? (
                    <Check aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
