import React, { useState } from 'react'
import '../style/TextBox.css'

type props = {
    type?: string
    placeholder?: string
    value?: string
    width?: string
    onChange?: any
}

function TextBox({type, placeholder, value, width, onChange}: props) {
    const [val, setVal] = useState(value);
    const [placeText, setPlaceText] = useState(placeholder)
  return (
    <div className='textBox' style={{width: `${width || '100%'}`}}>
        <input 
            type={type || "text"} 
            placeholder={placeText + "..."} 
            value={value} 
            className='input'
            onChange={(e)=>{setVal(e.target.value); onChange(e.target.value)}}
            onFocus={()=>{setPlaceText("")}}
            onBlur={()=>{setPlaceText(placeholder)}}
        />
        <span className='design1'></span>
        <span className='design2'></span>
    </div>
  )
}

export default TextBox