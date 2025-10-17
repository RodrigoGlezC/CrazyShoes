var productoApp = angular.module('producto', []);

productoApp.controller('ControladorProducto', 
    ['$scope', 'productoWebService',
    function ($scope, productoWebService) {
        var vm = {}
        vm.list = [];

        productoWebService.getProductos().then(function(response){
            vm.list=response.data.productos;
        })
        vm.actualizarLista=function(){
            productoWebService.getProductos().then(function(response){
                vm.list=response.data.productos;
            })
        }

        vm.addProducto = function () {
            // TODO: envia un producto al servidor
            var producto={
                nombre: vm.newProductoNombre,
                precio: vm.newProductoPrecio,
                descripcion: vm.newProductoDescripcion,
                color: vm.newProductoColor,
                talla: vm.newProductoTalla
            };
            //alert("datos" + producto.nombre);

            vm.newProductoNombre = '';
            vm.newProductoPrecio ='';
            vm.newProductoDescripcion ='';
            vm.newProductoColor = '';
            vm.newProductoTalla = '';
            productoWebService.addProducto(producto).then(function(response){
                vm.list.push({
                    _id: response.data.productoId,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    descripcion: producto.descripcion,
                    color: producto.color,
                    talla: producto.talla
                })
               

            })
            
        };
        vm.removeProducto= function (productoToRemove) {
            // TODO: Borra item del servidor
            vm.list = vm.list.filter(function (producto) {
                return producto._id !== productoToRemove._id
            }
            );
            //Borra del servidor
            productoWebService.removeProducto(productoToRemove);
        };
        
        vm.newProductoNombre = '';
        vm.newProductoPrecio ='';
        vm.newProductoDescripcion ='';
        vm.newProductoColor = '';
        vm.newProductoTalla = '';
        $scope.vm = vm;

    }]);
    productoApp.service('productoWebService',
        ['$http',
            '$httpParamSerializer', 
            function ($http,$httpParamSerializer) {
                var root='/CrazyShoes';
                return{
                    getProductos: function(){
                        return $http.get(root+"/producto");
                    },
                    addProducto: function(producto){ 
                        return $http.post(root + "/producto",producto);
                    },
                    removeProducto: function(producto){
                        return $http.delete(root +'/producto/'+ producto._id);
                    }
                   
                    
                }
            }]);

const formData = new FormData();
function subirFoto(form) {
    formData.delete("foto");
    formData.delete("_id");
    for (const file of form.file.files) {
      formData.append("foto", file);
    }
    formData.append("_id", form._id.value);
    respuesta=fetch("/CrazyShoes/producto/uploadimage", {
        method: "post",
        body: formData,
      }).then(function(response){
        if(response.status!=200){
            alert("Error al subir el archivo.");
        }else{
            //Actualizar imagen subida
            location.reload();
            //vm.actualizarLista();
        }}).catch((error) => ("Algo salió mal!", error));
        console.log(respuesta);

}