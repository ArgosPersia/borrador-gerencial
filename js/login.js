// Lista de usuarios simulados
const usuarios = [
    {
        correo: "julano@gco.com",
        password: "12345",
        nombre: "Julano julano",
        area: "Analítica – Contraloría"
    },
    {
        correo: "maria@textiles.com",
        password: "abc123",
        nombre: "María Torres",
        area: "Producción – Costos"
    },
    {
        correo: "luis@textiles.com",
        password: "log2025",
        nombre: "Luis Restrepo",
        area: "Logística – Inventarios"
    }
];

// Capturamos el formulario
const form = document.getElementById('loginForm');
const mensajeError = document.getElementById('mensaje-error');

// Escuchamos el evento submit (cuando el usuario hace clic en iniciar sesión)
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Evita que se recargue la página

    const correo = document.getElementById('correo').value.trim();
    const password = document.getElementById('password').value.trim();

    // Buscar usuario en la lista
    const usuarioEncontrado = usuarios.find(u => u.correo === correo && u.password === password);

    if (usuarioEncontrado) {
        // Guardamos los datos del usuario activo en el almacenamiento local
        localStorage.setItem('usuarioActivo', JSON.stringify(usuarioEncontrado));
        // Redirigimos al panel principal
        window.location.href = "panel.html";
    } else {
        mensajeError.textContent = "Correo o contraseña incorrectos.";
    }
});
