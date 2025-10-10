const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json({ limit: '30mb' }));

let aliados = [];
let cupones = [];
let idAliado = 1;
let idCupon = 1000;

// Listar aliados
app.get('/aliados', (req, res) => {
  res.json(aliados);
});

// Crear aliado
app.post('/aliados', (req, res) => {
  const { nombre, color, logoAliado, logoTuMarca, alias, contacto, estado, fechaAlta } = req.body;
  const aliado = { id: idAliado++, nombre, color, logoAliado, logoTuMarca, alias, contacto, estado, fechaAlta };
  aliados.push(aliado);
  res.json(aliado);
});

// Editar aliado
app.put('/aliados/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = aliados.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ mensaje: 'Aliado no encontrado' });
  aliados[index] = { ...aliados[index], ...req.body };
  res.json(aliados[index]);
});

// Eliminar aliado
app.delete('/aliados/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = aliados.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ mensaje: 'Aliado no encontrado' });
  aliados = aliados.filter(a => a.id !== id);
  res.json({ mensaje: 'Aliado eliminado' });
});

// Crear cupones
app.post('/cupones', (req, res) => {
  const { aliadoId, descripcion, fechaInicio, fechaFin, usos, cantidad } = req.body;
  const aliado = aliados.find(a => a.id === parseInt(aliadoId));
  if (!aliado) return res.status(404).json({ mensaje: 'Aliado no encontrado' });
  let creados = [];
  for (let i = 0; i < (cantidad || 1); i++) {
    const serial = 'CP' + (idCupon++);
    const cupon = {
      serial,
      aliadoId: aliado.id,
      aliadoNombre: aliado.nombre,
      logoAliado: aliado.logoAliado,
      logoTuMarca: aliado.logoTuMarca,
      aliadoColor: aliado.color,
      descripcion,
      fechaInicio,
      fechaFin,
      usos,
      estado: 'vigente',
      nombreCliente: '',
      whatsapp: ''
    };
    cupones.push(cupon);
    creados.push(cupon);
  }
  res.json({ creados });
});

// Consultar cupones por aliado
app.get('/cupones/:aliadoId', (req, res) => {
  const aliCupones = cupones.filter(c => c.aliadoId === parseInt(req.params.aliadoId));
  res.json(aliCupones);
});

// Redimir cupón
app.post('/redimir', (req, res) => {
  const { serial, aliadoId, nombreCliente, whatsapp } = req.body;
  const cupon = cupones.find(c => c.serial === serial && c.aliadoId === parseInt(aliadoId));
  if (!cupon) return res.status(404).json({ mensaje: 'Cupón no encontrado' });
  if (cupon.estado !== 'vigente') return res.status(400).json({ mensaje: 'Cupón inválido o ya redimido' });
  cupon.estado = 'redimido';
  cupon.nombreCliente = nombreCliente;
  cupon.whatsapp = whatsapp;
  res.json({ mensaje: 'Cupón redimido correctamente', cupon });
});

const buildPath = path.join(__dirname, 'frontend', 'build');
app.use(express.static(buildPath));

// Catch-all: sirve index.html para rutas que no sean API
app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

app.listen(4000, () => {
  console.log('Servidor en puerto 4000');
});