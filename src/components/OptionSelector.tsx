import React, { useEffect, useState } from 'react'
import '../style/OptionSelector.css'
import { iOption } from '../interface/common'

type props = {
    data: iOption[],
    width?: string,
    onChange?: any,
    title?: string,
    selected?: string
}

function OptionSelector({data, width, onChange, title, selected}: props) {
    const [sel, setSel] = useState<string>(selected || "");
    useEffect(()=>{
        setSel(selected || "")
    }, [selected])
  return (
    data.length ? 
        <div className='optionContainer' style={{width: width ? width : "100%"}}>
            <div className="titleDiv">
                <span className="designLine"></span>
                <span className="optionTitle">{title}</span>
                <span className="designLine"></span>
            </div>
            <div className="allOptions">
                {
                    data.map((x, i:number)=>{
                        return (
                            <div className={`option ${x.label === sel ? "selected": ""}`} key={"option"+i} onClick={()=>{setSel(x.label);onChange(x)}}>
                                <span className='optionValue'>{x.label}</span>
                                <span className="design designTopLeft"></span>
                                <span className="design designTopRight"></span>
                                <span className="design designBottomLeft"></span>
                                <span className="design designBottomRight"></span>
                            </div>
                        )
                    })
                }
            </div>
        </div>
    : <></>
  )
}

export default OptionSelector