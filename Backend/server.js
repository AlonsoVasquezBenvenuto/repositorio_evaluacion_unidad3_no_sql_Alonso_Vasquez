const express = require('express'); 
const cors = require('cors'); 
const mongoose = require('mongoose'); 
const bcrypt = require('bcryptjs');
const Empleo = require('./empleos.js');

const app = express();

app.use(cors());
app.use(express.json());
// CORREGIDO: Agregar barra entre __dirname y Frontend
app.use(express.static(__dirname));
app.use(express.static(__dirname + '/Frontend'));

mongoose.connect('mongodb://127.0.0.1:27017/test', {}) 
    .then(() => console.log('Conexion Exitosa con MongoDB!'))
    .catch((err) => console.log('No se ha podido establecer la conexion con el servidor ', err));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en el puerto: ${PORT}`));

const comuna = new mongoose.Schema({
    codigo_comuna: String,
    nombre_comuna: String,
    codigo_postal: String,
    nombre_region: String
});
const Comuna = mongoose.model('Comuna', comuna, 'comunas');

const direccionSchema = new mongoose.Schema({
    comuna: { type: String, required: true },
    calle: { type: String, required: true },
    numero: { type: String, required: true },
    departamento: { type: String }
});

const usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    rut: { type: String, required: true, unique: true },
    correo: { type: String, required: true, unique: true },
    telefono: { type: String },
    fechaNacimiento: { type: Date, required: true },
    nacionalidad: { type: String, required: true },
    genero: { type: String, enum: ['M', 'F', 'O'], required: true },
    tecnologias: { type: [String], default: [] },
    direccion: { type: direccionSchema, required: true },
    contrasena: { type: String, required: true },
    fechaRegistro: { type: Date, default: Date.now },
    activo: { type: Boolean, default: true }
});

const paisSchema = new mongoose.Schema({
    nombre: String,
    iso2: String,
    iso3: String,
    codigoPais: String,
    nacionalidad: String
});

const Usuario = mongoose.model('Usuario', usuarioSchema, 'usuarios');
const Pais = mongoose.model('Pais', paisSchema, 'paises');

app.post('/guardarUsuario', async (req, res) => {
    try {
        const { 
            nombre, 
            rut, 
            correo, 
            telefono, 
            fechaNacimiento, 
            nacionalidad, 
            genero,
            tecnologias, 
            direccion, 
            contrasena 
        } = req.body;

        const salt = await bcrypt.genSalt(10);
        const contrasenaHash = await bcrypt.hash(contrasena, salt);

        const nuevoUsuario = new Usuario({
            nombre,
            rut,
            correo,
            telefono: telefono || '',
            fechaNacimiento: new Date(fechaNacimiento),
            nacionalidad,
            genero,
            tecnologias: tecnologias || [], 
            direccion: {
                comuna: direccion.comuna,
                calle: direccion.calle,
                numero: direccion.numero,
                departamento: direccion.departamento || ''
            },
            contrasena: contrasenaHash,
            fechaRegistro: new Date(),
            activo: true
        });

        await nuevoUsuario.save();
        res.status(201).json({ 
            message: 'Usuario registrado exitosamente.',
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                rut: nuevoUsuario.rut,
                correo: nuevoUsuario.correo,
                tecnologias: nuevoUsuario.tecnologias
            }
        });
    } catch (err) {
        console.error('Error al guardar usuario:', err);
        res.status(500).json({ 
            message: 'No ha sido posible almacenar los datos.', 
            error: err.message 
        });
    }
});

app.post('/guardarEmpleo', async (req, res) => {
    try {
        const {
            usuarioId,
            empresa,
            cargo,
            fechaIngreso,
            salario,
            modalidad,
            departamento,
            supervisor,
            jornada,
            estado
        } = req.body;

        if (!usuarioId || !empresa || !cargo || !fechaIngreso || !salario ||
            !modalidad || !departamento || !supervisor || !jornada) {
            return res.status(400).json({
                success: false,
                message: 'Faltan campos obligatorios'
            });
        }

        const usuarioExistente = await Usuario.findById(usuarioId);
        if (!usuarioExistente) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const nuevoEmpleo = new Empleo({
            usuario: usuarioId,
            empresa,
            cargo,
            fechaIngreso: new Date(fechaIngreso),
            salario,
            modalidad,
            departamento,
            supervisor,
            jornada,
            estado: estado || 'Activo'
        });

        await nuevoEmpleo.save();

        res.status(201).json({
            success: true,
            message: 'Empleo registrado exitosamente',
            data: nuevoEmpleo
        });

    } catch (error) {
        console.error('Error al guardar empleo:', error);
        res.status(500).json({
            success: false,
            message: 'No fue posible guardar el empleo',
            error: error.message
        });
    }
});

app.get('/listadoPaises', async (req, res) => {
    try {
        const paises = await Pais.find();
        res.status(200).json(paises);
    } catch (err) {
        res.status(500).json({ message: 'No ha sido posible obtener los paises.', error: err.message });
    }
});

app.get('/listadoComunas', async (req, res) => {
    try {
        const comunas = await Comuna.find();
        res.status(200).json(comunas);
    } catch (err) {
        res.status(500).json({ message: 'No ha sido posible obtener las comunas.', error: err.message });
    }
});

app.get('/listadoUsuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.aggregate([
            {
                $lookup: {
                    from: 'paises',
                    localField: 'nacionalidad',
                    foreignField: 'iso2',
                    as: 'gentilicio'
                }
            },
            {
                $unwind: {
                    path: '$gentilicio',
                    preserveNullAndEmptyArrays: true
                }
            }
        ]);
        res.status(200).json(usuarios);
    } catch (err) {
        res.status(500).json({ message: 'No ha sido posible obtener los usuarios.', error: err.message });
    }
});

app.get('/listadoEmpleos', async (req, res) => {
    try {
        const empleos = await Empleo.aggregate([
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'usuarioInfo'
                }
            },
            {
                $unwind: {
                    path: '$usuarioInfo',
                    preserveNullAndEmptyArrays: false
                }
            },
            {
                $project: {
                    _id: 1,
                    empresa: 1,
                    cargo: 1,
                    fechaIngreso: 1,
                    salario: 1,
                    modalidad: 1,
                    departamento: 1,
                    supervisor: 1,
                    jornada: 1,
                    estado: 1,
                    'usuarioInfo.nombre': 1,
                    'usuarioInfo.rut': 1,
                    'usuarioInfo.correo': 1,
                    'usuarioInfo.telefono': 1
                }
            },
            {
                $sort: { fechaIngreso: -1 }
            }
        ]);

        res.status(200).json({
            success: true,
            total: empleos.length,
            data: empleos
        });

    } catch (error) {
        console.error('Error al listar empleos:', error);
        res.status(500).json({
            success: false,
            message: 'No fue posible obtener los empleos',
            error: error.message
        });
    }
});

app.get('/listadoEmpleos/usuario/:usuarioId', async (req, res) => {
    try {
        const { usuarioId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de usuario invalido'
            });
        }

        const empleos = await Empleo.aggregate([
            {
                $match: { usuario: new mongoose.Types.ObjectId(usuarioId) }
            },
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'usuarioInfo'
                }
            },
            {
                $unwind: {
                    path: '$usuarioInfo',
                    preserveNullAndEmptyArrays: false
                }
            },
            {
                $project: {
                    _id: 1,
                    empresa: 1,
                    cargo: 1,
                    fechaIngreso: 1,
                    salario: 1,
                    modalidad: 1,
                    departamento: 1,
                    supervisor: 1,
                    jornada: 1,
                    estado: 1,
                    'usuarioInfo.nombre': 1,
                    'usuarioInfo.rut': 1,
                    'usuarioInfo.correo': 1
                }
            }
        ]);

        res.status(200).json({
            success: true,
            total: empleos.length,
            data: empleos
        });

    } catch (error) {
        console.error('Error al listar empleos del usuario:', error);
        res.status(500).json({
            success: false,
            message: 'No fue posible obtener los empleos del usuario',
            error: error.message
        });
    }
});

app.get('/listadoEmpleos/activos/:usuarioId', async (req, res) => {
    try {
        const { usuarioId } = req.params;

        const empleos = await Empleo.find({
            usuario: usuarioId,
            estado: 'Activo'
        }).select('empresa cargo salario modalidad departamento');

        res.status(200).json({
            success: true,
            total: empleos.length,
            data: empleos
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener empleos activos',
            error: error.message
        });
    }
});