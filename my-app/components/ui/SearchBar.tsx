'use client'

import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import Field from './Field'
import { useRouter, useSearchParams } from 'next/navigation'



export default function SearchBar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Ce que l'utilisateur est en train de taper
  const [text, setText] = useState<string>('')

  // Quand l'adresse change (recherche, retour arrière, réinitialisation),
  // la valeur de q qui est dans l'url on la recupère et on la met dans le champ de la barre de recherche.
  
  useEffect(() => {
    const currentQ = searchParams.get('q')
    if (currentQ === null) {
      setText('')
    } else {
      setText(currentQ)
    }
  }, [searchParams])


  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // 1. On copie les paramètres actuels de l'adresse (catégorie, prix, etc.)
    const params = new URLSearchParams(searchParams.toString())

    // 2. On modifie seulement "q"
    const cleanText = text.trim()
    if (cleanText === '') {
      params.delete('q')
    } else {
      params.set('q', cleanText)
    }

    // 3. On reconstruit l'adresse et on y va
    const query = params.toString()
    if (query === '') {
      router.push('/')
    } else {
      router.push('/?' + query)
    }
  }




  return (
    <form onSubmit={handleSubmit} className="mx-auto lg:w-[360px] max-w-2xl px-2 sm:px-0">
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
          <svg
            className="h-4 w-4 text-slate-500 dark:text-slate-400"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
            />
          </svg>
        </div>
        <Field
          type="search"
          id="search"
          // label="search"
          autoComplete="search"
          className="block w-full rounded-lg border border-slate-300 bg-slate-50 p-3 pe-20 ps-9 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          placeholder="Search"
          maxLength={100}
          value={text}
          onChange={(e) => setText(e.target.value)}

        />
        {/* {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )} */}
        <button
          type="submit"
          // disabled={submitting}
          className="absolute end-1.5 bottom-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium leading-5 text-white shadow-xs transition hover:bg-blue-700 focus:ring-4 focus:ring-blue-500/30 focus:outline-none cursor-pointer"
        >
          Search
        </button>
      </div>
    </form>
  );
}