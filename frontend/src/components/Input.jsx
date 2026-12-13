export default function Input(props) {
  return (
    <input
      className="min-h-11 w-full min-w-0 rounded border border-line bg-white px-2.5 py-2 text-base sm:min-h-0 sm:flex-1 sm:text-sm focus:border-transparent focus:outline-2 focus:outline-primary"
      {...props}
    />
  );
}
