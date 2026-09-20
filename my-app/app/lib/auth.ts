import jwt from 'jsonwebtoken'


type DecodedToken ={
    userId: number,
    role: string
}


/**
 * Extrait, vérifie et decode  le token JWT depuis le header Authorization d'une requête.
 * Renvoie { userId, role } si le token est valide, sinon lève une erreur.
 */

export function getAuthUser(request: Request): DecodedToken {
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