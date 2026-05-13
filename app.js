
const inicioSesion = document.getElementById('inicio_sesion');
const registro = document.getElementById('registro');
const transferencias = document.getElementById('transferencias');
let sesionActiva = null;

const usuarios = [
    { rut: '12345678-9', nombre: 'Juan Pérez', numeroCuenta: 444545267456, password: 'password123', saldo: 1000 },
    { rut: '98765432-1', nombre: 'María Gómez', numeroCuenta: 444545267457, password: 'password456', saldo: 2000 },
    { rut: '11111111-1', nombre: 'Carlos Rodríguez', numeroCuenta: 444545267458, password: 'password789', saldo: 3000 },
    { rut: 'admin', nombre: 'admin', numeroCuenta: 444536567458, password: 'admin', saldo: 9999999 }
]


function esMontoValido(monto) {
    return typeof monto === "number" && monto > 0 && isFinite(monto);
}

async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
}
async function inicializarUsuarios() {
    for (let i = 0; i < usuarios.length; i++) {
        usuarios[i].password = await hashPassword(usuarios[i].password);
    }
}
inicializarUsuarios();
async function iniciarSesion(usuario, contraseña) {
    const hashIngresado = await hashPassword(contraseña);
    for (let i = 0; i < usuarios.length; i++) {
        if (usuarios[i].rut === usuario && usuarios[i].password === hashIngresado) {
            alert('Inicio de sesión exitoso');
            sesionActiva = usuarios[i];
            document.getElementById('panelUsuario').style.display = 'flex';
            document.body.style.paddingTop = '80px';
            document.getElementById('bienvenido').textContent = `Bienvenido, ${sesionActiva.nombre}`;
            document.getElementById('saldo').textContent = `Saldo: $${sesionActiva.saldo}`;
            document.getElementById('registro').style.display = 'none';
            document.getElementById('inicio_sesion').style.display = 'none';
            document.getElementById('info_nombre').textContent = `Nombre: ${sesionActiva.nombre}`;
            document.getElementById('info_rut').textContent = `RUT: ${sesionActiva.rut}`;
            document.getElementById('info_cuenta').textContent = `N° Cuenta: ${sesionActiva.numeroCuenta}`;
            document.getElementById('info_saldo').textContent = `Saldo: $${sesionActiva.saldo}`;
            mostrarSeccion('bienvenida');
            return;
        }
    }

    sesionActiva = null;
    alert('Usuario o contraseña incorrectos');

}


async function registrarUsuario(rut, nombre, numeroCuenta, password) {
    const passHasheada = await hashPassword(password);
    const nuevoUsuario = {
        rut: rut,
        nombre: nombre,
        numeroCuenta: numeroCuenta,
        password: passHasheada,
        saldo: 0
    };
    usuarios.push(nuevoUsuario);
    alert('Registro exitoso');
}

function transferirFondos(cuentaDestino, monto) {
    if (sesionActiva === null) {
        alert('Debes iniciar sesión para realizar una transferencia');
        return;
    } else {
        const usuarioDestino = usuarios.find(usuario => usuario.numeroCuenta === cuentaDestino);
        if (!usuarioDestino) {
            alert('Cuenta destino no encontrada');
            return;
        }
        if (!esMontoValido(monto)) {
            alert('Monto inválido. Debe ser un número positivo.');
            return;
        }
        if (sesionActiva.saldo < monto) {
            alert('Saldo insuficiente para realizar la transferencia');
            return;
        }
        if (usuarioDestino.rut === sesionActiva.rut) {
            alert('No puedes transferir fondos a tu propia cuenta');
            return;
        }
        sesionActiva.saldo -= monto;
        usuarioDestino.saldo += monto;
        alert('Transferencia realizada con éxito');
        document.getElementById('info_saldo').textContent = `Saldo: $${sesionActiva.saldo}`;
        document.getElementById('saldo').textContent = `Saldo: $${sesionActiva.saldo}`;
        document.getElementById('cuenta_destino').value = '';
        document.getElementById('monto').value = '';
    }
}

