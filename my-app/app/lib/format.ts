// Prix : 350000 devient "350 000 FCFA", et null devient "Prix non précisé"
export function formatPrice(price: number | null): string { //null pour dire absence explicite de prix.
  if (price === null) {
    return 'Prix non précisé'
  }
  return price.toLocaleString('fr-FR') + ' FCFA'
}

// État : le code de la base devient un texte en français
export function getConditionLabel(condition: string | null): string {
  if (condition === 'nouveau') {
    return 'Nouveau'
  }
  if (condition === 'bon_etat') {
    return 'Bon état'
  }
  if (condition === 'use') {
    return 'Usagé'
  }
  return ''
}

// Date : "2026-10-14T07:44:48.000Z" devient "14/10/2026"
export function formatDate(dateText: string): string {
  const date = new Date(dateText)
  if (isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleDateString('fr-FR')
}