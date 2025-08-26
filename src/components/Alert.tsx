import React, { useEffect, useState } from 'react'
import '../style/Alert.css'
import { connect } from 'react-redux'
import { triggerAlertAction } from '../redux/actions'
import { iAction, iAlert } from '../interface/common'

type props = {
    msg: string,
    trigger: boolean,
    duration: number,
    triggerAlert: any
}

function Alert({msg, trigger, duration, triggerAlert}: props) {
    useEffect(() => {
        if(trigger){
            setTimeout(()=>{
                triggerAlert({trigger: false})
            }, duration)
        }
    }, [trigger])
    
  return (
    trigger ?
    <div className='alertDiv'>
        <span className='alertMsg'>{msg}</span>
    </div> : <></>
  )
}

const mapStateToProps = (state: any)=>({
    msg: state.common.alert.msg,
    trigger: state.common.alert.trigger,
    duration: state.common.alert.duration
})

const mapDispatchToProps = (dispatch: any)=>({
    triggerAlert: (data: iAlert)=>{dispatch(triggerAlertAction({...data}))}
})

export default connect(mapStateToProps, mapDispatchToProps)(Alert)