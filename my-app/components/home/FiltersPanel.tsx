'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getCategories } from '@/app/services/categories.service'
import { getLocations } from '@/app/services/locations.service'
import type { Category, LocationItem } from '@/app/types'

const MAX_INT = 2147483647

const fieldClass =
    'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30'
const labelClass = 'mb-1 block text-sm font-medium text-stone-700'

// Lit un paramètre de l'adresse : texte vide s'il est absent
function readParam(params: URLSearchParams, name: string): string { //params='?q=nextjs&page=2'// const query = readParam(params, 'q')
    const value = params.get(name)
    if (value === null) {
        return ''
    }
    return value
}

export default function FiltersPanel() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const paramsText = searchParams.toString()

    // Les listes pour les menus déroulants
    const [categories, setCategories] = useState<Category[]>([])
    const [locations, setLocations] = useState<LocationItem[]>([])
    const [listsError, setListsError] = useState(false)


    // let data = [];
    // let categoryId = [{}, {}, {}];
    // console.log(data = categoryId);//[{}, {}, {}]

    // Un état par champ du formulaire (toujours du texte)
    const [categoryId, setCategoryId] = useState('')
    const [locationId, setLocationId] = useState('')
    const [minPrice, setMinPrice] = useState('')
    const [maxPrice, setMaxPrice] = useState('')
    const [condition, setCondition] = useState('')

    const [formError, setFormError] = useState<string | null>(null)

    // 1. Charger les catégories et les villes, une seule fois
    useEffect(() => {
        let cancelled = false

        async function loadCategories() {
            try {
                const data = await getCategories()
                if (cancelled === false) {
                    setCategories(data)
                }
            } catch {
                if (cancelled === false) {
                    setListsError(true)
                }
            }
        }

        async function loadLocations() {
            try {
                const data = await getLocations()
                if (cancelled === false) {
                    setLocations(data)
                }
            } catch {
                if (cancelled === false) {
                    setListsError(true)
                }
            }
        }

        loadCategories()
        loadLocations()


        return () => {
            cancelled = true
        }
    }, [])

    // 2. Remplir les champs avec ce qu'il y a dans l'adresse,
    //    à l'affichage puis à chaque changement d'adresse
    useEffect(() => {
        const params = new URLSearchParams(paramsText)//paramsText="?q=Iphone&CategoryId=2", new URLSearchParams vas permettre d'avoir accès a certains methode pour pouveoir manipuler les paramètre de recherche.
        setCategoryId(readParam(params, 'categoryId'))
        setLocationId(readParam(params, 'locationId'))
        setMinPrice(readParam(params, 'minPrice'))
        setMaxPrice(readParam(params, 'maxPrice'))
        setCondition(readParam(params, 'condition'))
        setFormError(null)
    }, [paramsText])

    function handleApply(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setFormError(null)

        const min = minPrice.trim()
        const max = maxPrice.trim()

        // Vérifications des prix
        if (min !== '' && /^\d+$/.test(min) === false) {
            setFormError('Le prix minimum doit être un nombre entier positif')
            return
        }
        if (max !== '' && /^\d+$/.test(max) === false) {
            setFormError('Le prix maximum doit être un nombre entier positif')
            return
        }
        if (min !== '' && Number(min) > MAX_INT) {
            setFormError('Le prix minimum est trop élevé')
            return
        }
        if (max !== '' && Number(max) > MAX_INT) {
            setFormError('Le prix maximum est trop élevé')
            return
        }
        if (min !== '' && max !== '' && Number(min) > Number(max)) {
            setFormError('Le prix minimum ne peut pas dépasser le prix maximum')
            return
        }

        // On construit la nouvelle adresse, sans les champs vides
        const params = new URLSearchParams()

        // On garde le texte de la recherche, s'il y en a un
        const q = searchParams.get('q')
        if (q) {
            params.set('q', q)
        }

        if (categoryId !== '') {
            params.set('categoryId', categoryId)
        }
        if (locationId !== '') {
            params.set('locationId', locationId)
        }
        if (min !== '') {
            params.set('minPrice', min)
        }
        if (max !== '') {
            params.set('maxPrice', max)
        }
        if (condition !== '') {
            params.set('condition', condition)
        }

        const query = params.toString()
        if (query === '') {
            router.push('/')
        } else {
            router.push('/?' + query)
        }
    }

    function handleReset() {
        router.push('/')
    }

    return (
        <section className="mx-auto max-w-6xl px-4 pt-10">
            <form
                onSubmit={handleApply}
                className="rounded-lg border border-stone-200 bg-white p-4"
            >
                <h2 className="text-lg font-bold text-stone-900">Filtrer les annonces</h2>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                        <label htmlFor="filter-category" className={labelClass}>
                            Catégorie
                        </label>
                        <select
                            id="filter-category"
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className={fieldClass}
                        >
                            <option value="">Toutes les catégories</option>
                            {categories.map((category) => (
                                <option key={category.id} value={String(category.id)}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="filter-location" className={labelClass}>
                            Ville
                        </label>
                        <select
                            id="filter-location"
                            value={locationId}
                            onChange={(e) => setLocationId(e.target.value)}
                            className={fieldClass}
                        >
                            <option value="">Toutes les villes</option>
                            {locations.map((location) => (
                                <option key={location.id} value={String(location.id)}>
                                    {location.ville}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="filter-min" className={labelClass}>
                            Prix minimum
                        </label>
                        <input
                            id="filter-min"
                            type="number"
                            min="0"
                            inputMode="numeric"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className={fieldClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="filter-max" className={labelClass}>
                            Prix maximum
                        </label>
                        <input
                            id="filter-max"
                            type="number"
                            min="0"
                            inputMode="numeric"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className={fieldClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="filter-condition" className={labelClass}>
                            État
                        </label>
                        <select
                            id="filter-condition"
                            value={condition}
                            onChange={(e) => setCondition(e.target.value)}
                            className={fieldClass}
                        >
                            <option value="">Tous les états</option>
                            <option value="nouveau">Nouveau</option>
                            <option value="bon_etat">Bon état</option>
                            <option value="use">Usagé</option>
                        </select>
                    </div>
                </div>

                {listsError && (
                    <p className="mt-3 text-sm text-red-700">
                        Impossible de charger les catégories ou les villes.
                    </p>
                )}

                {formError && (
                    <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {formError}
                    </p>
                )}

                <div className="mt-4 flex gap-3">
                    <button
                        type="submit"
                        className="rounded-lg bg-emerald-800 px-5 py-2 font-semibold text-white hover:bg-emerald-700"
                    >
                        Appliquer
                    </button>
                    <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-lg border border-stone-300 px-5 py-2 font-semibold text-stone-700 hover:border-emerald-800"
                    >
                        Réinitialiser
                    </button>
                </div>
            </form>
        </section>
    )
}