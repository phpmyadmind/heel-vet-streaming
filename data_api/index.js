
import http from 'http'
import express from 'express'
import { Server } from 'socket.io'
import dotenv from 'dotenv'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import eventsRoutes from './routes/events.js'
import usersRoutes from './routes/users.js'
import stationsRoutes from './routes/stations.js'
import questionsRoutes from './routes/questions.js'
import responsesRoutes from './routes/responses.js'
import dashboardRoutes from './routes/dashboard.js'
import settingsRoutes from './routes/settings.js'
import agendasRoutes from './routes/agendas.js'
import topicsRoutes from './routes/topics.js'
import surveysRoutes from './routes/surveys.js'
import runMigrations from './migrations.js'
import { ensureDatabaseExists, createPool, getPool } from './config/database.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5040

// Middleware para configurar CORS manualmente y permitir el acceso a la red privada
// app.use((req, res, next) => {
//   // Permitir cualquier origen
//   res.setHeader('Access-Control-Allow-Origin', '*');

//   // Métodos permitidos
//   res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

//   // Headers permitidos
//   res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

//   // Header clave para resolver el error de `loopback address space`
//   // Esto permite que los navegadores accedan a `localhost` desde orígenes públicos (como cloud dev environments)
//   res.setHeader('Access-Control-Allow-Private-Network', 'true');

//   // Los navegadores envían una solicitud OPTIONS (preflight) para verificar los permisos de CORS
//   // Si es una solicitud OPTIONS, respondemos con 204 No Content y terminamos la solicitud.
//   if (req.method === 'OPTIONS') {
//     return res.sendStatus(204);
//   }

//   next();
// });

app.use(cors({
  origin: '*', // Permite cualquier origen
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: false, // Si usas cookies/sesiones, cambia a true
  optionsSuccessStatus: 200
}));
app.use(express.json())

// Servir archivos estáticos desde la carpeta uploads
app.use('/uploads', express.static('uploads'))

// Rutas
app.use('/api/auth', authRoutes)
app.use('/api/events', eventsRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/stations', stationsRoutes)
app.use('/api/questions', questionsRoutes)
app.use('/api/responses', responsesRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/agendas', agendasRoutes)
app.use('/api/topics', topicsRoutes)
app.use('/api/surveys', surveysRoutes)

// Servidor HTTP para Socket.io
const httpServer = http.createServer(app)
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
})

// =============================================================================
// Señalización WebRTC para streaming
// Arquitectura: Emisor ◄──► data_api (Socket.io) ◄──► Receptor
// =============================================================================

const BROADCAST_ROOM = 'stream-broadcast'
const BROADCASTER_ROOM = 'stream-broadcaster'

