import React, { Component } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import { library, text } from "@fortawesome/fontawesome-svg-core";
import { toBeEnabled, toHaveAccessibleDescription, toHaveAccessibleErrorMessage } from "@testing-library/jest-dom/matchers";
import { io } from 'socket.io-client';
import { faTrash, faSpinner, faLocationDot } from "@fortawesome/free-solid-svg-icons";

library.add(faTrash, faSpinner, faLocationDot);



export default class CalculaMiCompra extends Component {
  constructor(props) {
  super(props);

  this.state = {
    notificaciones: "",
    notificacionesButton: "",
    notificacionesLista: "",
    notificacionesAceptadas: false,
    pageTitle: "Calcula mi compra",
    miListaCompraId: "",
    listaCompraTitle: ["Mi lista de la compra"],
    usersAliasCompartidos: [],
    usersIdCompartidos: [],
    productSelected: [],
    latitud: null,
    longitud: null,
    cargandoUbicacion: false,
    zonaInput: "",
    comerciosCercanos: [],
    cargandoComercios: false
  };

  this.socket = io("https://onrender.com", {
    transports: ["websocket"],
    upgrade: false
  });

  this.getList = this.getList.bind(this);
  this.teclaEnter = this.teclaEnter.bind(this);
  this.obtenerUbicacion = this.obtenerUbicacion.bind(this);
  this.buscarComerciosCercanos = this.buscarComerciosCercanos.bind(this);
  this.buscarPorDireccion = this.buscarPorDireccion.bind(this);
  this.handleInputZonaChange = this.handleInputZonaChange.bind(this);
}

getList() {
  const listaId = localStorage.getItem("miListaCompraId") || "";
  const productSelected = localStorage.getItem("productSelected");
  const listaTitle = localStorage.getItem("listaTitle") || "Mi lista de la compra";
  const usersIdCompartidos = localStorage.getItem("usersIdCompartidos");
  const usersAliasCompartidos = localStorage.getItem("usersAliasCompartidos");
  const productsArr = productSelected ? productSelected.split(",") : [];
  const usersIdCompartidosArr = usersIdCompartidos ? usersIdCompartidos.split(",") : [];
  const usersAliasCompartidosArr = usersAliasCompartidos ? usersAliasCompartidos.split(",") : [];

  this.setState({
    miListaCompraId: listaId,
    productSelected: productsArr,
    listaCompraTitle: [listaTitle], 
    usersIdCompartidos: usersIdCompartidosArr,
    usersAliasCompartidos: usersAliasCompartidosArr
  });
}


