import React, { useEffect, useRef, useState } from 'react'
import '../style/MatchMaking.css'
import { connect } from 'react-redux'
import { iResponse, iRoom, iUser } from '../interface/common'
import { resetRoomAction } from '../redux/actions'
import { closeRoom, removePlayer, startGame, subscribeToRoomPlayers } from '../firebase/service'
import { showAlert } from '../utils/helper'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Timer from './Timer'
import Button from './Button'
import Game from '../screen/Game'

type props = {
    roomData: iRoom,
    resetRoomData: any,
    user: iUser
}

function MatchMaking({roomData, resetRoomData, user}: props) {
    const halfOpen = "40%";
    const params = useParams();
    const fullOpen = "100%";
    const [openClose, setOpenClose] = useState<string>("0%");
    const [showRoomDetails, setShowRoomDetails] = useState<boolean>(true);
    const [pin, setPin] = useState<string>()
    const left = useRef<HTMLDivElement>(null);
    const right = useRef<HTMLDivElement>(null);
    const [dim, setDim] = useState<{widthLeft: number, widthRight: number}>({widthLeft: 0, widthRight: 0});
    const [gameStarted, setGameStarted] = useState<boolean>(false);
    const [intervalId, setIntervalId] = useState<NodeJS.Timer[]>([]);
    const [time, setTime] = useState<number | null>(null);
    const nav = useNavigate();

    const closeRoomProcess = async ()=>{
        let res: iResponse = await closeRoom();
        if(res.status === 200){
            nav("/dashboard");
            showAlert("Room closed.", true);
            resetRoomData();
            // if(unSubscribePlayers){
            //     unSubscribePlayers();
            // }
        }else{
            showAlert("Something went wrong", true);
        }
    }

    const stopInterval = ()=>{
        intervalId.forEach((x)=>{
            clearInterval(x);
        });
        setIntervalId([]);
    }

    const startRemovePlayerProcess = async (playerId: string)=>{
      let res: iResponse = await removePlayer(playerId);
      if(res.status === 200){
        showAlert("Player removed.", true);
      }else{
        showAlert("Something went wrong.", true)
      }
    }

    const startTheGameProcess = async ()=>{
        stopInterval();
        setOpenClose(fullOpen)
        let res: iResponse = await startGame(true);
        if(res.status === 200){
            setGameStarted(true);
        }else{
            showAlert("Something went wrong.", true);
        }
    }

    useEffect(()=>{
        const leftObs = new ResizeObserver(e=>{
            setDim({...dim, widthLeft: e[0].contentRect.width})
        });
        const rightObs= new ResizeObserver(e=>{
            setDim({...dim, widthRight: e[0].contentRect.width});
        });
        if(left.current && right.current){
            leftObs.observe(left.current);
            rightObs.observe(right.current)
        }
        return ()=> {
            left.current && leftObs.unobserve(left.current);
            right.current && rightObs.unobserve(right.current);
        }
    }, []);

    useEffect(()=>{
        console.log(params)
        if(params?.id){
            let i: number = 0;
            let p: string = "";
            let time = setInterval(()=>{
                if(i != roomData.roomId.length){
                    let l = roomData.roomId[i];
                    p = p + l;
                    setPin(p);
                    i++;
                }else{
                    openRoom(time);
                }
            }, 300);
        }else{
            setOpenClose("0%");
            setPin("ACCESS DENIED");
        }
    }, []);

    const openRoom = async (time: NodeJS.Timer)=>{
        clearInterval(time);
        setOpenClose(halfOpen);
        setPin("OPENED")
    }

    useEffect(()=>{
        if(roomData.joinedPlayers.length && !roomData.allPlayersReady){
            let my = roomData.joinedPlayers.find((x)=>{return x.uid === user.uid});
            if(!my?.uid){
                stopInterval()
                nav("/dashboard");
            }
            if(roomData.gameStarted){
                setGameStarted(roomData.gameStarted);
                stopInterval()
                setShowRoomDetails(false);
                setOpenClose(fullOpen);
            }
            if((roomData.joinedPlayers.length === roomData.maxPlayers) && !roomData.gameStarted && !roomData.winner){
                startTheGameProcess();
            }
        }
        if(!roomData.roomUid){
            nav("/dashboard");
            showAlert("Room closed.", true);
            resetRoomData();
        }
    }, [roomData])

    useEffect(()=>{
        if(time === 0){
            if(roomData.joinedPlayers.length <= 1 && !gameStarted){
                closeRoomProcess();
            }else if(!gameStarted){
                startTheGameProcess();
            }
        }
    }, [time]);

  return (
    <div className='popUpContainer'>
        <div className="matchMakingContaier">
            <div ref={left} className="tempLeft temp">
                <div className="matchMakingLeft matchMakingDesign" style={{borderLeft: `${(dim.widthRight || 1.5)/1.5 || 0}px solid rgba(0, 0, 0, 0.475)`}}></div>
                <div className="doorDesignRight doorDesign"></div>
            </div>
            
            <div className="roomContent" style={{width: openClose}}>
                {
                    showRoomDetails ? 
                        <div className="roomDataDiv">
                            <div className="counter">
                                {
                                    (user.uid === roomData.hostId && !roomData.gameStarted) ?
                                    <Timer 
                                        duration={120} 
                                        onTimer={(t: NodeJS.Timer)=>{setIntervalId([...intervalId, t])}}
                                        onSeconds={(s: number)=>{setTime(s)}}
                                    /> : <></>
                                }
                            </div>
                            <span className="roomIdSpan">{roomData.roomId}</span>
                            <div className="playersDiv">
                                {/* name card */}
                                {
                                    roomData.joinedPlayers.map((x, i:number)=>{
                                        return (
                                            <div className="nameCard" key={"player" + i}>
                                                <div className="profileImg"></div>
                                                {/* <img src="../../public/loginImage.jpeg" alt="" className="profileImg"/> */}
                                                <div className="nameCardDetails">
                                                    <div className="contents">
                                                        <span className="name">{x.name.toUpperCase()}</span>
                                                        <span className="level">Level 0</span>
                                                    </div>
                                                    <span className="nameCardDesign nameCardDesignTop"></span>
                                                    <span className="nameCardDesign nameCardDesignBottom"></span>
                                                </div>
                                                <div className="actionsDiv">
                                                    {
                                                        x?.uid === roomData?.hostId 
                                                        ?
                                                        <></> 
                                                        :
                                                        user?.uid === roomData?.hostId ?
                                                        <span className="remove" onClick={()=>{startRemovePlayerProcess(x.uid)}}>Remove</span>
                                                        :
                                                        <span className="exit">Exit</span>
                                                    }
                                                </div>
                                            </div>
                                        )
                                    })
                                }
                                {/*  */}
                            </div>
                            {
                                (user.uid === roomData.hostId && roomData.joinedPlayers.length >= 2) ?
                                    <div className="moreActionsDiv">
                                        <Button onClick={()=>{startTheGameProcess()}} text='Start Now' width='50%'/>
                                    </div>
                                : <></>
                            }
                        </div>
                    : <Game closeRoom={()=>{closeRoomProcess()}}/>
                }
            </div>
            <div ref={right} className="tempRight temp">
                <div className="lockSystem">
                    <div className="lock">
                        <div className="lockScreen">
                            <span className='screenText'>{
                                pin
                            }</span>
                        </div>
                        <div className="keysContainer">
                            {
                                Array.from(Array(10).keys()).map((x, i: number)=>{
                                    return (
                                        <span className='lockKey' key={"key" + i}>{x+1<=9 ? x+1 : 0}</span>
                                    )
                                })
                            }
                            <span className='lockKey closeKey'>C</span>
                            <span className='lockKey openKey'>O</span>
                        </div>
                    </div>
                    {
                        user?.uid === roomData.hostId &&
                        <span className="closeDoor doorButton" onClick={()=>{closeRoomProcess()}}>Close Room</span>
                    }
                </div>
                <div className="matchMakingRight matchMakingDesign" style={{borderRight: `${(dim.widthRight || 1.5)/1.5 || 0}px solid rgba(0, 0, 0, 0.475)`}}></div>
                <div className="doorDesignLeft doorDesign"></div>
            </div>
        </div>
    </div>
  )
}

const mapStateToProps = (state: any)=>({
    roomData: state.room,
    user: state.user.user
});

const mapDispatchToProps = (dispatch: any)=>({
    resetRoomData: ()=>{dispatch(resetRoomAction())}
})

export default connect(mapStateToProps, mapDispatchToProps)(MatchMaking)