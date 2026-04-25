/** Reusable search input control. */

const SearchBar = ({ value, onChange, placeholder }) => {
  return (
    <div className="glass-card flex items-center gap-3 px-4 py-3">
      <span className="text-brand-600">🔍</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
      />
      {value && (
        <button
          className="text-xs font-semibold text-slate-500 hover:text-brand-700"
          onClick={() => onChange('')}
        >
          Clear
        </button>
      )}
    </div>
  );
};

export default SearchBar;
