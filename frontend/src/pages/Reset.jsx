/* eslint-disable no-unused-vars */
import logoDog from '../assets/dog-hand.webp'
import { useState, useEffect } from 'react'
import { useFetch } from '../hooks/useFetch'
import { useParams, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { ToastContainer } from 'react-toastify'

const Reset = () => {
    const [tokenback, setTokenBack] = useState(false)
    const { token } = useParams()
    const navigate = useNavigate()
    const { fetchDataBackend } = useFetch()
    const { register, handleSubmit, watch, formState: { errors } } = useForm()

    useEffect(() => {
        const verifyToken = async () => {
            const url = `${import.meta.env.VITE_BACKEND_URL}/comprobar/${token}`
            const response = await fetchDataBackend(url)
            if (response) setTokenBack(true)
        }
        verifyToken()
    }, [])

    const changePassword = async (dataForm) => {
        const url = `${import.meta.env.VITE_BACKEND_URL}/nuevo/${token}`
        const response = await fetchDataBackend(url, dataForm, "POST")
        if (response) {
            setTimeout(() => {
                navigate('/login')
            }, 2000)
        }
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <ToastContainer />

            <h1 className="text-3xl font-semibold mb-2 text-center text-gray-500">
                Bienvenido nuevamente
            </h1>
            <small className="text-gray-400 block my-4 text-sm">
                Por favor, ingrese los siguientes datos
            </small>
            <img
                className="object-cover h-80 w-80 rounded-full border-4 border-solid border-slate-600"
                src={logoDog}
                alt="image description"
            />

            {tokenback && (
                <form className="w-80" onSubmit={handleSubmit(changePassword)}>
                    <div className="mb-1">
                        {/* Campo nueva contraseña */}
                        <label className="mb-2 block text-sm font-semibold">Nueva contraseña</label>
                        <input
                            type="password"
                            placeholder="Ingresa tu nueva contraseña"
                            className="block w-full rounded-md border border-gray-300 py-1 px-1.5 text-gray-500"
                            {...register("password", {
                                required: "La nueva contraseña es obligatoria",
                                minLength: { value: 6, message: "Mínimo 6 caracteres" }
                            })}
                        />
                        {errors.password && <p className="text-red-800 text-xs mt-1">{errors.password.message}</p>}

                        {/* Campo repetir contraseña */}
                        <label className="mt-3 mb-2 block text-sm font-semibold">Confirmar contraseña</label>
                        <input
                            type="password"
                            placeholder="Repite tu contraseña"
                            className="block w-full rounded-md border border-gray-300 py-1 px-1.5 text-gray-500"
                            {...register("confirmpassword", {
                                required: "Debes confirmar tu contraseña",
                                validate: (value) => value === watch("password") || "Las contraseñas no coinciden"
                            })}
                        />
                        {errors.confirmpassword && <p className="text-red-800 text-xs mt-1">{errors.confirmpassword.message}</p>}
                    </div>

                    <div className="mb-3">
                        <button className="bg-gray-600 text-slate-300 border py-2 w-full rounded-xl mt-5 hover:scale-105 duration-300 hover:bg-gray-900 hover:text-white">
                            Enviar
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

export default Reset