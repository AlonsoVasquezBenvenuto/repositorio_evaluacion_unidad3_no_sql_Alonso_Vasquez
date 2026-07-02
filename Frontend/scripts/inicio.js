window.onload = function () {
    obtenerUsuarios();
}

async function obtenerUsuarios() {
    try {
        const respuesta = await fetch("http://localhost:3000/listadoUsuarios");
        if (!respuesta.ok) {
            throw new Error('Error al obtener usuarios: ' + respuesta.status);
        }
        
        const datos = await respuesta.json();
        console.log('Datos recibidos:', datos);

        // Verificar que datos sea un array
        if (!Array.isArray(datos)) {
            console.error('Los datos no son un array:', datos);
            return;
        }

        // Destruir DataTable existente si existe
        if ($.fn.DataTable.isDataTable('#tablaUsuarios')) {
            $('#tablaUsuarios').DataTable().destroy();
        }

        // Inicializar DataTable correctamente
        $('#tablaUsuarios').DataTable({
            data: datos,
            columns: [
                { data: 'nombre' },
                { data: 'correo' },
                { 
                    data: 'fechaNacimiento',
                    render: function(data) {
                        if (!data) return '';
                        return new Date(data).toLocaleDateString('es-CL');
                    }
                },
                { 
                    data: 'gentilicio',
                    render: function(data) {
                        return data ? data.nombre : 'No especificado';
                    }
                },
                { 
                    data: 'tecnologias',
                    render: function(data) {
                        if (!data || !Array.isArray(data)) return '';
                        return data.join(', ');
                    }
                },
                { 
                    data: 'genero',
                    render: function(data) {
                        const generos = {
                            'M': 'Masculino',
                            'F': 'Femenino',
                            'O': 'Otro'
                        };
                        return generos[data] || data;
                    }
                }
            ],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 10,
            responsive: true
        });

    } catch (error) {
        console.log('Ha ocurrido el siguiente error: ', error);
        alert('Error al cargar los datos: ' + error.message);
    }
}