function pagarFacturas(concepto, monto) {
    if (sesionActiva) {
        if (!esMontoValido(monto)) {
            alert('Monto inválido. Debe ser un número positivo.');
            return;
        }
        if (sesionActiva.saldo < monto) {
            alert('Saldo insuficiente para pagar la factura');
            return;
        }
        sesionActiva.saldo -= monto;
        alert('Factura pagada con éxito');
        document.getElementById('saldo').textContent = `Saldo: $${sesionActiva.saldo}`;
        document.getElementById('info_saldo').textContent = `Saldo: $${sesionActiva.saldo}`;
        document.getElementById('concepto').value = '';
        document.getElementById('monto_factura').value = '';
    }
}

document.getElementById('btnInicio').addEventListener('click', async () => {
    const usuario = document.getElementById('rut').value;
    const contraseña = document.getElementById('contraseña').value;

    if (!usuario || !contraseña) {
        document.getElementById('resultado').textContent = 'Debes completar todos los campos';
        return;
    }
    await iniciarSesion(usuario, contraseña);
    const resultado = document.getElementById('resultado');
    if (sesionActiva) {
        resultado.textContent = `Bienvenido, ${sesionActiva.nombre}`;
    } else {
        resultado.textContent = 'Usuario o contraseña incorrectos';
    }
});

document.getElementById('btnRegistro').addEventListener('click', async () => {
    const rut = document.getElementById('rut_registro').value;
    const nombre = document.getElementById('nombre_registro').value;
    const numeroCuenta = Number(document.getElementById('numero_cuenta').value);
    const password = document.getElementById('contraseña_registro').value;

    if (!rut || !nombre || !numeroCuenta || !password) {
        alert('Todos los campos son obligatorios');
        return;
    }
    const rutExistente = usuarios.find(u => u.rut === rut);
    if (rutExistente) {
        alert('Ya existe un usuario con ese RUT');
        return;
    }

    await registrarUsuario(rut, nombre, numeroCuenta, password);
});

document.getElementById('btnTransferir').addEventListener('click', () => {
    if (sesionActiva) {
        const cuentaDestino = Number(document.getElementById('cuenta_destino').value);
        const monto = Number(document.getElementById('monto').value);
        transferirFondos(cuentaDestino, monto);

    } else {
        alert('Debes iniciar sesión para realizar una transferencia');
    }
});

document.getElementById('btnPagar').addEventListener('click', () => {
    if (sesionActiva) {
        const concepto = document.getElementById('concepto').value;
        const monto = Number(document.getElementById('monto_factura').value);
        if (!concepto) {
            alert('Debes ingresar un concepto');
            return;
        }

        pagarFacturas(concepto, monto);
    } else {
        alert('Debes iniciar sesión para pagar una factura');
    }
});
function mostrarSeccion(idMostrar) {
    const secciones = ['bienvenida', 'transferencias', 'pago'];
    secciones.forEach(id => {
        document.getElementById(id).style.display = 'none';
    });
    document.getElementById(idMostrar).style.display = 'block';
}

document.getElementById('btnIrTransferencia').addEventListener('click', () => {
    mostrarSeccion('transferencias');
});

document.getElementById('btnIrPago').addEventListener('click', () => {
    mostrarSeccion('pago');
});

document.getElementById('btnVolverTransferencia').addEventListener('click', () => {
    mostrarSeccion('bienvenida');
});

document.getElementById('btnVolverPago').addEventListener('click', () => {
    mostrarSeccion('bienvenida');
});
document.getElementById('mostrarRegistro').addEventListener('click', () => {
    document.getElementById('inicio_sesion').style.display = 'none';
    document.getElementById('registro').style.display = 'block';
});
document.getElementById('btnVolverLogin').addEventListener('click', () => {
    document.getElementById('registro').style.display = 'none';
    document.getElementById('inicio_sesion').style.display = 'block';
});