export function useAuth() {


    let user = {    
        role : "user"
    }
    
    let loading = true
    
    function logout (){
        return "logout"
    } ;



    return { user, loading, logout };
}