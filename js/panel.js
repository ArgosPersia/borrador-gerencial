document.addEventListener('DOMContentLoaded', () => {
    const usuario = JSON.parse(localStorage.getItem('usuarioActivo'));

    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('saludo').textContent = `Hola, ${usuario.nombre}`;
    document.getElementById('area').textContent = `Área: ${usuario.area}`;

    const btnFormulario = document.getElementById('btnFormulario');
    const btnGraficos = document.getElementById('btnGraficos');
    const btnSalir = document.getElementById('btnSalir');
    const contenido = document.getElementById('contenido');

    let graficoProduccion, graficoRentabilidad;

    // ==== FORMULARIO ====
    function mostrarFormulario() {
        btnFormulario.classList.add('active');
        btnGraficos.classList.remove('active');

        const hoy = new Date().toISOString().split('T')[0];

        contenido.innerHTML = `
        <div class="formulario">
            <h2>📋 Registro de Datos - ${usuario.area}</h2>
            <form id="formDatos">
                <div class="form-grupo">
                    <label>Fecha del registro</label>
                    <input type="date" id="fecha" value="${hoy}" required>
                </div>
                <div class="form-grupo">
                    <label>Producción mensual (unidades)</label>
                    <input type="number" id="produccion" required>
                </div>
                <div class="form-grupo">
                    <label>Costo de materiales ($)</label>
                    <input type="number" id="costo" required>
                </div>
                <div class="form-grupo">
                    <label>Gastos operativos ($)</label>
                    <input type="number" id="gastos" required>
                </div>
                <div class="form-grupo">
                    <label>Rentabilidad (%)</label>
                    <input type="number" id="rentabilidad" required>
                </div>
                <div class="form-grupo">
                    <label>Observaciones</label>
                    <textarea id="observaciones" rows="3"></textarea>
                </div>
                <button class="btn-guardar" type="submit">Guardar Datos</button>
            </form>
        </div>
        `;

        const form = document.getElementById('formDatos');
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const datos = {
                fecha: document.getElementById('fecha').value,
                produccion: Number(document.getElementById('produccion').value),
                costo: Number(document.getElementById('costo').value),
                gastos: Number(document.getElementById('gastos').value),
                rentabilidad: Number(document.getElementById('rentabilidad').value),
                observaciones: document.getElementById('observaciones').value,
                usuario: usuario.nombre,
                area: usuario.area
            };

            // Guardar solo el último registro
            localStorage.setItem('ultimoRegistro', JSON.stringify(datos));

            mostrarModal("✅ Datos guardados", "Se guardó correctamente. Ahora puedes ver el gráfico actualizado.");
            form.reset();
            document.getElementById('fecha').value = hoy;

            // Actualizar gráfico automáticamente después de guardar
            mostrarGraficos();
        });
    }

    // ==== GRÁFICOS ====
    function mostrarGraficos() {
        btnGraficos.classList.add('active');
        btnFormulario.classList.remove('active');

        const registro = JSON.parse(localStorage.getItem('ultimoRegistro'));

        if (!registro || registro.usuario !== usuario.nombre) {
            contenido.innerHTML = `<h2>📊 Gráficos de análisis</h2><p>No hay datos registrados aún.</p>`;
            return;
        }

        const etiquetas = [registro.fecha];
        const produccion = [registro.produccion / 1000000]; // en M
        const costos = [registro.costo / 1000000];
        const rentabilidad = [registro.rentabilidad];

        contenido.innerHTML = `
            <h2>📊 Gráficos de Análisis</h2>
            <div class="grafico-contenedor">
                <canvas id="graficoProduccion"></canvas>
            </div>
            <div class="grafico-contenedor">
                <canvas id="graficoRentabilidad"></canvas>
            </div>
        `;

        if (graficoProduccion) graficoProduccion.destroy();
        if (graficoRentabilidad) graficoRentabilidad.destroy();

        // Producción vs Costo
        graficoProduccion = new Chart(document.getElementById('graficoProduccion').getContext('2d'), {
            type: 'bar',
            data: {
                labels: etiquetas,
                datasets: [
                    { label: 'Producción (M unidades)', data: produccion.map(p => p.toFixed(2)), backgroundColor: '#0074d9' },
                    { label: 'Costo de Materiales (M $)', data: costos.map(c => c.toFixed(2)), backgroundColor: '#ff6384' }
                ]
            },
            options: {
                responsive: true,
                plugins: { title: { display: true, text: 'Producción vs Costo de Materiales (M)' }, legend: { position: 'top' } },
                scales: { y: { beginAtZero: true, ticks: { callback: v => v + 'M' } } }
            }
        });

        // Rentabilidad tipo montaña
        const ctx2 = document.getElementById('graficoRentabilidad').getContext('2d');
        const gradient = ctx2.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(0,116,217,0.4)');
        gradient.addColorStop(1, 'rgba(0,116,217,0.05)');

        graficoRentabilidad = new Chart(ctx2, {
            type: 'line',
            data: {
                labels: etiquetas,
                datasets: [{
                    label: 'Rentabilidad (%)',
                    data: rentabilidad,
                    borderColor: '#0074d9',
                    backgroundColor: gradient,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                plugins: { title: { display: true, text: 'Evolución de la Rentabilidad' }, legend: { position: 'top' } },
                scales: { y: { beginAtZero: true, ticks: { callback: v => v + '%' } } }
            }
        });
    }

    // ==== EVENTOS DE BOTONES ====
    btnFormulario.addEventListener('click', mostrarFormulario);
    btnGraficos.addEventListener('click', mostrarGraficos);
    btnSalir.addEventListener('click', () => {
        localStorage.removeItem('usuarioActivo');
        localStorage.removeItem('ultimoRegistro'); 
        window.location.href = "index.html";
    });

    // Mostrar formulario al inicio
    mostrarFormulario();
});

// ==== MODAL ====
function mostrarModal(titulo, mensaje) {
    const modal = document.getElementById("modal");
    modal.querySelector("#modal-titulo").textContent = titulo;
    modal.querySelector("#modal-texto").textContent = mensaje;
    modal.style.display = "flex";

    const btn = document.getElementById("modal-btn");
    btn.onclick = () => modal.style.display = "none";

    modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });
}
