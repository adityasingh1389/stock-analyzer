export default function ErrorMessage({ message }) {
  return (
    <div className="bg-red-950/50 border border-red-900 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <span className="text-red-500 text-sm mt-0.5">✕</span>
        <div>
          <p className="text-sm text-red-300 font-medium mb-1">Error</p>
          <p className="text-xs text-red-400/80 leading-relaxed">{message}</p>
        </div>
      </div>
    </div>
  );
}
