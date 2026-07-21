import { useState,useEffect } from "react"
import { useNavigate,Link} from 'react-router-dom'
import Error from "../components/Error"
async function signup(url,username,password){
    const response=await fetch(url,{
        "method":"POST",
        "headers":{"Content-Type":"application/json"},
         body:JSON.stringify({"username":username,"password":password}) 
        })
        const result=await response.json()
        if(response.ok){
               const token=await result.access_token
                const id=await result.user_id
                return {"token":token,"user_id":id,"error":null}
                 
        }else{
              const message=await result.detail
             if(typeof(message)==="object"){
                     if(message[0].loc[1]==="username")
                        return {"token":null,user_id:null,"error":"Username must be between 2-50 chararcters long"}
                    if(message[0].loc[1]==="password")
                        return {"token":null,user_id:null,"error":"Password must have at least 8 characters"}
             }
               
            else{
                    return {"error":message}
                }
        }
}
function Signup(){
     const [username,setUsername]=useState(null)
    const [password,setPassword]=useState(null)

    const [errorMessage,setErrorMessage]=useState(null)
    const [error,setError]=useState(false)
    const navigate=useNavigate()
    useEffect(()=>{
    },[])
    return(
        <div className="relative">
            <Error show={error} message={errorMessage} close={()=>{setError(false)}}></Error>
            <div className="container gap-2" >   
            <h1 className="title">Signup</h1>
            <form id ="userdata" className="flex flex-col">
                <label className="text2">Username:</label>
                <input type="text" name="username" onChange={(e)=>{
                    setUsername(e.target.value)
                }}></input>
                <label className="text2">Password:</label>
                <input type="password" name="password" onChange={(e)=>{
                    setPassword(e.target.value)
                }}></input>
                <input type="button" className="button button-general" id="user_data" value="Signup" onClick={async ()=>{
                   const result= await signup("http://127.0.0.1:8000/signup",username,password)
                   const token=result.token
                    if(token){
                            sessionStorage.setItem("token",token)
                            sessionStorage.setItem("user_id",result.user_id)
                             sessionStorage.setItem("username",username)
                             navigate("/tasks")
                        }else{
                            setError(true)
                            setErrorMessage(result.error)
                        }
                    
                }}></input>
                
                
            </form>
                <Link to='/login' className="nav_link">Already have an account?</Link>
            </div>
        </div>
        
        
    )
}
export default Signup