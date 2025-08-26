import React, { useEffect, useRef, useState } from 'react'
import '../style/Home.css'
import { connect } from 'react-redux'
import { resetRoomAction, setSelectLobbyMenuAction } from '../redux/actions'
import { iHistory, iLobbyMenu, iOption, iResponse, iRoomOptions, iStats, iUser } from '../interface/common'
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StarIcon from '@mui/icons-material/Star';
import Diversity2Icon from '@mui/icons-material/Diversity2';
import TextBox from '../components/TextBox'
import Button from '../components/Button'
import OptionSelector from '../components/OptionSelector'
import AddIcon from '@mui/icons-material/Add';
import MatchMaking from '../components/MatchMaking'
import { showAlert, showLoading } from '../utils/helper'
import { createNewRoom, getGameHistory, joinRoom } from '../firebase/service'
import { useNavigate } from 'react-router-dom'
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { auth } from '../firebase'

type props = {
  menu: iLobbyMenu[],
  selectMenu: any,
  gameModeOptionList: iOption[],
  maxPlayerOptionList: iOption[],
  resetRoomData: any,
  user: iUser,
  gameHistory: iHistory[],
  stats: iStats
}

function Home({menu, selectMenu, stats, gameHistory, gameModeOptionList, maxPlayerOptionList, resetRoomData, user}: props) {
  const defGameMode = "5x5";
  const nav = useNavigate();
  const defMaxPlayers = 2
  const [roomOption, setRoomOption] = useState<iRoomOptions>({gameMode: defGameMode, maxPlayers: defMaxPlayers});
  const [joinRoomId, setJoinRoomId] = useState<string>("");
  const [openRoom, setOpenRoom] = useState<boolean>(false);
  let selImg = useRef<HTMLInputElement>(null);
  const signOutNow = async ()=>{
    await auth.signOut().then(()=>{
      nav("/")
    })
  }

  const createNewRoomProcess = async ()=>{
    if(roomOption.maxPlayers && roomOption.gameMode){
      if(roomOption.maxPlayers >= 2){
        resetRoomData();
        let res: iResponse = await createNewRoom(roomOption);
        console.log(res)
        if(res.status === 200){
          nav(`/matchMaking/${res.data.roomUid}`);
        }else{
          showAlert(res.msg, true);
        }
      }else{
        showAlert("Something went wrong.", true);
      }
    }else{
      showAlert("Something went wrong.", true);
    }
  }

  const [selectedImage, setSelectedImage] = useState<any>(user?.photoUrl);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if(event.target.files){
      const file = event.target.files[0]; // Get the first selected file
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          // Use reader.result to display the selected image preview
          setSelectedImage(reader.result);
        };
        reader.readAsDataURL(file); // Convert the file to a data URL
      }
    }
  };

  const joinRoomProcess = async ()=>{
    if(joinRoomId){
      resetRoomData()
      let res: iResponse = await joinRoom(joinRoomId);
      console.log(res)
      if(res.status === 200){
        nav(`/matchMaking/${res.data.roomUid}`);
      }else{
        showAlert(res.msg, true);
      }
    }else{
      showAlert("Please enter room Id.", true)
    }
  }

  const getStatsData = async (limit: number)=>{
    showLoading(true);
    await getGameHistory(limit);
    showLoading(false);
  }

  useEffect(()=>{
    let menuSelected = menu.find((x)=>{return x.selected})?.id;
    if(menuSelected === "4"){
      getStatsData(4)
    }
  }, [menu])
  return (
    <div className='screenContainer screen homeScreen'>
      <div className="main">
        <div className="topBar">
          <div className="topBarLeft">
            <span className='menuSelectedTitle'>{
              menu.find((x)=>{return x.selected})?.name.toUpperCase()
            }</span>
          </div>
          <div className="topBarRight">
            <div className="playeritemsModal">
              <span className="itemIcon"></span>
              <span className="value">{user?.coins || 0}</span>
              <span className="itemButton">
                <AddIcon fontSize='inherit' htmlColor='black'/>
              </span>
            </div>
          </div>
        </div>
        <div className="bottomMain">
          <div className="leftNav">
            {
              menu.map((x)=>{
                return (
                  x.id != "3" || !user?.isAnonymous ?
                  <div className={`navMenu ${x.selected ? "menuActive" : ""}`} key={"menu"+x.id} onClick={()=>{selectMenu(x.id)}}>
                    <span className={`caret ${x.selected ? "menuActive" : ""}`}></span>
                    {
                      !x.selected &&
                      <span className='menuName'>{x.name.toUpperCase()}</span>
                    }
                    {
                      x.selected &&
                      <span className='iconSpan'>
                        {
                          x.id === "1" &&
                          <PlayArrowIcon className='icon' htmlColor='#00000032' fontSize='inherit'/>
                        }
                        {
                          x.id === "2" &&
                          <StarIcon className='icon' htmlColor='#00000032' fontSize='inherit'/>
                        }
                        {
                          x.id === "3" &&
                          <Diversity2Icon className='icon' htmlColor='#00000032' fontSize='inherit'/>
                        }
                        {
                          x.id === "4" &&
                          <AccountCircleIcon className='icon' htmlColor='#00000032' fontSize='inherit'/>
                        }
                      </span>
                    }
                  </div> : <></>
                )
              })
            }
          </div>
          <div className="mainContent">
            {
              menu.find((x)=>{return x.selected})?.id === "1" ?
              <div className="playContainer">
                <div className="play">
                  <span className='playContentTitle'>JOIN ROOM</span>
                  <div className="layOutDiv">
                    <div className="inputView">
                      <TextBox width='65%' type='text' placeholder='Room ID' onChange={(val: string)=>{setJoinRoomId(val)}}/>
                      <Button text='Connect' width='40%' onClick={()=>{joinRoomProcess()}}/>
                    </div>
                  </div>
                </div>
                <div className="play">
                  <span className='playContentTitle'>CREATE ROOM</span>
                  <div className="layOutDiv">
                    <div className="inputView">
                      <OptionSelector 
                        data={maxPlayerOptionList} 
                        title='Maximum Players'
                        width='70%'
                        selected={String(defMaxPlayers)}
                        onChange={(s: iOption)=>{setRoomOption({...roomOption, maxPlayers: parseInt(s?.value || 0)})}}
                      />
                      <OptionSelector 
                        data={gameModeOptionList} 
                        title='Select game mode'
                        width='70%'
                        selected={defGameMode}
                        onChange={(s: iOption)=>{setRoomOption({...roomOption, gameMode: s.value})}}
                      />
                      <Button text='Create' width='40%' onClick={()=>{createNewRoomProcess()}}/>
                    </div>
                  </div>
                </div> 
              </div>
              : <></>
            }
            {
              menu.find((x)=>{return x.selected})?.id === "3" ?
              <div className="playContainer">
                <div className="play">
                  <span className='playContentTitle'>FRIENDS</span>
                  <div className="layOutDiv">
                    
                  </div>
                </div>
                <div className="play">
                  <span className='playContentTitle'>REQUESTS</span>
                  <div className="layOutDiv">
                  </div>
                </div> 
              </div>
              : <></>
            }
            {
              menu.find((x)=>{return x.selected})?.id === "4" ? 
                <div className="playContainer">
                  <div className="play">
                    <span className='playContentTitle'>GAME STATS</span>
                    <div className="layOutDiv">
                      <div className="commonStatsView">
                        {
                          Object.entries(stats || []).length ? 
                            <span className="recentTitle">Stats</span>
                          : <></>
                        }
                        <div className="common">
                          {
                            Object.entries(stats || []).map((x)=>{
                              return (
                                <span className="commonStatCard">
                                  <span className="commonStatTitle">{x[0][0].toUpperCase() + x[0].slice(1)}</span>
                                  <span className="commonStatValue">{x[1] || 0}</span>
                                </span>
                              )
                            })
                          }
                        </div>
                      </div>
                      {
                        gameHistory.length ? 
                          <div className="statsView">
                            <span className="recentTitle">Recent Games</span>
                            {
                              gameHistory.map((x)=>{
                                return (
                                  <div className={`statCard ${x.result}`}>
                                    <span className="detailView">
                                      <span className="detailValue">{x.gameMode}</span>
                                      <span className="cardSectionTitle">Mode</span>
                                    </span>
                                    <span className="detailView">
                                      <span className="detailValue">{x.pointsWon}</span>
                                      <span className="cardSectionTitle">Coins</span>
                                    </span>
                                    <span className="detailView">
                                      <span className="detailValue">{x.players.length}</span>
                                      <span className="cardSectionTitle">Players</span>
                                    </span>
                                    <span className="detailView">
                                      <span className="detailValue">{x.result[0].toUpperCase() + x.result.slice(1)}</span>
                                      <span className="cardSectionTitle">Result</span>
                                    </span>
                                  </div>
                                )
                              })
                            }
                            {
                              gameHistory.length != stats.played &&
                              <span className="viewMoreSpan" onClick={()=>{getStatsData(0)}}>View more.</span>
                            }
                          </div>
                        : <></>
                      }
                    </div>
                  </div>
                  <div className="play">
                    <span className='playContentTitle'>ACCOUNT</span>
                    <div className="layOutDiv">
                      <div className="inputView">
                        <div className={`option profilImage`} onClick={()=>{selImg.current?.click()}}>
                          <span className="design designTopLeft"></span>
                          <span className="design designTopRight"></span>
                          <span className="design designBottomLeft"></span>
                          <span className="design designBottomRight"></span>
                          {
                            !selectedImage ?
                            <span className='noImgSpan'>No Image</span> : <></>
                          }
                          {
                            selectedImage ? 
                              <img src={selectedImage} alt="" className='profileImage'/>
                            : <></>
                          }
                        </div>
                        <input style={{display: "none"}} ref={selImg} type='file' name="profilePhoto" accept="image/*" onChange={(e)=>{handleImageChange(e)}}/>
                        <TextBox width='65%' value={user?.name || ""} type='text' placeholder='NAME' onChange={(val: string)=>{setJoinRoomId(val)}}/>
                        <Button text='Update' width='40%' onClick={()=>{joinRoomProcess()}}/>
                      </div>
                      <span className="recentTitle">Actions</span>
                      <div className="actionsView">
                        <Button text='Sign Out' width='50%' onClick={()=>{signOutNow()}}/>
                      </div>
                    </div>
                  </div>
                </div>
              : <></>
            }
          </div>
        </div>
      </div>
    </div>
  )
}

const mapStateToProps = (state: any)=>({
  menu: state.lobby.menu,
  maxPlayerOptionList: state.lobby.maxPlayerOptionList,
  gameModeOptionList: state.lobby.gameModeOptionList,
  user: state.user.user,
  gameHistory: state.profile.gameHistory,
  stats: state.profile.stats
})

const mapDispatchToProps = (dispatch: any)=>({
  selectMenu: (id: string)=>{dispatch(setSelectLobbyMenuAction(id))},
  resetRoomData: ()=>{dispatch(resetRoomAction())}
})

export default connect(mapStateToProps, mapDispatchToProps)(Home)