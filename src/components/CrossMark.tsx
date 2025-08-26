import React from 'react'
import '../style/CrossMark.css'

type props = {
  width: string,
  height: string,
  color: string
}

function CrossMark({width, height, color}: props) {
  return (
    <div className="cross-mark" style={{width: width, height: height}}>
        <div className="line" style={{backgroundColor: color}}></div>
        <div className="line" style={{backgroundColor: color}}></div>
    </div>
  )
}

export default CrossMark