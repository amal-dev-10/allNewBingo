import React, { useEffect, useState } from 'react'
import '../style/Loader.css'
import CrossMark from './CrossMark'
import { showLoaderAction } from '../redux/actions'
import { connect } from 'react-redux'
import { time } from 'console'

export type iCell = {
    cellId: number,
    crossed: boolean
}

export type props = {
    show: boolean,
    showLoader: any
}

function Loader({show, showLoader}: props) {
    const [allCells, setAllCells] = useState<iCell[]>([
        {cellId: 0,crossed: false},
        {cellId: 1,crossed: false},
        {cellId: 2,crossed: false},
        {cellId: 3,crossed: false},
        {cellId: 4,crossed: false},
        {cellId: 5,crossed: false},
        {cellId: 6,crossed: false},
        {cellId: 7,crossed: false},
        {cellId: 8,crossed: false},
    ]);

    useEffect(()=>{
        let time: NodeJS.Timer
        if(show){
            let counter: number = 0;
            let crosses: number[] = [0,4,8,2,4,6];
            let cells = allCells
            time = setInterval(()=>{
                if(counter===6){
                    counter = 0;
                    crosses = crosses.reverse();
                    let reset = cells.map((x)=>{x.crossed = false; return x});
                    setAllCells(reset);
                }
                cells[crosses[counter]].crossed = true;
                setAllCells([...cells]);
                counter = counter + 1;
            }, 1000)
        }
        return ()=>{
            clearInterval(time);
            let reset = allCells.map((x)=>{x.crossed = false; return x});
            setAllCells(reset);
        }
    }, [])
  return (
    <div className='loaderDiv'>
        <div className="loader">
            {
                allCells.map((c, i: number)=>{
                    return (
                        <span className="cell" id={`cell${c.cellId}`} key={"cell"+i}>
                            {
                                c.crossed &&
                                <CrossMark height='100%' width='100%' color='crimson'/>
                            }
                        </span>
                    )
                })
            }
        </div>
    </div>
  )
}

const mapStateToProps = (state: any)=>({
    show: state.common.loader.show
});

const mapDispatchToProps = (dispatch: any)=>({
    showLoader: (show: boolean)=>{dispatch(showLoaderAction(show))}
})

export default connect(mapStateToProps, mapDispatchToProps)(Loader)