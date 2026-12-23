import { useId, useState } from 'react';
/** One form field: label, optional hint, and a counter when space is running out. */
export default function Field({ label, hint, area, maxLength, onChange, value, defaultValue, inputRef, ...p }) {
  const id = useId();
  const [typed, setTyped] = useState((defaultValue || '').length);
  const used = value === undefined ? typed : value.length;
  const left = maxLength - used;
  const props = { id, maxLength, value, defaultValue, ref: inputRef, 'aria-describedby': hint || maxLength ? id + 'h' : undefined, onChange: (e) => { setTyped(e.target.value.length); onChange?.(e.target.value, e); }, ...p };
  return <div className="field"><label htmlFor={id}>{label}</label>
    {area ? <textarea {...props} /> : <input {...props} />}
    {(hint || maxLength) && <p className="hint" id={id + 'h'}>{hint}{maxLength && left <= Math.max(12, maxLength * 0.3) ? <span className={left <= 0 ? 'full' : ''}>{left} left</span> : null}</p>}</div>;
}
export const Check = ({ children, checked, onChange }) => <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>;
