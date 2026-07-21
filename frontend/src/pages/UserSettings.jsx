import Unauthorized from "../components/Unauthorized"
import { useState,useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Navbar from "../components/Navbar"
import Error from "../components/Error"
async function update_user(url,dict){
         const response =await fetch(url,{
        "method":"PATCH",
        "headers":{
            "Authorization":`Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type":"application/json"
        },
        body:JSON.stringify(dict)
     })
     const result = await response.json()
     if (response.ok){
        return true
     }else{
       return false
     }
     
    
   
}
async function delete_user(url){
        const response = await fetch(url,{
            "method":"DELETE",
            "headers":{
                "Authorization":`Bearer ${sessionStorage.getItem("token")}`,
                "Content-Type":"application/json"
            }
        })
        if(response.ok){
            sessionStorage.clear()
        }
            
        
    }


function UserSettings(){
    const [authorized,setAuthorized]=useState(null)
    const [username,setUsername]=useState(null)
    const [newUsername,setNewUsername]=useState(null)
    const [newPassword,setNewPassowrd]=useState(null)
    const [confirmPassword,setConfirmPassword]=useState(null)
    const [error,setError]=useState(false)
     const [errorMessage,setErrorMessage]=useState(null)
    const [succes,setSucces]=useState(false)
    const [succesMessage,setSuccesMessage]=useState(null)
    const nav=useNavigate()
    useEffect(()=>{
        const token=sessionStorage.getItem("token")
        if(token){
            setAuthorized(true)   
            setUsername(sessionStorage.getItem("username"))
        }
        else setAuthorized(false)
    },[])
    return(
        <>
            {authorized? 
            <>
                        <Navbar></Navbar>
                        <div className="flex relative flex-col bg-linear-to-r from-[#343b57] to-[#232738]  rounded-2xl p-10 m-10 w-full  divide-y-4 divide-[#1c2036] divide-solid shadow-2xl">
                            <Error  message={errorMessage} show={error} close={()=>{setError(false)}}></Error>
                             <Error  show={succes} message={succesMessage} close={()=>{setSucces(false)}}></Error>
                            <div className="flex flex-col gap-2">
                                 <h1 className="title">Account Settings</h1>
                                 <h2 className="text">Change username</h2>
                                 <input  type="text" defaultValue={username} onChange={(e)=>{setNewUsername(e.target.value)}}></input>
                                 <button className="button button-general mb-4" onClick={async ()=>{
                                       const result=await update_user(`http://127.0.0.1:8000/user/${sessionStorage.getItem("user_id")}`,{"username":newUsername})
                                       if (result){
                                            setSucces(true)
                                            setSuccesMessage("Username updated succesfully")
                                       }else{
                                            setError(true)
                                            setErrorMessage("Username must be between 2-50 characters long")
                                       }
                                 }}>Change username</button>
                            </div>
                            <div className="flex flex-col gap-2">
                                <h2 className="text">Change Password</h2>
                                <p className="text2">New password:</p>
                                <input type="password" onChange={(e)=>{setNewPassowrd(e.target.value)}}></input>
                                <p className="text2">Confirm new password:</p>
                                <input type="password" onChange={(e)=>{setConfirmPassword(e.target.value)}}></input>
                                <button className="button button-general mb-4" onClick={async ()=>{
                                     if(newPassword===confirmPassword&&newPassword!==null){
                                       const result= await update_user(`http://127.0.0.1:8000/user/${sessionStorage.getItem("user_id")}`,{"password":newPassword})
                                       if (result){
                                            setSucces(true)
                                            setSuccesMessage("User password updated succesfully!")
                                       }else{
                                            setError(true)
                                            setErrorMessage("Password must be at least 8 characters long")
                                       }
                                    
                                    }else{
                                         setError(true)
                                        setErrorMessage("Passwords don't match")
                                    }   
                                     
                                }}>Change password</button>
                            </div>
                            <div className="flex flex-col gap-2">
                                <h2 className="text mb-7">Delete account</h2>
                                <button className="delete-button button-general mb-4" onClick={async ()=>{
                                    await delete_user(`http://127.0.0.1:8000/user/${sessionStorage.getItem("user_id")}`)
                                    if(sessionStorage.length===0)
                                        nav("/signup")
                                }}>Delete account</button>
                            </div>
                    </div>
               
            </>:
            <Unauthorized></Unauthorized>}
        </>
    )
}
export default UserSettings