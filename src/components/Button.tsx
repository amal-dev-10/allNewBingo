import '../style/Button.css'
import React from 'react'

type props = {
  text?: string,
  width?: string,
  onClick?: any
}

function Button({text, width, onClick}: props) {
  return (
    <div className='button' style={{width: `${width || "100%"}`}} onClick={()=>{onClick()}}>
      <span className='btnText'>{text || "Click"}</span>
      <span className='buttonDesign1'></span>
      <span className='buttonDesign2'></span>
    </div>
  ) 
}

export default Button