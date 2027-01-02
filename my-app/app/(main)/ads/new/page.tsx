
"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/router"
import { useAuth } from "@/hooks/useAuth"
import { apiFetch } from "@/app/services/api"
import Field from '@/components/ui/Field'

export default function NewAd() {
    return (
        <>
           Nouvelle publication
        </>
    )
}