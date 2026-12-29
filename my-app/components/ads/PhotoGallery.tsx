'use client'

import { useState } from 'react'

type Photo = {
    id: number
    url: string
}

type Props = {
    photos: Photo[]
    title: string
}

export default function PhotoGallery(props: Props) {
    // Position de la photo affichée en grand : 0 = la première
    const [selectedIndex, setSelectedIndex] = useState(0)

    // Cas sans photo : on affiche un texte de remplacement
    if (props.photos.length === 0) {
        return (
            <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-stone-100 text-stone-400">
                Pas de photo
            </div>
        )
    }

    // Sécurité : si la position dépasse la liste, on revient à la première photo//ici
    let index = selectedIndex
    if (index >= props.photos.length) {
        index = 0                      //photos = [0, 1]2// lenght=2
    }

    const selectedPhoto = props.photos[index]

    return (
        <div>
            {/* La grande photo */}
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
                <img
                    src={selectedPhoto.url}
                    alt={props.title + ', photo ' + (index + 1)}// index + 1, pour indiquer le n'ieme photo
                    className="h-full w-full object-contain"
                />
            </div>


            {/* Les miniatures, seulement s'il y a plusieurs photos */}
            {props.photos.length > 1 && (
                <>
                    <p className="mt-2 text-sm text-stone-500">
                        Photo {index + 1} sur {props.photos.length}
                    </p>

                    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">

                        {props.photos.map((photo, i) => {
                            let thumbClass =
                                'h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-stone-200 hover:border-emerald-600'
                            if (i === index) {
                                thumbClass =
                                    'h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-red-800'
                            }

                            return (
                                <button
                                    key={photo.id}
                                    type="button"
                                    onClick={() => setSelectedIndex(i)}
                                    aria-label={'Voir la photo ' + (i + 1)}
                                    aria-current={i === index}
                                    className={thumbClass}
                                >
                                    <img src={photo.url} alt="" className="h-full w-full object-cover" />
                                </button>
                            )
                        })}
                    </div>
                </>
            )}
        </div>
    )
}