io.on('connection', (socket) => {
  console.log('🔌 Cliente conectado:', socket.id)

  // broadcast-start: Emisor emite al iniciar transmisión
  // data_api: Une emisor a sala, notifica espectadores, envía viewer-joined a emisor por cada espectador existente
  socket.on('broadcast-start', () => {
    socket.join(BROADCASTER_ROOM)
    socket.join(BROADCAST_ROOM)
    socket.data.role = 'broadcaster'
    socket.broadcast.emit('broadcast-live', { broadcasterId: socket.id })
    const viewers = Array.from(io.sockets.adapter.rooms.get(BROADCAST_ROOM) || [])
      .filter(id => id !== socket.id)
    viewers.forEach(viewerId => socket.emit('viewer-joined', { viewerId }))
    console.log('📡 Emisor inició transmisión:', socket.id)
  })

  // broadcast-stop: Emisor emite al detener transmisión
  // data_api: Notifica a todos los espectadores (broadcast-ended)
  socket.on('broadcast-stop', () => {
    socket.leave(BROADCASTER_ROOM)
    socket.leave(BROADCAST_ROOM)
    io.to(BROADCAST_ROOM).emit('broadcast-ended')
    console.log('⏹️ Emisor detuvo transmisión:', socket.id)
  })

  // watch-stream: Receptor emite al cargar la página
  // data_api: Une receptor a sala, avisa al emisor si hay emisión (viewer-joined), notifica receptor (broadcast-live)
  socket.on('watch-stream', () => {
    socket.join(BROADCAST_ROOM)
    socket.data.role = 'viewer'
    const broadcasterRoom = io.sockets.adapter.rooms.get(BROADCASTER_ROOM)
    const broadcasterId = broadcasterRoom ? Array.from(broadcasterRoom)[0] : null
    if (broadcasterId) {
      socket.emit('broadcast-live', { broadcasterId })
      io.to(broadcasterId).emit('viewer-joined', { viewerId: socket.id })
    }
    console.log('👁️ Espectador conectado:', socket.id)
  })

  // webrtc-offer: Emisor → Receptor (data_api reenvía)
  socket.on('webrtc-offer', ({ to, offer }) => {
    io.to(to).emit('webrtc-offer', { from: socket.id, offer })
  })

  // webrtc-answer: Receptor → Emisor (data_api reenvía)
  socket.on('webrtc-answer', ({ to, answer }) => {
    io.to(to).emit('webrtc-answer', { from: socket.id, answer })
  })

  // webrtc-ice-candidate: Emisor ↔ Receptor (data_api reenvía)
  socket.on('webrtc-ice-candidate', ({ to, candidate }) => {
    io.to(to).emit('webrtc-ice-candidate', { from: socket.id, candidate })
  })

  socket.on('chat-message', (payload) => {
    const { text } = payload || {};
    if (!text || typeof text !== 'string') return;
    const broadcasterId = Array.from(io.sockets.adapter.rooms.get(BROADCASTER_ROOM) || [])[0];
    const item = { viewerId: socket.id, type: 'message', content: text.trim().slice(0, 500), timestamp: Date.now() };
    if (broadcasterId) io.to(broadcasterId).emit('chat-item', item);
    socket.emit('chat-mine', item);
  });

  socket.on('chat-reaction', (payload) => {
    const { emoji } = payload || {};
    if (!emoji) return;
    const broadcasterId = Array.from(io.sockets.adapter.rooms.get(BROADCASTER_ROOM) || [])[0];
    const item = { viewerId: socket.id, type: 'reaction', content: String(emoji).slice(0, 20), timestamp: Date.now() };
    if (broadcasterId) io.to(broadcasterId).emit('chat-item', item);
    socket.emit('chat-mine', item);
  });

  socket.on('chat-reply', (payload) => {
    const { to: viewerId, text } = payload || {};
    if (!viewerId || !text) return;
    const item = { from: socket.id, type: 'reply', content: text.trim().slice(0, 500), timestamp: Date.now() };
    io.to(viewerId).emit('chat-reply', item);
  });

  socket.on('disconnect', () => {
    socket.leave(BROADCAST_ROOM)
    socket.leave(BROADCASTER_ROOM)
    console.log('🔌 Cliente desconectado:', socket.id)
  })
})

// Inicializar base de datos y servidor
async function startServer() {
  try {
    // 1. Verificar y crear la base de datos si no existe
    console.log('🔍 Verificando base de datos...')
    await ensureDatabaseExists()
    
    // 2. Crear el pool de conexiones
    const pool = createPool()
    console.log('✅ Conectado a MySQL')
    
    // 3. Verificar conexión
    const connection = await pool.getConnection()
    connection.release()
    
    // 4. Crear tablas si no existen
    await initializeDatabase(pool)
    
    // 5. Ejecutar migraciones
    console.log('🔄 Ejecutando migraciones...')
    await runMigrations()
    
    console.log('✅ Servidor listo para recibir peticiones')
  } catch (err) {
    console.error('❌ Error al inicializar la base de datos:', err)
    console.error('Detalles:', err.message)
    process.exit(1)
  }
}

