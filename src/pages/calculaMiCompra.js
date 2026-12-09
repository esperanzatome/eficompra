import React, { Component } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import { library, text } from "@fortawesome/fontawesome-svg-core";
import { faTrash, faSpinner, faTruckFieldUn } from "@fortawesome/free-solid-svg-icons";
import { toBeEnabled, toHaveAccessibleDescription, toHaveAccessibleErrorMessage } from "@testing-library/jest-dom/matchers";
import { io } from 'socket.io-client';



library.add(faTrash, faSpinner);


export default class CalculaMiCompra extends Component {
  
  constructor(props) {
    super()
  
        this.state={
            notificaciones:"",
            notificacionesButton:"",
            notificacionesLista:"",
            notificacionesAceptadas:false,
            pageTitle: "Calcula mi compra",
            miListaCompraId:"",
            listaCompraTitle:["Mi lista de la compra"],
            usersAliasCompartidos:[],
           
                
        }
      this.socket= io("https://eficompraserver.onrender.com",{
        transports: ['websocket'], 
        upgrade: false
      })
   this.getList=this.getList.bind(this)
            //this.handleNotificaciones=this.handleNotificaciones.bind(this)
            //this.handleAceptarNotificaciones=this.handleAceptarNotificaciones.bind(this)
    
          
     
        this.teclaEnter=this.teclaEnter.bind(this);
     
//this.recuperarNotificacionesFlujo= this.recuperarNotificacionesFlujo.bind(this);

  }
  getList(){
    let listaId=localStorage.getItem("miListaCompraId")
    let productSelected=localStorage.getItem("productSelected")
    let productsArr = productSelected.split(",");
    let listaTitle=localStorage.getItem("listaTitle")
    let usersIdCompartidos=localStorage.getItem("usersIdCompartidos")
    let usersIdCompartidosArr=usersIdCompartidos.split(",")
    let usersAliasCompartidos=localStorage.getItem("usersAliasCompartidos")
    let usersAliasCompartidosArr=usersAliasCompartidos.split(",")
    this.setState({
      miListaCompraId: listaId,
      productSelected:productsArr,
      listaTitle:[listaTitle],
      usersIdCompartidos: usersIdCompartidosArr,
      usersAliasCompartidos: usersAliasCompartidosArr
    
  })
    console.log(this.state.miListaCompraId)
    console.log(this.state.productSelected)
    console.log(this.state.listaTitle)
    console.log(this.state.usersIdCompartidos)
    console.log(this.state.usersAliasCompartidos)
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
                           LocalizadorIcono
                          </div>
                        
                        
                        
                        <div className="inputZona">
                        
                        
                        </div>
                </div>
                <div className="listaActiva">
                </div>
                        
                
              </div>
          
       
        let notificacionesLista=this.state.notificacionesLista;
        let notificacionesButton=this.state.notificacionesButton;
        let productSelected=this.state.productSelected;   
      /*
        let listaActiva= 
                          <div>
                              <div className="columnaListaActivaGuardada">
                                     
                                      {this.state.listaCompraTitle.map(i=>{
                                      
                                          
                                            if(this.state.usersAliasCompartidos.length===0){
                                    
                                              return(
                                                  <div className="listaActivaGuardada">
                                                   
                                                    <div className="listaCompraGuardada">
                                        
                                                            <div className="listaCompraTitle">
                                          
                                                             {this.state.listaCompraTitle[0]}
                                                            </div>
                                        
                                                            <div className="listaCompraProducts">
                                                                {productSelected.map(i=>{
                                                                    return(
                                                                                    <div className="productSelected">
                                                                                        <div className="productSelectedName">
                                                                                          {i} 
                                                                                        </div>
                                                                                      <div className="borrarBtn">
                                                                                        <button className="borrarBtnGuardado"value={i} onClick={this.handleDeleteGuardado}></button>
                                                                                      </div>
                                                                                    </div>
                                                                          )
                                                                })}
                                          
                                                            </div>
                                                             
                                                    </div>
                                                  </div>
                                              )
                                            }else{
                                              return(
                                                <div className="listaActivaCompartida">
                                                 
                                                    <div className="compartida">
                                                      <div className="compartidaTitle">Compartida</div>
                                                      <div className="compartidaUsers">
                                                        {this.state.usersAliasCompartidos.map(i=>{
                                                          return(
                                                            <div>{i}</div>
                                                          )
                                                          
                                                        })}
                                                      </div>

                                                    </div>
                                                  <div className="listaCompraGuardada" >
                                          
                                                    <div className="listaCompraTitle">
                                                     {this.state.listaCompraTitle[0]}
                                                            
                                                    </div>
                                                
                                                    <div className="listaCompraProducts">
                                                      {productSelected.map(i=>{
                                                        return(
                                                          <div className="productSelected">
                                                        <div className="productSelectedName">
                                                          {i} 
                                                        </div>
                                                      <div className="borrarBtn">
                                                        <button className="borrarBtnGuardado"value={i} onClick={this.handleDeleteGuardado}></button>
                                                      </div>
                                                      </div>
                                                        )
                                                      })}
                                                
                                                
                                                  
                                              
                                            
                                            
                                        
                                      
                                        
                                                      
                                                    
                                              
                                                
                                                
                                                    </div>
                                                 
                                                  </div>
                                                </div>
                                              )
                                            }
                                      
                                      })}
                              </div>    
                          </div>
                          */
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
                                      {/*listaActiva*/}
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

                  
