productoApp.controller('ControladorUsuarios', 
    ['$scope', 'usuariosWebService',
    function ($scope, usuariosWebService) {
        var vm = this;
        vm.list = [];
        vm.showCreateUserForm = false;

        vm.cargarUsuarios = function() {
            usuariosWebService.getUsuarios().then(function(response) {
                vm.list = response.data;
            }).catch(function(err) {
                console.error("Error al cargar usuarios:", err);
            });
        };

        vm.addUsuario = function() {
            var usuario = {
                nombre: vm.newUsuarioNombre,
                correo: vm.newUsuarioCorreo,
                telefono: vm.newUsuarioTelefono
            };

            usuariosWebService.addUsuario(usuario).then(function(response) {
                alert(response.data.mensaje);
                vm.newUsuarioNombre = '';
                vm.newUsuarioCorreo = '';
                vm.newUsuarioTelefono = '';
                vm.showCreateUserForm = false;
                vm.cargarUsuarios();
            }).catch(function(err) {
                console.error("Error al agregar usuario:", err);
                alert("Error al agregar el usuario: " + err.data.error);
            });
        };

        vm.removeUsuario = function(usuario) {
            if(!confirm("¿Estás seguro de eliminar este usuario?")) return;
            usuariosWebService.removeUsuario(usuario._id).then(function(response){
                alert(response.data.mensaje);
                vm.cargarUsuarios();
            }).catch(function(err){
                console.error("Error al eliminar usuario:", err);
                alert("Error al eliminar el usuario: " + err.data.error);
            });
        };

        vm.editarUsuario = function(usuario) {
            usuario.editing = true;
            usuario.editNombre = usuario.nombre;
            usuario.editCorreo = usuario.correo;
            usuario.editTelefono = usuario.telefono;
        };

        vm.cancelEdit = function(usuario) {
            usuario.editing = false;
        };

        vm.updateUsuario = function(usuario) {
            var datosActualizados = {
                nombre: usuario.editNombre,
                correo: usuario.editCorreo,
                telefono: usuario.editTelefono
            };

            usuariosWebService.updateUsuario(usuario._id, datosActualizados).then(function(response) {
                alert(response.data.mensaje);
                usuario.nombre = usuario.editNombre;
                usuario.correo = usuario.editCorreo;
                usuario.telefono = usuario.editTelefono;
                usuario.editing = false;
            }).catch(function(err) {
                console.error("Error al actualizar usuario:", err);
                alert("Error al actualizar el usuario: " + err.data.error);
            });
        };

        vm.cargarUsuarios();
        $scope.vm = vm;
    }]);

productoApp.service('usuariosWebService',
    ['$http',
    function ($http) {
        return {
            getUsuarios: function(){
                return $http.get('/usuarios');
            },
            addUsuario: function(usuario){
                return $http.post('/usuarios', usuario);
            },
            updateUsuario: function(id, usuario){
                return $http.put('/usuarios/' + id, usuario);
            },
            removeUsuario: function(id){
                return $http.delete('/usuarios/' + id);
            }
        }
    }]);

// Función global para subir foto del usuario (misma lógica que productos)
const formDataUsuario = new FormData();
function subirFotoUsuario(form) {
    formDataUsuario.delete("foto");
    formDataUsuario.delete("_id");
    for (const file of form.file.files) {
        formDataUsuario.append("foto", file);
    }
    formDataUsuario.append("_id", form._id.value);
    fetch("/usuarios/uploadimage", {
        method: "post",
        body: formDataUsuario,
    }).then(function(response){
        if(response.status!=200){
            alert("Error al subir el archivo.");
        }else{
            // Recargar la página para ver la imagen actualizada
            location.reload();
        }
    }).catch((error) => console.error("Algo salió mal!", error));
}
