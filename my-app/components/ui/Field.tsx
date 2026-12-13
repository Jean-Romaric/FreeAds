type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string }

export default function Field({ label, id, ...props }: Props) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-stone-700">
        {label}
      </label>
      
      <input
        id={id}
        {...props}
        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
      />
    </div>
  )
}