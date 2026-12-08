import jwt from 'jsonwebtoken'
import Veterinario from '../src/models/Veterinario.js'

const crearTokenJWT=(id,rol)=>{
    return jwt.sign({id,rol},process.env.JWT_SECRET,{expiresIn:"1d"})
    //aqui mandamos la informacion que queremos encriptar
    //parte 2 es la clave privada, para poder desincriptar la informacion
    //ahi podemos cambiar el tiempo de expiracion 
    //aqui no debemos mandar informacion sensible, que no comprometa la informacion de los usuarios
    //el frontend va a enviar el token y nosotros debemos verificarlo

}

const verificarTokenJWT = async (req, res, next) => {
    try {
        // Obtener el token desde la cabecera
        // authorization = Bearer ABCD12345, esta cadena se va a almacenar en la variable authorization
            const { authorization } = req.headers

        if (!authorization) return res.status(401).json({ msg: "Acceso denegado: token no proporcionado" })
            //vamos a hacer una verificacion de que existe el token 

        // authorization = Bearer ABCD12345
        // [Bearer ABCD12345]
        // ABCD12345
        // token = ABCD12345
        const token = authorization.split(" ")[1]
        //split saca las dos partes de la cadena y nos da un arreglo con las palabras y con los numeros y el [1] nos da la segunda parte del arreglo

        const { id, rol } = jwt.verify(token, process.env.JWT_SECRET)
        //ahora la pasamos por la libreria y pasamos por el verify 

        if (rol === "veterinario") {
            const veterinarioBDD = await Veterinario.findById(id).select("-password").lean() // aqui decimos que no queremos que se envie el password al frontend
            if (!veterinarioBDD) return res.status(401).json({ msg: "Usuario no encontrado" })
                //si no tenemos eso terminamos la ejecucion y mandamos un mensaje de error
            // Otorgarle el gafete
            req.veterinarioHeader = veterinarioBDD
            next()
            //
        }
    } catch (error) {
        console.log(error)
        return res.status(401).json({ msg: `Token inválido o expirado - ${error}` })
    }
}
export { 
    crearTokenJWT, 
    verificarTokenJWT
 }