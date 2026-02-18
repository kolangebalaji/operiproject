export default function Cart({ total, onClick }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d97908] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#d97908]/30 transition hover:-translate-y-0.5 sm:w-auto"
    >
      Submit
      <span className="rounded-full bg-[#f2c87b] px-2 py-1 text-xs text-[#5a3a12]">
        {total()}
      </span>
    </button>
  );
}
