import React, { useEffect, useState } from 'react'
import '../style/Timer.css'
import { connect } from 'react-redux'

type props = {
    duration: number,
    onTimer?: any,
    onTimeOut?: any,
    onSeconds?: any
}

function Timer({duration, onTimer, onTimeOut, onSeconds}: props) {
    const [counter, setCounter] = useState<number | string>(duration);

    useEffect(()=>{
        let start = duration
        let t = setInterval(()=>{
            setCounter(start);
            onSeconds(start)
            start = start - 1;
            if(start === 0){
                setCounter("Time Out");
                onTimeOut(true);
                clearInterval(t);
            }
        }, 1000);
        onTimer(t)

        return ()=> clearInterval(t)
    }, [])
  return (
    <div className='timerDiv'>
        <span className='timerSpan'>
            {counter}
            <span className="timerDesign timerDesignLeft"></span>
            <span className="timerDesign timerDesignRight"></span>
        </span>
    </div>
  )
}

const mapStateToProps = (state: any)=>({
    
})

const mapDispatchToProps = (dispatch: any)=>({

})

export default connect(mapStateToProps, mapDispatchToProps)(Timer)