export function useAuth() {


    let user = {    
        role : "Admin"
    }, loading = true
    
    function logout (){
        return "logout"
    } ;



    return { user, loading, logout };
}