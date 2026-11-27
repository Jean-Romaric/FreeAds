export function useAuth() {


    let user = {    
        role : "admin"
    }, loading = false
    
    function logout (){
        return "logout"
    } ;



    return { user, loading, logout };
}