//Ce code crée un hook personnalisé appelé useAuth() pour accéder facilement aux informations d’authentification partagées par l’application.
import { useContext } from 'react'
//Importe useContext, le hook React qui permet de lire la valeur d’un contexte.
import { AuthContext } from '@/app/context/AuthContext'
 
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider')
  }
  return context
}
 