    teclaEnter = (event, accionAceptar) => {
          const esTeclaEnter = 
            event.key === 'Enter' || 
            event.keyCode === 13 || 
            event.which === 13;

          if (esTeclaEnter) {
            event.preventDefault();
            event.target.blur();  
            
          
            if (accionAceptar) {
              accionAceptar(event); 
            }
          }
    }

buscarComerciosCercanos(lat, lng) {
  this.setState({ cargandoComercios: true });

  axios
    .post("https://eficompraserver.onrender.com/buscadorSupermarket", {
      lat: lat,
      lng: lng
    })
    .then((response) => {
      this.setState({
        comerciosCercanos: response.data || [],
        cargandoComercios: false
      });
      console.log("Top 10 comercios recibidos:", response.data);
    })
    .catch((error) => {
      console.error("Error obteniendo comercios cercanos:", error);
      this.setState({ cargandoComercios: false });
      alert("No se pudieron cargar los comercios cercanos.");
    });
}


obtenerUbicacion() {
  if (!("geolocation" in navigator)) {
    alert("Tu navegador no soporta la geolocalización.");
    return;
  }

  this.setState({ cargandoUbicacion: true });

  navigator.geolocation.getCurrentPosition(
    (posicion) => {
      const { latitude, longitude } = posicion.coords;
      this.setState({
        latitud: latitude,
        longitud: longitude,
        zonaInput: "", // Limpiamos texto manual si usa GPS
        cargandoUbicacion: false
      });

     
      this.buscarComerciosCercanos(latitude, longitude);
    },
    (error) => {
      this.setState({ cargandoUbicacion: false });
      alert("No se pudo obtener tu ubicación. Revisa los permisos del navegador.");
      console.error("Error de geolocalización:", error);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}


handleInputZonaChange(event) {
  this.setState({ zonaInput: event.target.value });
}

buscarPorDireccion() {
  const direccion = this.state.zonaInput.trim();
  if (!direccion) return;

  this.setState({ cargandoUbicacion: true });

  axios
    .get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: `${direccion}, España`,
        format: "json",
        limit: 1
      }
    })
    .then((res) => {
      if (res.data && res.data.length > 0) {
        const lat = parseFloat(res.data[0].lat);
        const lng = parseFloat(res.data[0].lon);

        this.setState({
          latitud: lat,
          longitud: lng,
          cargandoUbicacion: false
        });

        
        this.buscarComerciosCercanos(lat, lng);
      } else {
        this.setState({ cargandoUbicacion: false });
        alert("No se encontró esa dirección o zona. Prueba con otra más específica.");
      }
    })
    .catch((err) => {
      console.error("Error geocodificando dirección:", err);
      this.setState({ cargandoUbicacion: false });
    });
}

        /*
        handleDeleteGuardado(event){
                      let listaProducts
                      let product= event.target.value
                      const nuevosProductos = this.state.productSelected.filter(p => p !== product);
                          if(this.state.productSelected.length===1){

                            if(this.state.usersIdCompartidos.length>0){
                              if(window.confirm("Si eliminas todos los productos de la lista, se eliminará la lista para ti y para todos los usuarios con quienes la compartas. ¿Estás seguro de que quieres continuar?")===true){
                                 this.setState({ productSelected: nuevosProductos });
                          axios.post("https://eficompraserver.onrender.com/miListaCompraProducts",{
                            product:event.target.value,
                            listaId:this.state.miListaCompraId
                          })
                          .then(response=>{
                        if(response.data.length>0){
                      listaProducts=response.data[0].listaProducts

                            axios.delete(`https://eficompraserver.onrender.com/miListaCompraProducts?listaProducts=${listaProducts}`)
                            .then(response=>{
                        
                          console.log("producto borrado")
                          this.state.usersIdCompartidos.map(i=>{
                            axios.post("https://eficompraserver.onrender.com/notificaciones",{
                              
                                  emisor:localStorage.getItem("id"),
                                  receptor:i,
                                  accion: `${localStorage.getItem("alias")}/-/${product}/${this.state.miListaCompraId}/${this.state.listaCompraTitle[0]}`
                                  })
                                  .then(response=>{
                                    console.log("usuario compartido informado de -")
                                  })
                                  })
                            })
                        
                            axios.post(`https://eficompraserver.onrender.com/borrarListaCompra`,{
                                listasdelacompra:this.state.miListaCompraId,
                                userId: localStorage.getItem("id")
                              })
                          
                            .then(response=>{
                      console.log(response.data)
                              if(response.data.length>0){
                                  let usuarioListaId= response.data[0].usuarioListaId

                            return(
                      axios.delete(`https://eficompraserver.onrender.com/borrarListaCompra?usuarioListaId= ${usuarioListaId}`)
                            .then(response=>{
                          console.log("lista activa borrada")
                          this.state.usersIdCompartidos.map(i=>{
                              axios.post("https://eficompraserver.onrender.com/notificaciones",{
                              
                                  emisor:localStorage.getItem("id"),
                                  receptor:i,
                                  accion: `${localStorage.getItem("alias")}/-/lista/${this.state.miListaCompraId}/${this.state.listaCompraTitle[0]}`
                                  })
                                  .then(response=>{
                                    console.log("usuario compartido informado de -")
                                    
                                  axios.post("https://eficompraserver.onrender.com/revocarPrivilegios",{
                                  id:i
                                    }).then(response=>{
                                                              console.log(response)
                                                            })
                                                      
                                    this.setState({
                            productSelected:this.state.productSelected,
                        
                            miListaCompraId:"",
                          
                          listaCompraTitle:["Mi lista de la compra"],
                      
                   usersAliasCompartidos: [],
                  

                        })    
                        return this.state.productSelected
                                  })
                                })
                            })
                          )
                              }
                            
                            
                            })
                        
                          }
                            })
                            }else{return}
                          }else{
                             this.setState({ productSelected: nuevosProductos });
                          axios.post("https://eficompraserver.onrender.com/miListaCompraProducts",{
                            product:event.target.value,
                            listaId:this.state.miListaCompraId
                          })
                          .then(response=>{
                        if(response.data.length>0){
                      listaProducts=response.data[0].listaProducts

                            axios.delete(`https://eficompraserver.onrender.com/miListaCompraProducts?listaProducts=${listaProducts}`)
                            .then(response=>{
                        
                          console.log("producto borrado")
                            })}})
                            axios.post(`https://eficompraserver.onrender.com/borrarListaCompra`,{
                                listasdelacompra:this.state.miListaCompraId,
                                userId: localStorage.getItem("id")
                              })
                          
                            .then(response=>{
                      
                              if(response.data.length>0){
                                  let usuarioListaId= response.data[0].usuarioListaId

                            return(
                      axios.delete(`https://eficompraserver.onrender.com/borrarListaCompra?usuarioListaId= ${usuarioListaId}`)
                            .then(response=>{
                          console.log("lista activa borrada")
                              this.setState({
                            productSelected: nuevosProductos,
                   
                            miListaCompraId: "",
                            
                            listaCompraTitle: ["Mi lista de la compra"], 
                        
                                                      

                        })   
                        return this.state.productSelected 
                            })
                          )
                              }
                            
                            
                            })
                          }
                          
                          }else{
                           this.setState({ productSelected: nuevosProductos });
                      
                            if(this.state.usersIdCompartidos.length>0){
                              axios.post("https://eficompraserver.onrender.com/miListaCompraProducts",{
                            product:event.target.value,
                            listaId:this.state.miListaCompraId
                          })
                          .then(response=>{
                          
                        if(response.data.length>0){
                      listaProducts=response.data[0].listaProducts

                            axios.delete(`https://eficompraserver.onrender.com/miListaCompraProducts?listaProducts=${listaProducts}`)
                            .then(response=>{

                          console.log("producto borrado")
                          this.state.usersIdCompartidos.map(i=>{

                            axios.post("https://eficompraserver.onrender.com/notificaciones",{
                              
                                  emisor:localStorage.getItem("id"),
                                  receptor:i,
                                  accion: `${localStorage.getItem("alias")}/-/${product}/${this.state.miListaCompraId}/${this.state.listaCompraTitle[0]}`
                                  })
                                  .then(response=>{
                                    console.log("usuario compartido informado de -")
                                  })
                                  })
                            })
                        }
                      })
                            }else{
                              
                      axios.post("https://eficompraserver.onrender.com/miListaCompraProducts",{
                            product:event.target.value,
                            listaId:this.state.miListaCompraId
                          })
                          .then(response=>{
                        if(response.data.length>0){
                      listaProducts=response.data[0].listaProducts

                            axios.delete(`https://eficompraserver.onrender.com/miListaCompraProducts?listaProducts=${listaProducts}`)
                            .then(response=>{
                        
                          console.log("producto borrado")
                            })}
                          
                          })}
                        
                          this.setState({
                            productSelected:nuevosProductos,
                            
                            

      })
      return this.state.productSelected
      
        }
        
                
            


      
    }
    */
  /*
    handleNotificaciones(event){

              let notificaciones=[]
                let notificacionesAccionTitle=[]
              let notificacionesFilter=[]

              this.state.notificaciones.map(i=>{
                const fechaISO = i.fecha;
                  const fecha = new Date(fechaISO);

                  const opcionesFechaHora = { 
                    year: 'numeric', 
                    month: '2-digit', 
                    day: '2-digit', 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    hour12: false 
                };
                const fechaHoraFormateada = fecha.toLocaleString('es-ES', opcionesFechaHora);
            let notificacionAccion=i.accion.split("/")

            let emisor= notificacionAccion[0]
            let accion= notificacionAccion[1]
            let product=notificacionAccion[2]
            let listaId=notificacionAccion[3]
            i.listaId=listaId
            let preposition=""
            let listaName=i.listaName
            if(accion==="+"){
              accion="ha añadido"
              preposition="a"
              notificaciones.push([fechaHoraFormateada,emisor,accion,product,preposition,listaName])
            }else if(accion==="-"){

            if(product==="lista"){
              listaName=notificacionAccion[4]
            accion="ha eliminado"
            product="la lista"
            preposition=""
            notificaciones.push([fechaHoraFormateada,emisor,accion,product,preposition,listaName])
            }else{
            accion="ha eliminado"
            preposition="de"
            notificaciones.push([fechaHoraFormateada,emisor,accion,product,preposition,listaName])
            }
            }else if(accion==="change"){
            accion="ha cambiado el estado de la lista a "
            preposition="en"

            if(Number(product)===1){
            product="comprado"
            }else{
            product="no comprado"
            }
            notificaciones.push([fechaHoraFormateada,emisor,accion,product,preposition,listaName])
            }else if(accion==="title"){
            
            notificacionesAccionTitle.push(i)
            }



              })

            notificacionesFilter=[notificacionesAccionTitle[0]]

            if(notificacionesAccionTitle.length>0){
            notificacionesAccionTitle.map(i=>{

            if(i.listaId===notificacionesFilter[0].listaId&&i.emisor===notificacionesFilter[0].emisor&&i.fecha.startsWith(notificacionesFilter[0].fecha.slice(0,16))===true){
              notificacionesFilter.shift()
              notificacionesFilter.push(i)
              
            }else{
              notificacionesFilter.unshift(i)
              
            }
              })
              
            
              notificacionesFilter.map(i=>{
                const fechaISO = i.fecha;
                  const fecha = new Date(fechaISO);

                  const opcionesFechaHora = { 
                    year: 'numeric', 
                    month: '2-digit', 
                    day: '2-digit', 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    hour12: false 
                };
                const fechaHoraFormateada = fecha.toLocaleString('es-ES', opcionesFechaHora);

                let notificacionAccion=i.accion.split("/")

            let emisor= notificacionAccion[0]
            let product=notificacionAccion[2]
            let accion="ha cambiado el nombre a"
            let listaName=""
            let preposition=""

            notificaciones.push([fechaHoraFormateada,emisor,accion,product,preposition,listaName])
              })
            }
              
            let notificacionesOrdenadas= notificaciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))





              let notificacionesLista=
              <div className="modal-overlay">
            <div className="notificacionesLista">
              <div className="notificacionesTitle">
            NOTIFICACIONES
              </div>

              { notificacionesOrdenadas.map(i=>{
                return(
                  <div className="notificacion">
                    <div className="notificacionFecha"> {i[0]}</div>
                    <div className="notificacionEmisorProduct">
                      <a>{i[1]} </a>
                      {i[2]} 
                      <a> {i[3]} </a>
                    {i[4]}
                      <a>{ i[5]} </a>
                  </div>
                      
                  </div>
                
                )
              })}
              <div className="buttonBar">
            <button className="aceptarNotificaciones" onClick={this.handleAceptarNotificaciones}>Aceptar</button>
            </div>
            </div>
            </div>
            this.setState({
              notificacionesLista:notificacionesLista,
              notificacionesAceptadas:false
             
            })
    }
    
    handleAceptarNotificaciones(event){
    

          let notificaciones=this.state.notificaciones

          notificaciones.map(i=>{

          axios.delete(`https://eficompraserver.onrender.com/notificaciones?idnotificaciones=${i.idnotificaciones}`)
          .then(response=>{
        console.log(response)
        
            
            
          })
        .catch(error => {
                console.error("Error en la eliminación:", error);
              });
          })

        notificaciones=[]
        
        this.setState({
          notificacionesAceptadas:true,
     
        })
           
          
    
  }
    

recuperarNotificacionesFlujo(listasInactivas, notificaciones) {
  const miId = Number(localStorage.getItem("id"));
  if (!miId) return;

  axios.post("https://eficompraserver.onrender.com/recuperarNotificaciones", {
    receptor: miId
  })
  .then(response => {
    if (response.data && response.data.length > 0) {
      const notificacionesProcesadas = response.data.map(item => {
        const partes = item.accion.split("/");
      
        const listaName = partes[1] === "title" ? partes[2] : (partes[4] || "");
        return { ...item, listaName };
      });

      this.setState({
        notificaciones: notificacionesProcesadas,
        notificacionesButton: (
          <div className="notificaciones">
            <button className="notificaciones" onClick={this.handleNotificaciones}>
              Notificaciones
            </button>
          </div>
        )
      });
    }
  })
  .catch(err => console.error("Error recuperando notificaciones iniciales:", err));
}



*/
    
      componentDidMount() {
        this.getList();
    /*
      this.socket.on('privilegiosRevocados', (data) => {
        console.log(`Los privilegios del usuario ${data.userId} han sido revocados.`);
        
      })

      this.socket.on('notificacionEnviada', (data) => {
        console.log(`El usuario ${data.receptor} ha sido notificado.`);

        const miId = Number(localStorage.getItem("id"));
            if (Number(data.receptor) !== miId) return; 

        axios.post("https://eficompraserver.onrender.com/recuperarNotificaciones", {
          receptor: miId
        })
        .then(response => {
          if (!response.data || response.data.length === 0) return;

          let necesitaResetearLista = false;
          const notificacionesPROCESADAS = [];

          response.data.forEach(item => {
            const notificacionAccion = item.accion.split("/");
            const listaName = notificacionAccion[4];
            
      
            const nuevaNotificacion = { ...item, listaName };
            notificacionesPROCESADAS.push(nuevaNotificacion);

            if (notificacionAccion[2] === "lista" || notificacionAccion[1] === "change") {
              necesitaResetearLista = true;
            }
          });

      
          const nuevoBotonNotificaciones = (
            <div className="notificaciones">
              <button className="notificaciones" onClick={this.handleNotificaciones}>Notificaciones</button>
            </div>
          );

        
          if (necesitaResetearLista === true) {
            this.setState({
              
              notificacionesButton: nuevoBotonNotificaciones,
              notificaciones: notificacionesPROCESADAS 
            });
          } else if (necesitaResetearLista) {
            this.setState({
              notificacionesButton: nuevoBotonNotificaciones,
              notificaciones: notificacionesPROCESADAS
            });
          } else {
            this.setState({
              notificacionesButton: nuevoBotonNotificaciones,
              notificaciones: notificacionesPROCESADAS
            });
          }
        })
        .catch(err => console.error("Error recuperando notificaciones:", err));
      });


      this.socketCleanup = () => {
        if (this.socket) {
          this.socket.off('privilegiosRevocados');
          this.socket.off('notificacionEnviada');
        }
      };
     */
      }
