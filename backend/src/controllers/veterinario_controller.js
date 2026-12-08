// en controllers se hace la lógica o funciones que se van a usar cuando se mande a una ruta
import { crearTokenJWT } from "../../middlewares/JWT.js"
import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import Veterinario from "../models/Veterinario.js"

const registro = async (req, res) => {
    try {
        // Paso 1
        const { email, password } = req.body
        // Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg: "Lo sentimos, debes llenar todos los campos"
        })

        const verificarEmailDB = await Veterinario.findOne({ email })

        if (verificarEmailDB) return res.status(400).json({
            msg: "Lo sentimos, el email ya se encuentra registrado"
        })
        // Paso 3
        const nuevoVeterinario = new Veterinario(req.body)

        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)
        const token = nuevoVeterinario.createToken()
        await sendMailToRegister(email,token)
        await nuevoVeterinario.save()
        // Paso 4
        res.status(201).json({
            msg: "Registro exitoso"
        })
    } catch (error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const confirmarMail = async (req, res) => {
    try {
        // Paso 1
        const { token } = req.params
        // Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if (!veterinarioBDD) return res.status(400).json({ msg : "Token inválido o cuenta ya confirmada"})
        // Paso 3
        veterinarioBDD.token = null
        veterinarioBDD.confirmEmail=true
        
        await veterinarioBDD.save()
        
        // Paso 4
        res.status(200).json({
            msg : "Cuenta confirmada correctamente"
        })
    } catch (error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const recuperarPassword = async (req, res) => {
    try {
        // Paso 1
        const { email } = req.body
        // Paso 2
        if (!email) return res.status(400).json({
            msg: "Debes ingresar un correo electrónico"
        })
        const veterinarioBDD = await Veterinario.findOne({ email })
        if (!veterinarioBDD) return res.status(404).json({
            msg: "El usuario no se encuentra registrado"
        })
        // Paso 3
        const token = veterinarioBDD.createToken()
        veterinarioBDD.token = token
        await sendMailToRecoveryPassword(email, token)
        await veterinarioBDD.save()
        // Paso 4
        res.status(200).json({
            msg: "Revisa tu correo electrónico para restablecer tu contraseña"
        })
    } catch (error) {
        res.status(500).json({
            msg: `❌Error en el servidor - ${error}`
        })
    }
}

const comprobarTokenPassword = async (req, res) => {
    try {
        // Paso 1
        const { token } = req.params
        // Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if (veterinarioBDD?.token !== token) return res.status(404).json({
            msg : "Lo sentimos no puede validar la cuenta"
        })
        // Paso 3
        
        // Paso 4
        res.status(200).json({
            msg : "Token confirmado, ya puedes crear tu nuevo password"
        })
    } catch(error) {
        res.status(500).json({
            msg: `❌Error en el servidor - ${error}`
        })
    }
}

const crearNuevoPassword = async (req, res) => {
    try {
        // Paso 1
        const { token } = req.params
        const { password, confirmPassword } = req.body
        // Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg: "Lo sentimos, debes llenar todos los campos"
        })

        if (!token) return res.status(404).json({
            msg : "Token inválido"
        })

        const veterinarioBDD = await Veterinario.findOne({ token })

        if (veterinarioBDD?.token !== token) return res.status(404).json({
            msg : "Token no coincide"
        })     

        if (password !== confirmPassword) return res.status(400).json({
            msg : "Contraseñas no son iguales"
        })

        // Paso 3

        veterinarioBDD.password = await veterinarioBDD.encryptPassword(password)
        veterinarioBDD.token = null
        await veterinarioBDD.save()
        // Paso 4
        res.status(201).json({
            msg: "Cambio de contraseña exitoso"
        })
    } catch(error) {
        res.status(500).json({
            msg: `❌Error en el servidor - ${error}`
        })
    }
}

const login = async (req, res) => {
    try{
        //paso 1
        const { email, password } = req.body
        //paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg: "Lo sentimos, debes llenar todos los campos"})
        
        const veterinarioBDD = await Veterinario.findOne({email}).select("-status -__v") //tercera forma para enviar la informacion al frontend 

        if (!veterinarioBDD) return res.status(404).json({ msg : "El usuario no se encuentra registrado"})
        
        if (!veterinarioBDD.confirmEmail) return res.status(403).json({ msg : "Debes verificar tu cuenta antes de iniciar sesión" })

    
        const verificarPassword = await veterinarioBDD.matchPassword(password)
        if (!verificarPassword) return res.status(401).json({ msg : "El password no es correcto "})

        //paso 3
        const {nombre, apellido,direccion,telefono,_id,rol} = veterinarioBDD
        const token = crearTokenJWT(veterinarioBDD._id, veterinarioBDD.rol)


        //paso 4
        res.status(200).json({
            token,
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email:veterinarioBDD.email,
        })


    }catch(error){
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const perfil = (req, res) => {
    try{
        //paso 1
        //paso 2
        //paso 3
        const {token,confirmEmail,createdAt,updatedAt,__v,...datosPerfil} = req.veterinarioHeader
        //paso 4
        res.status(200).json(datosPerfil)


    }catch(error){
        res.status(500).json({msg: `❌ Error en el servidor - ${error}`})
    }
}

export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword,
    login,
    perfil
}