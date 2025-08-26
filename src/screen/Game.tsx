import React, { useEffect, useRef, useState } from 'react'
import '../style/Game.css'
import { connect } from 'react-redux';
import { iCell, iPlayer, iRequest, iResponse, iRoom, iUser } from '../interface/common';
import { getArrayOfNumbers, getRandomizedArray, showAlert, showLoading, sortArrayOfObjects } from '../utils/helper';
import { acceptFriendRequest, deductCoins, sendFriendsRequest, setPlayerReadyInRoom, startFriendsCheckProcedure, updateCurrentTurn, updatePlayerMove, updatePlayerScore, updateStats, updateWinner, withdrawFriendsRequest } from '../firebase/service';
import { setRoomDataAction, updateTurnAction } from '../redux/actions';
import StarBorderIcon from '@mui/icons-material/StarBorder'
import Star from '@mui/icons-material/Star';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';

type props = {
  roomData: iRoom,
  updateRoomData: any,
  user: iUser,
  closeRoom?: any,
  updateTurn: any,
  defeatMeme: string[],
  winnerMeme: string[]
}

function Game({roomData, updateRoomData, user, closeRoom, updateTurn, defeatMeme, winnerMeme}: props) {
  const gameContainer = useRef<HTMLDivElement>(null);
  const typeSpeed = 20;
  const [giveInfo, setGiveInfo] = useState<string>("");
  const [info, setInfo] = useState<string>("");
  const [cells, setCells] = useState<iCell[]>([]);
  const [frags, setFrags] = useState<number>(1);
  const [row, setRow] = useState<number>(parseInt(roomData.gameMode.split("x")[0]));
  const [column, setColumn] = useState<number>(parseInt(roomData.gameMode.split("x")[1]));
  const [arrayOfNums, setArrayOfNums] = useState<number[]>([]);
  const [clickCounter, setClickCounter] = useState<number>(0);
  const [showResetButton, setShowResetButton] = useState<boolean>(false);
  const [playerReady, setPlayerReady] = useState<boolean>(false);
  const [eligibleToStart, setEligibleToStart] = useState<boolean>(false);
  const [time, setTime] = useState<number | null>(null);
  let intervalId = useRef<NodeJS.Timer | null>(null);
  const [score, setScore] = useState<number>(0);
  const [step, setStep] = useState<number | null>(null);
  const [patternedCell, setPatternedCell] = useState<number[]>([]);
  const [playingStarted, setPlayingStarted] = useState<boolean>(false);
  const [meme, setMeme] = useState<string>("");
  const [coinsWon, setCoinsWon] = useState<number>(0);
  const nav = useNavigate();

  const [procedures, setProcedures] = useState([
    {
      id: 1,
      duration: 10,
    },
    {
      id: 2,
      duration: 15
    },
    {
      id: 3,
      duration: 20
    }
  ])

  const autoRandomizeCells = ()=>{
    setClickCounter(0);
    let randomNums = getRandomizedArray(row*column);
    let newAllCells = cells.map((x, i:number)=>{
      x.value = randomNums[i];
      return x
    });
    setCells(newAllCells);
  }

  const startRematchProcess = ()=>{

  }

  const cellClicked = async (clickedCell: iCell)=>{
    if(!roomData.winner){
      let newAllCells = cells.map(async (x)=>{
        if(x.id === clickedCell.id){
          if(!clickedCell.value){
            x.value = arrayOfNums[clickCounter];
            let c = clickCounter + 1;
            setClickCounter(c);
          }else{
            if(x.value && !x.crossed && roomData.currentTurn === user.uid){
              x.crossed = true
              let res: iResponse = await updatePlayerMove(x.value);
              if(res.status === 200 && !roomData.winner){
                turnDecider();
                scoreChecker();
              }
            }
          }
        }
        return x
      });
      let data = await Promise.all(newAllCells);
      setCells(data)
    }
  }

  const resetCellValues = ()=>{
    setClickCounter(0);
    let newAllCells = cells.map((x)=>{
      x.value = undefined
      return x
    });
    setCells(newAllCells)
  }
  
  const startTimer = (duration: number)=>{
    if(!intervalId.current){
      setTime(duration);
      let timerId: NodeJS.Timer;
      let start = duration;
      timerId = setInterval(()=>{
        start = start - 1;
        setTime(start);
        if(start === 0){
            clearInterval(timerId);
            intervalId.current = null;
        }
      }, 1000);
      intervalId.current = timerId
    }
  }

  const startProcedures = async ()=>{
    setGiveInfo("Randomise the cells automatically or fill it by yourself");
    setStep(0);
    startTimer(procedures[0].duration);
  }

  const clearTimer = ()=>{
    if(intervalId.current){
      clearInterval(intervalId.current)
      setTime(null);
      intervalId.current = null
    }
  }

  const selfReady = ()=>{
    if(eligibleToStart){
      clearTimer();
      setPlayerReady(true);
      setGiveInfo("Waiting for all players to get ready");
    }
  }

  const scoreChecker = ()=>{
    let point: number = 0;
    let leftDiagonalCount:number = 0;
    let rightDiagonalCount:number = 0;
    let commonCells: number[] = [];
    let rdCells: number[] = [];
    let ldCells: number[] = [];
    for(let i=0; i<column; i++){
      let horCells: number[] = [];
      let verCells: number[] = [];
      let horizontalCount: number = 0;
      let verticalCount: number = 0;
      for(let j=0; j<column; j++){
        let cellH = cells.find((x)=>{return x.id === String(i) + String(j)});
        let cellV = cells.find((x)=>{return x.id === String(j) + String(i)});
        if(cellH?.crossed){
          horizontalCount++;
          horCells.push(cellH?.value || 0);
        }
        if(cellV?.crossed){
          verticalCount++;
          verCells.push(cellV?.value || 0);
        }
      }
      let cellRD = cells.find((x)=>{return x.id === String(i) + String(i)});
      let cellLD = cells.find((x)=>{return x.id === String(i) + String((column - 1)-i)});
      if(cellRD?.crossed){
        rightDiagonalCount++;
        rdCells.push(cellRD?.value || 0);
      }
      if(cellLD?.crossed){
        leftDiagonalCount++;
        ldCells.push(cellLD?.value || 0);
      }
      if(horizontalCount === column){
        point++;
        commonCells = [...commonCells, ...horCells];
      }
      if(verticalCount === column){
        point++;
        commonCells = [...commonCells, ...verCells];
      }
    }
    if(leftDiagonalCount === column){
      point++;
      commonCells = [...commonCells, ...ldCells];
    }
    if(rightDiagonalCount === column){
      point++;
      commonCells = [...commonCells, ...rdCells];
    }
    if(score != point){
      if(point <= column){
        setScore(point);
      }
    }
    setPatternedCell(Array.from(new Set(commonCells)));
  }

  const turnDecider = async ()=>{
    let players: iPlayer[] = sortArrayOfObjects(roomData.joinedPlayers, "name");
    let turn: string = "";
    if(!roomData.currentTurn){
      turn = players[0].uid
    }else{
      let findPlayerPosition = players.findIndex((x)=>{return x.uid === roomData.currentTurn});
      if(findPlayerPosition > -1){
        let pos = findPlayerPosition + 1;
        turn = players[pos > players.length-1 ? 0 : pos].uid
      }
    }
    if(turn){
      let res: iResponse = await updateCurrentTurn(turn);
      if(res.status === 200){
        updateTurn(turn);
        return turn
      }
    }
  }

  useEffect(()=>{
    updatePlayerScore(score);
    if(score >= column){
      let pointsWon: number = 0;
      patternedCell.forEach((x)=>{pointsWon = pointsWon + x*10});
      updateWinner(pointsWon);
      setCoinsWon(pointsWon);
    }
  }, [score])

  useEffect(()=>{
    if(time === 0 && step === 0){
      autoRandomizeCells();
      setPlayerReady(true);
      setGiveInfo("Waiting for all players to get ready");
    }else if(time === 0 && step === 1){
      let randomCell = cells.find((x)=>{return !x.crossed});
      if(randomCell){
        cellClicked(randomCell);
      }
      setGiveInfo("Chance timed out.");
    }else if(time === 0 && step === 2){
      nav("/dashboard");
      showAlert("Game Over", true);
    }
  }, [time])

  useEffect(()=>{
    let valueList = cells.filter((x)=>{return x.value});
    valueList.length ? setShowResetButton(true) : setShowResetButton(false);
    valueList.length === cells.length ? setEligibleToStart(true) : setEligibleToStart(false);
  }, [cells])
  
  useEffect(()=>{
    if(giveInfo){
      setInfo("");
      let mTemp = "";
      let count = 0;
      let t = setInterval(()=>{
        mTemp = mTemp + giveInfo[count];
        count++;
        setInfo(mTemp);
        if(giveInfo.length === count){
          clearInterval(t);
        }
      }, typeSpeed)
    }
  }, [giveInfo])

  useEffect(()=>{
    startFriendsCheckProcedure();
    let allCells= [] as iCell[];
    for(let i=0; i<row; i++){
      for(let j=0; j<column; j++){
        allCells.push({
          crossed: false,
          id: String(i) + String(j),
        });
      }
    }
    setCells(allCells);
    setArrayOfNums(getArrayOfNumbers(column*row));
  }, [])
  
  useEffect(()=>{
    startProcedures()
  }, [arrayOfNums])

  useEffect(()=>{
    let rowsAndColumns = roomData.gameMode.split("x");
    setRow(parseInt(rowsAndColumns[0]));
    setColumn(parseInt(rowsAndColumns[1]));
    let tempWidth = window.innerWidth
    if(tempWidth <= 500){
      setFrags(1);
    }else if(tempWidth >= 500 && tempWidth <= 1000){
      setFrags(2);
    }else if(tempWidth >= 1000){
      setFrags(4.5)
    }
    window.addEventListener("resize", (w: any)=>{
      if(w.currentTarget){
        let width = w.currentTarget.innerWidth;
        if(width <= 500){
          setFrags(1);
        }else if(width >= 500 && width <= 1000){
          setFrags(2);
        }else if(width >= 1000){
          setFrags(4.5)
        }
      }
    });
    return () => {
      clearTimer();
    };
  }, []);

  useEffect(()=>{
    if(playerReady){
      setPlayerReadyInRoom(true);
    }
  }, [playerReady]);

  const asyncFun = async ()=>{
    await turnDecider();
  }

  useEffect(()=>{
    if(playerReady && !playingStarted && !roomData.allPlayersReady && step != 1){
      let playersFilter = roomData.joinedPlayers.filter((x)=>{return x?.playerReady});
      updateRoomData({allPlayersReady: playersFilter.length === roomData.joinedPlayers.length ? true : false} as iRoom)
      setGiveInfo(`${playersFilter.length} out of ${roomData.joinedPlayers.length} players are ready. Please wait`);
      if(playersFilter.length === roomData.joinedPlayers.length){
        setPlayingStarted(true);
        asyncFun()
        deductCoins();
      }
    }
    if(cells.length){
      let temp = cells
      roomData.joinedPlayers.forEach((x)=>{
        x.moves?.forEach((y)=>{
          let cellIndex = cells.findIndex((a)=>{return a.value === y});
          if(cellIndex > -1){
            temp[cellIndex].crossed = true
            scoreChecker()
          }
        })
      });
      setCells(temp)
    }
  }, [roomData.joinedPlayers]);

  useEffect(()=>{
    if(roomData.winner && !meme){
      let findWinner = roomData.joinedPlayers.find((x)=>{return x.uid === roomData.winner});
      if(findWinner){
        clearTimer();
        setGiveInfo(`${findWinner.uid === user.uid ? "You" : findWinner.name} have won the match and won ${roomData.pointsWon} coins`);
        let selectedMeme: string = ""
        if(!meme){
          let index: number;
          if(findWinner.uid === user.uid){
            index = Math.floor(Math.random() * winnerMeme.length);
            selectedMeme = winnerMeme[index];
            updateStats("won", coinsWon);
          }else{
            index = Math.floor(Math.random() * defeatMeme.length);
            selectedMeme = defeatMeme[index];
            updateStats("lost")
          }
        }
        if(selectedMeme){
          setMeme(selectedMeme);
          setStep(2);
          startTimer(procedures[2].duration);
        }
      }
    }
  }, [roomData.winner])

  useEffect(()=>{
    if(roomData.allPlayersReady && !roomData.winner){
      if(roomData.currentTurn === user.uid){
        setGiveInfo("Its your turn.");
        setStep(1);
        startTimer(procedures[1].duration);
      }else{
        let whichPlayerTurn = roomData.joinedPlayers.find((f)=>{return f.uid === roomData.currentTurn});
        if(whichPlayerTurn){
          setGiveInfo(`${whichPlayerTurn.name} is playing now. Please wait`)
        }
      }
    }
    return () => {
      clearTimer();
    };
  }, [roomData]);

  const startFriendRequestProcess = async (receiverId: string)=>{
    showLoading(true);
    let res: iResponse = await sendFriendsRequest(receiverId);
    if(res.status === 200){

    }else{
      showAlert("Request failed.", true)
    }
    showLoading(false);
  }

  const startWithdrawFriendsRequest = async (req: string)=>{
    showLoading(true);
    let res: iResponse = await withdrawFriendsRequest(req);
    if(res.status === 200){

    }else{
      showAlert("Request failed.", true)
    }
    showLoading(false);
  }

  const startAcceptFriendRequest = async (req: string)=>{
    showLoading(true);
    let res: iResponse = await acceptFriendRequest(req);
    if(res.status === 200){

    }else{
      showAlert("Request failed.", true)
    }
    showLoading(false);
  }

  return (
    <div className='screenContainer screen' ref={gameContainer}>
      <div className="gameContainer" style={{width: `${(gameContainer.current?.clientWidth || 0)/frags}px`}}>
        <div className="gameInstructionsDiv">
          <div className="infoDiv1">
            <span>Bingo Master</span>
            {
              time != 0 &&
              <span className="timeCounterSpan">{time}</span>
            }
          </div>
          <div className="infoDiv2">
            <span className="infoSpan">{info}</span>
          </div>
          {
            !playerReady ?
            <div className="infoActions">
              <span className="infoActionBtn" onClick={()=>{autoRandomizeCells()}}>RANDOMIZE</span>
              {
                showResetButton &&
                <span className="infoActionBtn" onClick={()=>{resetCellValues()}}>RESET</span>
              }
              {
                eligibleToStart &&
                <span className="infoActionBtn" onClick={()=>{selfReady()}}>START</span>
              }
            </div>
            :
            roomData.hostId === user.uid && 
            <div className="infoActions">
              <span className="infoActionBtn" onClick={()=>{closeRoom()}}>CLOSE ROOM</span>
            </div>
          }
        </div>
        <div className="scoreDiv">
          {
            roomData.joinedPlayers.map((x)=>{
              let f = roomData.friendsDetails?.find((t)=>{return t.playerUid === x.uid});
              return (
                <div className="scoreCard">
                  <div className="scoreCardTop">
                    <span className='scoreSpan'>{x.name}</span>
                    {
                      x.uid != user.uid &&
                      <>
                        {
                          (!f?.isFriend && !(f?.requestPending || f?.requestSended)) &&
                          <span className='friendsActionBtn' onClick={()=>{startFriendRequestProcess(x.uid)}}>
                            <PersonAddAlt1Icon className='scoreIcons'/>
                          </span>
                        }
                        {
                          f?.requestPending &&
                          <span className='friendsActionBtn' onClick={()=>{startAcceptFriendRequest(f?.playerUid || "")}}>Accept</span>
                        }
                        {
                          f?.requestSended &&
                          <span className='friendsActionBtn' onClick={()=>{startWithdrawFriendsRequest(f?.playerUid || "")}}>Requested</span>
                        }
                      </>
                    }
                  </div>
                  <div className="scoreDetailDiv">
                    {
                      Array.from(Array(x.score || 0).keys()).map((x)=>{
                        return (
                          <Star className='star'/>
                        )
                      })
                    }
                    {
                      Array.from(Array(column - (x?.score || 0)).keys()).map((x)=>{
                        return (
                          <StarBorderIcon className='star'/>
                        )
                      })
                    }
                  </div>
                </div>  
              )
            })
          }
        </div>
        {/* bingo board */}
        <div className={`bingoDiv`}
          style={
            {
              width: `${(gameContainer.current?.clientWidth || 0)/frags}px`,
              height: `${(gameContainer.current?.clientWidth || 0)/frags}px`,
              gridTemplateColumns: `repeat(${column}, 1fr)`,
            }
          }
        >
          {
            cells.map((x)=>{
              return (
                <div 
                  className={`cell ${x.crossed ? "broken" : ""} ${patternedCell.includes(x?.value || 0) ? "bordered" : ""} ${roomData.winner ? "finishedCell" : ""}`} 
                  id={x.id} 
                  key={x.id} 
                  onClick={()=>{cellClicked(x)}}
                >
                  <span className="cellValue">{x.value}</span>
                </div>
              )
            })
          }
        </div>
        {/*  */}
      </div>
      {
        meme &&
        <div className="memeDiv">
          <span className="topDiv">
            <span className="title">{
              roomData.winner === user.uid ? "WINNER" : "DEFEAT"
            }</span>
            {
              time != 0 &&
              <span className="timeCounterSpan winnerTimer">{time}</span>
            }
          </span>
          <img src={meme} className='memeImg' alt="" />
          <div className="buttonsDiv">
            <Button onClick={()=>{closeRoom()}} text='Return Home' width='40%'/>
            <Button onClick={()=>{startRematchProcess()}} text='Rematch' width='40%'/>
          </div>
        </div>
      }
    </div>
  )
}

const mapStateToProps = (state: any)=>({
  roomData: state.room,
  user: state.user.user,
  winnerMeme: state.common.winnerGif,
  defeatMeme: state.common.defeatGif
})

const mapDispatchToProps = (dispatch: any)=>({
  updateRoomData: (data: iRoom)=>{dispatch(setRoomDataAction(data))},
  updateTurn: (turn: string)=>{dispatch(updateTurnAction(turn))}
})

export default connect(mapStateToProps, mapDispatchToProps)(Game)