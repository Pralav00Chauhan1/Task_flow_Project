export default function PlaceholderPage({ title, description }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-8 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </div>
  );
}