/*
    componentWillUnmount() {
        this.socketCleanup(); 
      

    }
      

      
    
      


    
    
   componentDidUpdate(prevProps, prevState) {

  
}

      
    */

      

    render(){
      
         
        let content=
              <div className="contentMiLista">
            
                <div className="localizadorSuper">
                
                        <div className="localizadorIcono">
                         <button
                            type="button"
                            onClick={this.obtenerUbicacion}
                            disabled={this.state.cargandoUbicacion}
                            title="Usar mi ubicación actual"
                          >
                            <FontAwesomeIcon
                              icon={this.state.cargandoUbicacion ? "spinner" : "location-dot"}
                              spin={this.state.cargandoUbicacion}
                            />
                          </button>
                        </div>
                        
                        
                        
                        <div className="inputZona">
                        
                          <input
                            type="text"
                            placeholder={
                              this.state.latitud
                                ? `Ubicación: ${this.state.latitud.toFixed(4)}, ${this.state.longitud.toFixed(4)}`
                                : "Introduce tu dirección o pulsa el icono"
                            }
                          />
                        </div>

                </div>
               
                  <div className="comerciosCercanosContainer">
      {this.state.cargandoComercios && (
        <p>
          <FontAwesomeIcon icon="spinner" spin /> Buscando supermercados cercanos...
        </p>
      )}

      {!this.state.cargandoComercios && this.state.comerciosCercanos.length > 0 && (
        <ul className="listaComerciosCercanos">
          {this.state.comerciosCercanos.map((comercio, index) => (
            <li key={index} className="comercioItem">
              <strong>{comercio.nombre}</strong> —{" "}
              <span>
                {comercio.distanciaKm < 1
                  ? `${Math.round(comercio.distanciaKm * 1000)} m`
                  : `${comercio.distanciaKm} km`}
              </span>
              {comercio.direccion !== "Dirección no disponible" && (
                <small> ({comercio.direccion})</small>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>      
                
              </div>
          
       
        let notificacionesLista=this.state.notificacionesLista;
        let notificacionesButton=this.state.notificacionesButton;
        let productSelected=this.state.productSelected;   
      
        let listaActiva= 
                          <div>
                              <div className="columnaListaActivaGuardada">
                                     
                                   {this.state.usersAliasCompartidos.length === 0 ? (
  <div className="listaActivaGuardada">
    <div className="listaCompraGuardada">
      <div className="listaCompraTitle">
        {this.state.listaCompraTitle[0]}
      </div>
      <div className="listaCompraProducts">
        {productSelected.map((i, index) => (
          <div className="productSelected" key={index}>
            <div className="productSelectedName">{i}</div>
            <div className="borrarBtn">
              <button
                className="borrarBtnGuardado"
                value={i}
                onClick={this.handleDeleteGuardado}
              ></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
) : (
  <div className="listaActivaCompartida">
    <div className="compartida">
      <div className="compartidaTitle">Compartida</div>
      <div className="compartidaUsers">
        {this.state.usersAliasCompartidos.map((i, index) => (
          <div key={index}>{i}</div>
        ))}
      </div>
    </div>
    <div className="listaCompraGuardada">
      <div className="listaCompraTitle">
        {this.state.listaCompraTitle[0]}
      </div>
      <div className="listaCompraProducts">
        {productSelected.map((i, index) => (
          <div className="productSelected" key={index}>
            <div className="productSelectedName">{i}</div>
            <div className="borrarBtn">
              <button
                className="borrarBtnGuardado"
                value={i}
                onClick={this.handleDeleteGuardado}
              ></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)}

                              </div>    
                          </div>
                          
          if(this.state.notificacionesLista!=""){
                            notificacionesButton=""
            }   
    

            
           return(
                    
                 <div className="content-wrapper">
                                        {notificacionesLista}
                               
                                
               

                              <div className="exitPrincipal">
                                                <button className="exitBtn"value="exit"
                                                onClick={() => { 
                                                  
                                                  window.location.href = "/mis_listas_compra"; }}>
                                            
                                                </button>
                              
                              </div>
                                       
                                
                              <div className="title-wrapper">
                                        <div className="title">
                                            {this.state.pageTitle}
                                        </div>
                                  
                                              
                              </div>
                                        {notificacionesButton}
                                  <div className="abcUser">
                                          
                                        
                                        <div className="user">
                                          <div className="alias">
                                    {localStorage.getItem("alias")}
                                          </div>
                                      </div>
                                  </div>
                                    {content}
                                      {listaActiva}
                                     <div className="optionsBar">
                                                <button className="unComercioBtn"value="exit">
                                            Tu compra más económica en un solo comercio.
                                                </button>
                              <button className="variosComerciosBtn"value="exit">
                                            Tu compra más económica en varios comercios.
                                                </button>
                              </div>
                                
                </div> 
                                
                        
            )

    }
}

                  