// Iniciar servidor y base de datos
startServer()

async function initializeDatabase(pool) {
  try {
    console.log('🔧 Creando tablas si no existen...')
    // Tabla de eventos
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        descripcion TEXT,
        fechaInicio DATE,
        fechaFin DATE,
        activo BOOLEAN DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `)

    // Tabla de usuarios
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        identificacion VARCHAR(50) UNIQUE NOT NULL,
        nombre VARCHAR(255) NOT NULL,
        ciudad VARCHAR(100),
        cargo VARCHAR(100),
        email VARCHAR(255) UNIQUE,
        password VARCHAR(255),
        rol ENUM('usuario', 'admin', 'speaker', 'staff', 'director') DEFAULT 'usuario',
        eventoId INT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (eventoId) REFERENCES events(id) ON DELETE SET NULL
      )
    `)

    // Tabla de estaciones
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS stations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        orden INT DEFAULT 0,
        problema TEXT,
        videoUrl VARCHAR(500),
        descripcion TEXT,
        headerText VARCHAR(255),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `)

    // Tabla de configuración de eventos
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS event_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        eventId INT NOT NULL,
        bodyBackground VARCHAR(255),
        buttonText VARCHAR(255),
        resourcesLink VARCHAR(500),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (eventId) REFERENCES events(id) ON DELETE CASCADE
      )
    `)

    // Tabla de preguntas
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        eventoId INT,
        texto TEXT NOT NULL,
        tipo ENUM('simple', 'multiple') DEFAULT 'simple',
        opcion1 VARCHAR(500),
        opcion2 VARCHAR(500),
        opcion3 VARCHAR(500),
        opcion4 VARCHAR(500),
        opcion5 VARCHAR(500),
        opcion6 VARCHAR(500),
        respuestaCorrecta_valor varchar(500),
        speakerId INT,
        estacionId INT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (eventoId) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (speakerId) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (estacionId) REFERENCES stations(id) ON DELETE CASCADE
      )
    `)

    // Tabla de respuestas
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS responses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        eventoId INT,
        questionId INT NOT NULL,
        estacionId INT NOT NULL,
        respuestaSeleccionada varchar(500),
        esCorrecta BOOLEAN DEFAULT 0,
        tiempoRespuesta INT DEFAULT 0,
        estado ENUM('pendiente', 'completado') DEFAULT 'pendiente',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (eventoId) REFERENCES events(id) ON DELETE SET NULL,
        FOREIGN KEY (questionId) REFERENCES questions(id) ON DELETE CASCADE,
        FOREIGN KEY (estacionId) REFERENCES stations(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_question (userId, questionId)
      )
    `)
    
    // Tabla de agenda
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS agendas (
        id INT AUTO_INCREMENT PRIMARY KEY,
        eventId INT,
        time VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (eventId) REFERENCES events(id) ON DELETE CASCADE
      )
    `)

    // Tabla de temas
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS topics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        eventId INT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (eventId) REFERENCES events(id) ON DELETE CASCADE
      )
    `)
    
    // Tabla de respuestas de encuestas
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS survey_responses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT,
        eventId INT,
        feedback TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (eventId) REFERENCES events(id) ON DELETE SET NULL
      )
    `)

    console.log('✅ Tablas creadas/verificadas correctamente')
  } catch (error) {
    console.error('❌ Error al inicializar tablas:', error)
    throw error
  }
}

httpServer.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
  console.log(`📡 WebSocket (Socket.io) activo para streaming`)
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ El puerto ${PORT} está en uso.`)
    console.log(`💡 Soluciones:`)
    console.log(`   1. Cerrar el proceso que usa el puerto: netstat -ano | findstr :${PORT}`)
    console.log(`   2. Cambiar el puerto en server/.env (PORT=5001)`)
    process.exit(1)
  } else {
    console.error('Error al iniciar servidor:', err)
    process.exit(1)
  }
})
