import { LocationItem } from "@/app/types"

export async function getLocations(): Promise<LocationItem[]> { //LocationItem[] cela reourne une tb d'elements de typeLocationItem
    let res = await fetch("/api/locations")
    if (!res.ok) {
        throw new Error("Impossible de charger les localisations")
    }
    return res.json();
}