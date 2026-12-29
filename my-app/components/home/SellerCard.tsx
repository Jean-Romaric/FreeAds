type Props = {
  name: string | null
  picture: string | null
}

export default function SellerCard(props: Props) {
  let displayName = 'Utilisateur'
  if (props.name) {
    displayName = props.name
  }

  // Sans photo, on affiche la première lettre du nom dans un rond
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div className="mt-6 flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-4">
      {props.picture ? (
        <img
          src={props.picture}
          alt=""
          className="h-12 w-12 rounded-full object-cover"
        />
      ) : (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-800 text-lg font-bold text-white">
          {initial}
        </span>
      )}

      <div>
        <p className="text-sm text-stone-500">Vendeur</p>
        <p className="font-semibold text-stone-900">{displayName}</p>
      </div>
    </div>
  )
}