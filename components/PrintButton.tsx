"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 print:hidden"
    >
      Print Packing Slip
    </button>
  );
}