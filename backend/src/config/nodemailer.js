import nodemailer from "nodemailer"
import dotenv from "dotenv"
dotenv.config()

const port = Number(process.env.PORT_MAILTRAP)

const transporter = nodemailer.createTransport({
    host: process.env.HOST_MAILTRAP,
    port,
    secure: port === 465,
    auth: {
        user: process.env.USER_MAILTRAP,
        pass: process.env.PASS_MAILTRAP,
    },
})

const sendMail = async (to, subject, html) => {
    const requiredConfig = ["HOST_MAILTRAP", "PORT_MAILTRAP", "USER_MAILTRAP", "PASS_MAILTRAP"]
    const missingConfig = requiredConfig.filter((key) => !process.env[key])

    if (missingConfig.length) {
        throw new Error(`Falta configurar: ${missingConfig.join(", ")}`)
    }

    const from = process.env.MAIL_FROM || '"SMARTVET" <admin@vet.com>'
    if (!process.env.MAIL_FROM) {
        console.warn("MAIL_FROM no está configurado; se usará el remitente de pruebas.")
    }

    const info = await transporter.sendMail({
        from,
        to,
        subject,
        html,
    })
    console.log("✅ Email enviado:", info.messageId)
}

export default sendMail