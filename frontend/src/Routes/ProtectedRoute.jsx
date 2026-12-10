import { Navigate, Outlet } from "react-router";    
import storeAuth from "../context/storeAuth";


const ProtectedRoute = () => {
    const {token} = storeAuth()
    //Estamos diciendo que extiste algo en esa variable token cargamos el outlet sino vamo con el replace, si tiene algo se carga el outlet, si no tiene informacion se va a login, y luego se aplica el replace
    //Outlet es la porcion dinamica, la que va cambiando dinamicamicame tipicamente esta en el centro, es lo que vamos scroleando 
    // si existe un token quiero que la paginas se vayan renderizando mientras que en la otra es que se vaya al login. El replace hace que se borre el historial de lo ocupado 
    return token ? <Outlet/>: <Navigate to = "/login" replace />
}



export default ProtectedRoute