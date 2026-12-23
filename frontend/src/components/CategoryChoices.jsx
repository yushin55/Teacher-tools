import { ALL } from '../constants/filters';

export default function CategoryChoices({
  label, options, selected, onChange, required = false, className = 'chips', counts,
}) {
  return (
    <div className={className} role="group" aria-label={label}>
      {!required && (
        <button type="button" aria-pressed={!selected.length} onClick={() => onChange([])}>{ALL}</button>
      )}
      {options.map(option => {
        const checked = selected.includes(option);
        return (
          <button type="button" key={option} aria-pressed={checked}
            disabled={required && checked && selected.length === 1}
            onClick={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}>
            {option}{counts && <small>{counts[option]}</small>}
          </button>
        );
      })}
    </div>
  );
}
