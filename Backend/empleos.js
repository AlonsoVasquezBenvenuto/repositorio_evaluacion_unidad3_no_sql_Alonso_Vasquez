const mongoose = require('mongoose');

const empleoSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    empresa: {
        type: String,
        required: true
    },
    cargo: {
        type: String,
        required: true
    },
    fechaIngreso: {
        type: Date,
        required: true
    },
    salario: {
        type: Number,
        required: true,
        min: 0
    },
    modalidad: {
        type: String,
        enum: ['Presencial', 'Hibrido', 'Remoto'],
        required: true
    },
    departamento: {
        type: String,
        required: true
    },
    supervisor: {
        type: String,
        required: true
    },
    jornada: {
        type: String,
        enum: ['Completa', 'Parcial', 'Por Horas'],
        required: true
    },
    estado: {
        type: String,
        enum: ['Activo', 'Inactivo', 'Vacaciones', 'Licencia'],
        default: 'Activo'
    },
    fechaRegistro: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Empleo', empleoSchema, 'empleos');