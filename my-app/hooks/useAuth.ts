//Ce code crée un hook personnalisé appelé useAuth() pour accéder facilement aux informations d’authentification partagées par l’application.

import { useContext } from 'react'
//Importe useContext, le hook React qui permet de lire la valeur d’un contexte.

import { AuthContext } from '@/app/context/AuthContext'
//Importe le contexte qui contient les informations d’authentification, par exemple user, token, login et logout.
 
export function useAuth() {//Déclare et exporte useAuth, pour que d’autres composants puissent l’utiliser.

  const context = useContext(AuthContext)
  //Lit la valeur fournie par le AuthProvider parent. Si cette valeur change, le composant qui utilise useAuth() est actualisé.//
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider')
    //Vérifie que le composant est bien placé sous <AuthProvider>. Sinon, le hook lance une erreur explicite plutôt que de retourner une valeur manquante.
  }
  //Renvoie les données et fonctions du contexte. Un composant peut alors écrire :
  return context
}
 
