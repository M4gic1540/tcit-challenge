const base = 'cursor-pointer rounded text-sm disabled:cursor-not-allowed disabled:opacity-50';

const variants = {
  primary: 'bg-primary px-4 py-2 text-white hover:enabled:bg-primary-dark',
  secondary: 'bg-surface px-4 py-2 text-ink hover:enabled:bg-line',
  danger: 'text-danger hover:enabled:underline',
};

export default function Button({ variant = 'primary', type = 'button', ...props }) {
  return <button type={type} className={`${base} ${variants[variant]}`} {...props} />;
}
