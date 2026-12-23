import { Upload } from "lucide-react";

/**
 * Full-workspace overlay shown while a file is dragged over the page.
 * `pointer-events-none` keeps it from intercepting drag/drop events.
 */
export function DropOverlay() {
  return (
    <div className="pointer-events-none absolute inset-3 z-10 grid place-items-center border-2 border-dashed border-[#56886b] bg-[#f4f7f0]/95 font-serif text-3xl text-[#234c3b]">
      {/* Icon + instruction centered inside the dashed drop zone */}
      <span className="inline-flex flex-col items-center gap-2">
        <Upload aria-hidden="true" className="size-8" strokeWidth={1.5} />
        Drop PDF to open
      </span>
    </div>
  );
}
