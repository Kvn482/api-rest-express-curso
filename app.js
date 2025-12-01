const inicioDebug = require('debug')('app:inicio')
const dbDebug = require('debug')('app:db')

const express = require('express')
// const logger = require('./logger')
const Joi = require('joi');
const morgan = require('morgan');
const config = require('config')

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'))

console.log(`Aplicacion: ${config.get('nombre')}`)
console.log(`BD server: ${config.get('configDB.host')}`)

// app.use(logger)

if (app.get('env') === 'development') {
    app.use(morgan('tiny'))
    // console.log('morgan habilitado')
    inicioDebug('morgan habilitado')
}

dbDebug('Conectando con la bd...')

// app.use(function (req, res, next) {
//     console.log('Autenticando........')
//     next()
// })

const usuarios = [
    { id: 1, nombre: 'Glover' },
    { id: 2, nombre: 'Pablo' },
    { id: 3, nombre: 'Ana' }
]

app.get('/', (req, res) => {
    res.send('HOLA, este es el inicio')
})

app.get('/api/usuarios', (req, res) => {
    res.send(usuarios)
})

app.get('/api/usuarios/:id', (req, res) => {
    let usuario = existeUsuario(req.params.id)
    if (!usuario) res.status(404).send('El usuario no fue encontrado')
    res.send(usuario)
})

app.post('/api/usuarios', (req, res) => {

    const { error, value } = validarUsuario(req.body.nombre)

    if (!error) {
        const usuario = {
            id: usuarios.length + 1,
            nombre: value.nombre
        }
        usuarios.push(usuario)
        res.send(usuario)
    } else {
        const mensaje = error.details[0].message
        res.status(400).send(mensaje)
    }

})

app.put('/api/usuarios/:id', (req, res) => {

    let usuario = existeUsuario(req.params.id)
    if (!usuario) {
        res.status(404).send('El usuario no fue encontrado')
        return
    }

    const { error, value } = validarUsuario(req.body.nombre)

    if (error) {
        const mensaje = error.details[0].message
        res.status(400).send(mensaje)
        return
    }

    usuario.nombre = value.nombre
    res.send(usuario)

})

app.delete('/api/usuarios/:id', (req, res) => {
    let usuario = existeUsuario(req.params.id)
    if (!usuario) {
        res.status(404).send('El usuario no fue encontrado')
        return
    }

    const index = usuarios.indexOf(usuario)
    usuarios.splice(index, 1)

    res.send(usuario)
})

const port = process.env.PORT || 3000

app.listen(port, () => {
    console.log(`Escuchando en el puerto 3000`)
})


const existeUsuario = (id) => {
    return usuarios.find((u => u.id === Number(id)))
}

const validarUsuario = (name) => {
    const schema = Joi.object({
        nombre: Joi.string()
            .min(3)
            .required()
    })

    return schema.validate({ nombre: name })
}