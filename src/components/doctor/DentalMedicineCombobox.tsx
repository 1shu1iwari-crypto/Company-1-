import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DENTAL_MEDICINES,
  DentalMedicineEntry,
  QUICK_DENTAL_KEYWORDS,
} from "@/data/dentalMedicines";

interface DentalMedicineComboboxProps {
  value: string;
  onSelectEntry: (entry: DentalMedicineEntry, matchedKeyword?: string) => void;
  onRawChange: (text: string) => void;
}

export default function DentalMedicineCombobox({
  value,
  onSelectEntry,
  onRawChange,
}: DentalMedicineComboboxProps) {
  const [open, setOpen] = useState(false);
  const [matches, setMatches] = useState<DentalMedicineEntry[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = value.trim().toLowerCase();
    if (!q) {
      setMatches([]);
      setOpen(false);
      return;
    }
    const found = DENTAL_MEDICINES.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.keywords.some((kw) => kw.toLowerCase().includes(q))
    ).slice(0, 8);
    setMatches(found);
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const triggerKeyword = (kw: string) => {
    onRawChange(kw);
    const found = DENTAL_MEDICINES.filter(
      (m) =>
        m.name.toLowerCase().includes(kw) ||
        m.keywords.some((k) => k.toLowerCase().includes(kw))
    );
    setMatches(found);
    setOpen(found.length > 0);
  };

  return (
    <div ref={wrapperRef} className="space-y-1.5 relative">
      {/* Quick Keyword Chips */}
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-[11px] text-muted-foreground mr-1">Keywords:</span>
        {QUICK_DENTAL_KEYWORDS.map((kw) => (
          <button
            key={kw}
            type="button"
            onClick={() => triggerKeyword(kw)}
            className="text-[11px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground hover:bg-secondary hover:text-white transition-colors"
          >
            {kw}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
        <Input
          value={value}
          onChange={(e) => {
            onRawChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (matches.length > 0) setOpen(true);
          }}
          placeholder="Type keyword only (e.g. amox, pain, swelling, keto, rinse, ulcer)..."
          className="pl-9"
          autoComplete="off"
        />
      </div>

      {open && matches.length > 0 && (
        <div className="absolute z-50 left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-lg border bg-popover text-popover-foreground shadow-lg">
          {matches.map((entry) => (
            <button
              key={entry.name}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelectEntry(entry, value.trim());
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2.5 hover:bg-accent transition-colors border-b last:border-b-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm">{entry.name}</span>
                <Badge variant="outline" className="text-[10px]">
                  {entry.category}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Suggested: {entry.defaultDosage} • {entry.defaultFrequency} •{" "}
                {entry.defaultDuration}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
