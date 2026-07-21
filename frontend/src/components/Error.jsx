import { useState } from "react"
function Error(props){
    return(
        <>
            <div className={props.show?"fixed inset-0 bg-black/30 z-10 flex justify-center items-center visible":"fixed inset-0 bg-black/30 z-10 flex justify-center items-center hidden"}>
                <div className="container">
                    <h1 className="title">{props.message}</h1>
                    <button className="button button-general px-10 py-4" onClick={()=>{
                        if (props.close){
                            props.close()
                        }   
                    }}>CLOSE</button>
                </div>
            </div>
        </>
    )
}
export default Error