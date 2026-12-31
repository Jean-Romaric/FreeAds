type Props = {
  label?: string
  id: string
  type?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?:string
  required?: boolean
  autoComplete?: string
  className?:string
  maxLength?:number
}


export default function Field(props  : Props) {
  return (
    <div>
      <label htmlFor={props.id} className="mb-1 block text-sm font-medium text-stone-700">
        {props.label}
      </label>
      <input
        id={props.id}
        type={props.type}
        value={props.value}
        onChange={props.onChange}
        required={props.required}
        autoComplete={props.autoComplete}
        className={props.className}
        maxLength={props.maxLength}
      />
    </div>
  )
}