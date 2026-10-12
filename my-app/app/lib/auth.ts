import jwt from 'jsonwebtoken'


type DecodedToken ={
    userId: number,
    role: string
}


/**
 * Extrait, vérifie et decode  le token JWT depuis le header Authorization d'une requête.
 * Renvoie { userId, role } si le token est valide, sinon lève une erreur.
 */

export function getAuthUser(request: Request): DecodedToken { //getAuthUser contient {userId, userRole}
    const authorization = request.headers.get('authorization')
    if(!authorization || !authorization.startsWith('Bearer ')){
        throw new Error('ACCES NON AUTORISE')
    }
    const token = authorization.replace('Bearer ', '')
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as DecodedToken
        return decoded 
    }
    catch(error){
        throw new Error('ACCES NON AUTORISE')
    }
}


// Verification que c'est bien l'admin
export function requireAdmin(authUser: { userId: number; role: string }) {
  if (authUser.role !== 'admin') {
    throw new Error('FORBIDDEN_NOT_ADMIN')
  }
}