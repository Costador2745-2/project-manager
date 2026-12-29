// Campo de formulário com a respetiva etiqueta.
export default function Field({ label, value, onChange, ...inputProps }) {
  return (
    <label>
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} required {...inputProps} />
    </label>
  );
}
