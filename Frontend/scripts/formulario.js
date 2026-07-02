window.onload = function () {
    cargarPaises();
    cargarComunas();
}

function validar_formulario() {
    let inputNombre = $("#inputNombre");
    let inputRut = $("#inputRut");
    let inputEmail = $('#inputEmail');
    let inputTelefono = $('#inputTelefono');
    let fechaNacimiento = $('#inputFechaNac');
    let nacionalidad = $('#selectNacionalidad');
    let contrasena = $('#inputContrasena');
    let repetirContrasena = $('#inputRepetirContrasena');
    let genero = $('input[name="genero"]:checked').val();
    
    // CAPTURAR TECNOLOGÍAS SELECCIONADAS
    let tecnologias = $('input[name="tecnologias"]:checked').map(function() {
        return $(this).val();
    }).get();
    
    let comuna = $('#selectComuna');
    let calle = $('#inputCalle');
    let numero = $('#inputNumero');
    let departamento = $('#inputDepartamento');
    let formularioValido = true;

    // Validar todos los campos
    if (!validarInput(inputNombre)) formularioValido = false;
    if (!validarRut(inputRut)) formularioValido = false;
    if (!validarEmail(inputEmail)) formularioValido = false;
    if (!validarInput(fechaNacimiento)) formularioValido = false;
    if (!validarInput(nacionalidad)) formularioValido = false;
    if (!validarContrasena(contrasena)) formularioValido = false;
    if (!validarRepetirContrasena(repetirContrasena, contrasena)) formularioValido = false;
    if (!genero) {
        alert('Por favor, seleccione un género.');
        formularioValido = false;
    }
    if (!validarInput(comuna)) formularioValido = false;
    if (!validarInput(calle)) formularioValido = false;
    if (!validarInput(numero)) formularioValido = false;

    // Validar que al menos una tecnología esté seleccionada (opcional)
    if (tecnologias.length === 0) {
        alert('Por favor, seleccione al menos una tecnología.');
        formularioValido = false;
    }

    if (formularioValido) {
        // Construir objeto de datos
        const datos = {
            nombre: inputNombre.val().trim(),
            rut: inputRut.val().trim(),
            correo: inputEmail.val().trim(),
            telefono: inputTelefono.val().trim(),
            fechaNacimiento: fechaNacimiento.val(),
            nacionalidad: nacionalidad.val(),
            genero: genero,
            tecnologias: tecnologias, // <-- AGREGAR TECNOLOGÍAS
            direccion: {
                comuna: comuna.val(),
                calle: calle.val().trim(),
                numero: numero.val().trim(),
                departamento: departamento.val().trim() || ''
            },
            contrasena: contrasena.val()
        };

        console.log('Enviando datos:', datos);
        enviarFormulario(datos);
    } else {
        alert('Por favor, complete todos los campos del formulario correctamente.');
    }
}

// Nueva función para validar RUT chileno
function validarRut(input) {
    if (!validarInput(input)) return false;
    
    const rut = input.val().trim();
    const rutRegex = /^\d{7,8}-[\dkK]$/;
    
    if (!rutRegex.test(rut)) {
        input.addClass('is-invalid');
        alert('Formato de RUT inválido. Use el formato: 12345678-9');
        return false;
    }
    
    // Validar dígito verificador (algoritmo del RUT chileno)
    const [cuerpo, dv] = rut.split('-');
    let suma = 0;
    let multiplicador = 2;
    
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += parseInt(cuerpo[i]) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    
    const dvEsperado = 11 - (suma % 11);
    const dvCalculado = dvEsperado === 11 ? '0' : dvEsperado === 10 ? 'K' : dvEsperado.toString();
    
    if (dv.toUpperCase() !== dvCalculado) {
        input.addClass('is-invalid');
        alert('RUT inválido: el dígito verificador no coincide.');
        return false;
    }
    
    input.removeClass('is-invalid');
    return true;
}

// Función para enviar datos al servidor
async function enviarFormulario(datos) {
    try {
        const respuesta = await fetch("http://localhost:3000/guardarUsuario", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });

        const data = await respuesta.json();
        console.log('Respuesta del servidor:', data);

        if (respuesta.ok) {
            alert(data.message);
            window.location.href = 'inicio.html';
        } else {
            alert( data.message);
        }
    } catch (error) {
        console.error('Error al enviar formulario:', error);
        alert('Error de conexión. Verifica que el servidor esté corriendo.');
    }
}

// El resto de las funciones permanecen igual...
function validarInput(input) {
    if (input.val() === '' || input.val() === null) {
        input.addClass('is-invalid');
        return false;
    } else {
        input.removeClass('is-invalid');
        return true;
    }
}

function validarEmail(input) {
    if (validarInput(input)) {
        const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,5}$/;
        if (regexEmail.test(input.val())) {
            input.removeClass('is-invalid');
            return true;
        } else {
            input.addClass('is-invalid');
            alert('Correo electrónico inválido.');
            return false;
        }
    }
    return false;
}

function validarContrasena(input) {
    if (validarInput(input)) {
        const regexContrasena = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&.])([A-Za-z\d$@$!%*?&.]|[^ ]){8,15}$/;
        if (regexContrasena.test(input.val())) {
            input.removeClass('is-invalid');
            return true;
        } else {
            input.addClass('is-invalid');
            alert('La contraseña debe tener entre 8-15 caracteres, incluir mayúscula, minúscula, número y caracter especial.');
            return false;
        }
    }
    return false;
}

function validarRepetirContrasena(input, input2) {
    if (validarInput(input)) {
        if (input.val() === input2.val()) {
            input.removeClass('is-invalid');
            return true;
        } else {
            input.addClass('is-invalid');
            alert('Las contraseñas no coinciden.');
            return false;
        }
    }
    return false;
}

async function cargarPaises() {
    try {
        const respuesta = await fetch("http://localhost:3000/listadoPaises");
        if (!respuesta.ok) throw new Error(`Error HTTP: ${respuesta.status}`);
        
        const datos = await respuesta.json();
        const select = $('#selectNacionalidad');
        select.empty();
        select.append('<option value="" selected>Seleccione su país</option>');
        
        datos.forEach(pais => {
            select.append(`<option value="${pais.iso2}">${pais.nombre}</option>`);
        });
        
        console.log('Países cargados:', datos.length);
    } catch (error) {
        console.error('Error al cargar países:', error);
    }
}

async function cargarComunas() {
    try {
        const respuesta = await fetch("http://localhost:3000/listadoComunas");
        if (!respuesta.ok) throw new Error(`Error HTTP: ${respuesta.status}`);
        
        const datos = await respuesta.json();
        const select = $('#selectComuna');
        select.empty();
        select.append('<option value="" selected>Seleccione su comuna</option>');
        
        datos.forEach(comuna => {
            select.append(`<option value="${comuna.codigo_comuna}">${comuna.nombre_comuna}</option>`);
        });
        
        console.log('Comunas cargadas:', datos.length);
    } catch (error) {
        console.error('Error al cargar comunas:', error);
    }
}