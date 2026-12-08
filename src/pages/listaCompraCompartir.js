import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faTrash, faSpinner } from "@fortawesome/free-solid-svg-icons";
import fondo from "../carrito-de-compras.png";

library.add(faTrash, faSpinner);

const ListaCompraCompartir = () => {
  const params = Object.values(useParams());
  const alias = params[1];
  const listasdelacompra = Number(params[0].replace(/[^0-9]/g, ''));
  
  const [listaName, setListaName] = useState(""); 
  const [comprado, setComprado] = useState(false);
  const [products, setProducts] = useState([]);
  const [fecha, setFecha] = useState("");
  const [isLoading, setIsLoading] = useState(true); // 1. Estado de carga inicializado en true
  
  const navigate = useNavigate();

  const handleCompartir = (event) => {
    localStorage.setItem("listaCompartida", listasdelacompra);
    
    if (localStorage.getItem("tokenSesion") && localStorage.getItem("tokenSesion") !== "") {
      const procesarProductosLocales = () => {
        if (products && products.length > 0) {
          const promesasProductos = products.map(i => {
            return axios.post("https://eficompraserver.onrender.com/miListaCompra", {
              listaId: listasdelacompra,
              product: i
            });
          });

          Promise.all(promesasProductos).then(() => {
            localStorage.setItem("products", "");
            window.location.href = "/mis_listas_compra";
          });
        } else {
          navigate('/mis_listas_compra');
        }
      };

      axios.post("https://eficompraserver.onrender.com/recuperarUserData", {
        listasdelacompra: listasdelacompra
      })
      .then(response => {
        let usuarios = [];
        let estadoComprado = "";
        let nombreLista = "";
        let usuariosIds = [];

        if (response.data.length > 0) {
          response.data.forEach(i => {
            usuarios.push(i.alias);
            estadoComprado = i.comprado;
            nombreLista = i.listaName;
            usuariosIds.push(i.userId);
          });

          const finalizarListaCompartida = () => {
            const promesasRevocar = usuariosIds.map(i => {
              return axios.post("https://eficompraserver.onrender.com/revocarPrivilegios", { id: i });
            });

            Promise.all(promesasRevocar).then(() => {
              localStorage.setItem("listaCompartida", "");
              procesarProductosLocales();
            });
          };

          if (!usuarios.includes(localStorage.getItem("alias"))) {
            axios.post("https://eficompraserver.onrender.com/usuario", {
              userId: localStorage.getItem("id"),
              alias: localStorage.getItem("alias"),
              listasdelacompra: listasdelacompra,
              comprado: estadoComprado,
              listaName: nombreLista
            })
            .then(() => {
              console.log("usuario-lista creado");
              finalizarListaCompartida();
            });
          } else {
            finalizarListaCompartida();
          }
        } else {
          procesarProductosLocales();
        }
      })
      .catch(error => {
        console.error("Error al recuperar lista compartida:", error);
        procesarProductosLocales();
      });
    } else {
      navigate('/login');
    }
  };

  const handleRechazar = () => {
    navigate('/');
  };

  useEffect(() => {
    setIsLoading(true); 

    axios.post("https://eficompraserver.onrender.com/recuperarUserData", {
      listasdelacompra: listasdelacompra 
    })
    .then(res => {
      if (res.data && res.data.length > 0) {
        setComprado(res.data[0].comprado !== 0);

        return axios.post("https://eficompraserver.onrender.com/recuperarListaCompra", {
          listaId: res.data[0].listasdelacompra
        });
      }
    })
    .then(res => {
      if (res && res.data && res.data.length > 0) {
        setListaName(res.data[0].listaName);

        const productosCargados = [];
        res.data.forEach(i => {
          if (!productosCargados.includes(i.product)) {
            productosCargados.push(i.product);
          }
        });
        setProducts(productosCargados);

        const fechaNew = new Date(res.data[0].fecha);
        const opcionesFechaHora = { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit', 
          hour12: false 
        };
        setFecha(fechaNew.toLocaleString('es-ES', opcionesFechaHora));
      }
    })
    .catch(error => {
      console.error("Error al recuperar datos de la lista:", error);
    })
    .finally(() => {
  
      setIsLoading(false);
    });
  }, [listasdelacompra]); 

 
  if (isLoading) {
    return (
      <div className="content-wrapper-listaCompartir">
        <div className="Loading">
          <img src={fondo} className="carritoCompras" alt="Cargando..." />
        </div>
      </div>
    );
  }

  return (
    <div className="content-wrapper-listaCompartir">
      <div className="title-wrapper-listaCompartir">
        <div className="titleListaCompartir">
          <h1>EFICOMPRA</h1>
        </div>
        <div className="img-wrapper">
          <img src={fondo} alt="Fondo" />
        </div>
      </div>
      <div className="subtitle-wrapper">
        <div className="subtitle">
          {alias} quiere compartir esta lista de la compra contigo.
        </div>
      </div>
      <div className="listaCompraCompartir">
        <div className="title">{listaName}</div>
        <div className="listaCompartir">
          <div className="cabecero">
            <div className="estadoComprado">
              Comprado
              <input type="checkbox" id="compradoCheck" checked={comprado} disabled />
            </div>
            <div className="fecha">
              {fecha}
            </div>
          </div>
          
          <div className="listaCompraProducts-listaCompartir">
            <div className="products">
              {products.map((i, index) => (
                <div className="product" key={index}>
                  {i}
                </div>
              ))}
            </div>

            <div className="optionsBar-listaCompartir">
              <button className="compartir" onClick={handleCompartir}>
                Aceptar
              </button>
              <button className="rechazar" onClick={handleRechazar}>
                Rechazar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListaCompraCompartir;

