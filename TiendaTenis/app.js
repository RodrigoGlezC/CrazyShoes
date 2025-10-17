var express = require('express');
var bodyParser = require('body-parser');
var mongoose = require('mongoose');
var path = require('path');
var multer = require('multer');

var app = express();

// Conexión a la base de datos
mongoose.connect('mongodb://127.0.0.1:27017/CrazyShoes');
var db = mongoose.connection;
db.on('error', function (err) { throw err; });
db.once('open', function callback() {
    console.log('Conectado a la base de datos!');
});

// Esquema y Modelo de Productos
var productoSchema = new mongoose.Schema({
    nombre: String,
    precio: String,
    descripcion: String,
    color: String,
    talla: String,
    ruta: String
});

var productoModel = mongoose.model('Productos', productoSchema);

// Esquema y Modelo de Usuarios
var usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    correo: { type: String, required: true, unique: true },
    telefono: { type: String, required: false },
    imagen: { type: String, required: false } // Campo para la imagen del usuario
});

var Usuario = mongoose.model('Usuario', usuarioSchema);

// Configuración de Express
app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Router para productos
var router = express.Router();

// Rutas de productos
router.route('/producto')
    .post(function (req, res, next) {
        var producto = req.body;
        var nuevoProducto = new productoModel(producto);
        nuevoProducto.save().then(function (producto) {
            res.send({
                status: 'Producto insertado',
                productoId: producto._id
            });
        }).catch(function (err) {
            console.error(err);
            res.status(500).send({ error: 'Error al insertar producto' });
        });
    })
    .get(function (req, res, next) {
        productoModel.find().exec()
            .then(function (producto) {
                res.send({
                    status: 'Productos encontrados',
                    productos: producto
                });
            }).catch(function (err) {
                console.error(err);
                res.status(500).send({ error: 'Error al obtener productos' });
            });
    });

router.route('/producto/:id')
    .delete(function (req, res, next) {
        var id = req.params['id'];
        productoModel.deleteOne({ _id: id })
            .then(function () {
                res.send({ status: 'Producto eliminado' });
            }).catch(function (err) {
                console.error(err);
                res.status(500).send({ error: 'Error al eliminar producto' });
            });
    });

// Configuración Multer para imágenes de productos
var imageStorage = multer.diskStorage({
    destination: 'public/images',
    filename: (req, file, cb) => {
        cb(null, file.fieldname + '_' + Date.now() + path.extname(file.originalname));
    }
});

var imageUpload = multer({
    storage: imageStorage,
    limits: {
        fileSize: 100000000
    },
    fileFilter(req, file, cb) {
        if (!file.originalname.match(/\.(png|jpg|jpeg|gif)$/i)) {
            return cb(new Error('Seleccione una imagen (png, jpg, jpeg, gif)'));
        }
        cb(undefined, true);
    }
});

router.post('/producto/uploadimage', imageUpload.single('foto'), (req, res) => {
    productoModel.updateOne({ _id: req.body._id },
        { $set: { ruta: req.file.filename } },
        { upsert: false, multi: false }
    ).then(function () {
        res.send({
            status: "Imagen insertada",
            ruta: req.file
        });
    }).catch(function (err) {
        console.error(err);
        res.status(500).send({ error: 'Error al actualizar imagen' });
    });
}, (error, req, res, next) => {
    res.status(400).send({ error: error.message });
});

// Rutas para manejo de usuarios
app.post('/usuarios', async (req, res) => {
    try {
        var nuevoUsuario = new Usuario(req.body);
        await nuevoUsuario.save();
        res.status(201).send({ mensaje: 'Usuario creado exitosamente', usuario: nuevoUsuario });
    } catch (err) {
        res.status(400).send({ mensaje: 'Error al crear el usuario', error: err.message });
    }
});

app.get('/usuarios', async (req, res) => {
    try {
        var usuarios = await Usuario.find();
        res.status(200).send(usuarios);
    } catch (err) {
        res.status(500).send({ mensaje: 'Error al obtener los usuarios', error: err.message });
    }
});

app.put('/usuarios/:id', async (req, res) => {
    try {
        var usuarioActualizado = await Usuario.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!usuarioActualizado) {
            return res.status(404).send({ mensaje: 'Usuario no encontrado' });
        }
        res.status(200).send({ mensaje: 'Usuario actualizado exitosamente', usuario: usuarioActualizado });
    } catch (err) {
        res.status(400).send({ mensaje: 'Error al actualizar el usuario', error: err.message });
    }
});

app.delete('/usuarios/:id', async (req, res) => {
    try {
        var usuarioEliminado = await Usuario.findByIdAndDelete(req.params.id);
        if (!usuarioEliminado) {
            return res.status(404).send({ mensaje: 'Usuario no encontrado' });
        }
        res.status(200).send({ mensaje: 'Usuario eliminado exitosamente', usuario: usuarioEliminado });
    } catch (err) {
        res.status(500).send({ mensaje: 'Error al eliminar el usuario', error: err.message });
    }
});

// Configuración Multer para imágenes de usuarios
var imageStorageUsuarios = multer.diskStorage({
    destination: 'public/images',
    filename: (req, file, cb) => {
        cb(null, 'user_' + Date.now() + path.extname(file.originalname));
    }
});

var imageUploadUsuarios = multer({
    storage: imageStorageUsuarios,
    limits: {
        fileSize: 100000000
    },
    fileFilter(req, file, cb) {
        if (!file.originalname.match(/\.(png|jpg|jpeg|gif)$/i)) {
            return cb(new Error('Seleccione una imagen (png, jpg, jpeg, gif)'));
        }
        cb(undefined, true);
    }
});

// Ruta para subir la imagen del usuario
app.post('/usuarios/uploadimage', imageUploadUsuarios.single('foto'), async (req, res) => {
    try {
        if(!req.body._id) {
            return res.status(400).send({ error: "ID de usuario no proporcionada" });
        }
        
        var usuarioActualizado = await Usuario.findByIdAndUpdate(req.body._id, {
            $set: { imagen: req.file.filename }
        }, { new: true });

        if(!usuarioActualizado) {
            return res.status(404).send({ error: "Usuario no encontrado" });
        }

        res.send({ status: "Imagen insertada", ruta: req.file });
    } catch (err) {
        console.error(err);
        res.status(500).send({ error: 'Error al actualizar imagen del usuario' });
    }
}, (error, req, res, next) => {
    res.status(400).send({ error: error.message });
});


// Usar el router de productos
app.use('/CrazyShoes', router);

// Levantar el servidor
app.listen(3000, function () {
    console.log('Escuchando en el puerto 3000');
});
