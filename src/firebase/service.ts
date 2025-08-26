import { User, createUserWithEmailAndPassword, signInAnonymously, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { iAnonymous, iLoginUser, iNewAccount } from "../interface/auth";
import { auth, firestore } from ".";
import { iAccount, iGameFriendDetail, iHistory, iPlayer, iRequest, iResponse, iRoom, iRoomOptions, iTurn, iUser, iWinner } from "../interface/common";
import { createRoomExpense, generateResponse, generateRoomId, joinRoomExpense, serializeUser, showLoading, uid } from "../utils/helper";
import store from "../redux/store";
import { resetRoomAction, setGameFriendAction, setGameHistoryAction, setLoggedUserAction, setRoomDataAction, setStatsActions, updateJoinedPlayersAction, updatePlayerScoreAction, updateTurnAction, updateWinnerAction } from "../redux/actions";
import { FieldValue, arrayUnion, collection, deleteDoc, doc, getCountFromServer, getDoc, getDocs, limit, onSnapshot, orderBy, query, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";

export const createNewAccount = async (data: iNewAccount)=>{
    showLoading(true);
    let res = {} as iResponse;
    try{
        await createUserWithEmailAndPassword(auth, data.email, data.password)
        .then(async (userCredential)=>{
            const user = userCredential.user;
            await updateProfile(user, {displayName: data.name}).then((u)=>{
                if(user.uid){
                    res = generateResponse(200, "User created successfully", user);
                }else{
                    res = generateResponse(400, "User not created");
                }
            });          
        });
    }
    catch(err){
        res = generateResponse(400, "User not created", err);
        console.log(err)
    }
    showLoading(false);
    return res;
}

export const loginUserAccount = async (data: iLoginUser)=>{
    showLoading(true);
    let res = {} as iResponse;
    try{
        await signInWithEmailAndPassword(auth, data.email, data.password)
        .then((userCredential)=>{
            const user = userCredential.user;
            if(user.uid){
                store.dispatch(setLoggedUserAction(serializeUser(user) as iUser));
                res = generateResponse(200, "User log in successfull", user);
            }else{
                res = generateResponse(400, "User log in failed");
            }
        });
    }
    catch(err){
        res = generateResponse(400, "Login failed. Try again", err);
        console.log(err);
    }
    showLoading(false);
    return res
}

export const anonymousUserAccount = async (data: iAnonymous)=>{
    showLoading(true);
    let res = {} as iResponse;
    try{
        await signInAnonymously(auth)
        .then(async (userCredential)=>{
            const user = userCredential.user;
            if(user.uid){
                await updateProfile(user, {displayName: data.name})
                .then(()=>{
                    store.dispatch(setLoggedUserAction(serializeUser(user) as iUser));
                    res = generateResponse(200, "User log in successfull", user);
                })
            }else{
                res = generateResponse(400, "User log in failed");
            }
        });
    }
    catch(err){
        res = generateResponse(400, "Login failed. Try again", err);
        console.log(err);
    }
    showLoading(false);
    return res
}

export const createNewRoom = async (data: iRoomOptions)=>{
    showLoading(true);
    let res = {} as iResponse;
    let st = store.dispatch;
    let state = store.getState();
    let user = (<iUser>state.user.user);
    try{
        let expense = createRoomExpense * data.maxPlayers;
        if((user?.coins || 0) >= expense){
            let roomId: string = generateRoomId();
            let roomExists: boolean = false;
            let q = query(collection(firestore, 'GameRoom'), where("roomId", "==", roomId));
            await getDocs(q).then((d)=>{
                let t = d.docs.map(x=>{return x.data()});
                roomExists = t.length ? true : false;
            });
            if(!roomExists){
                let roomUid: string = uid()
                let roomRef = doc(firestore, `GameRoom/${roomUid}`);
                let roomData = {...data, roomId: roomId, roomUid: roomUid, hostId: user.uid, gameStarted: false};
                await setDoc(roomRef, roomData);
                st(setRoomDataAction({...roomData, expense: expense} as iRoom));
                let r: iResponse = await addPlayerToRoom(roomUid);
                if(r.status === 200){
                    await subscribeToRoomPlayers();
                    await subscribeToRoomData();
                    res = generateResponse(200, "Game room created successfully", roomData);
                }else{
                    await deleteDoc(roomRef);
                    res = generateResponse(400, "Game room creation failed");
                }
            }else{
                createNewRoom(data);
            }
        }else{
            res = generateResponse(400, `Not enough coins. You need ${expense} coins.`);
        }
    }
    catch(err){
        res = generateResponse(400, "Game room create failed", err);
        console.log(err);
    }
    showLoading(false);
    return res
}

const addPlayerToRoom = async (roomUid: string)=>{
    let st = store.getState();
    let user = (<iUser>st.user.user)
    let res = {} as iResponse;
    try{
        let pData = {
            name: user?.name || "",
        }
        await setDoc(doc(firestore, `GameRoom/${roomUid}/Players/${user.uid}`), pData)
        .then((d)=>{
            res = generateResponse(200, "Player added successfully", pData)
        })
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const subscribeToRoomData = async ()=>{
    let st = store.getState();
    let dis = store.dispatch;
    let roomData = st.room as iRoom;
    let winnerRef = doc(firestore, `GameRoom/${roomData.roomUid}`);
    const subscribe = onSnapshot(winnerRef, (data)=>{
        let snapData = (<iRoom>data.data());
        const winner = snapData?.winner;
        const turn = snapData?.currentTurn;
        const roomUid = snapData?.roomUid;
        console.log(turn, winner)
        if(!roomUid){
            dis(resetRoomAction());
        }
        if(winner){
            dis(setRoomDataAction({pointsWon: snapData?.pointsWon || 0, winner: winner || ""} as iRoom))
        }
        dis(setRoomDataAction({currentTurn: turn || ""} as iRoom))
        
    });
    return subscribe
}

export const subscribeToRoomPlayers = async ()=>{
    let st = store.getState();
    let dis = store.dispatch;
    let roomData = st.room as iRoom;
    let players: iPlayer[] = [];
    let playersRef = collection(firestore, `GameRoom/${roomData.roomUid}/Players`);
    const subscribe = onSnapshot(playersRef, (data)=>{
        players = data.docs.map((x)=>{return {...x.data(), uid: x.id} as iPlayer}) as iPlayer[];
        if(players.length){
            dis(updateJoinedPlayersAction(players))
        }
    });
    return subscribe
}

export const closeRoom = async ()=>{
    showLoading(true);
    let st = store.getState();
    let roomData = (<iRoom>st.room);
    let res = {} as iResponse;
    let batch = writeBatch(firestore);
    try{
        batch.delete(doc(firestore, `GameRoom/${roomData.roomUid}`));
        (await getDocs(collection(firestore, `GameRoom/${roomData.roomUid}/Players`))).docs.map((x)=>{
            batch.delete(doc(firestore, `GameRoom/${roomData.roomUid}/Players/${x.id}`))
        });
        (await getDocs(collection(firestore, `GameRoom/${roomData.roomUid}/turns`))).docs.map((x)=>{
            batch.delete(doc(firestore, `GameRoom/${roomData.roomUid}/turns/${x.id}`))
        });
        (await getDocs(collection(firestore, `GameRoom/${roomData.roomUid}/winner`))).docs.map((x)=>{
            batch.delete(doc(firestore, `GameRoom/${roomData.roomUid}/winner/${x.id}`))
        });
        await batch.commit().then(()=>{
            res = generateResponse(200, "Room closed successfully.");
        });
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    showLoading(false);
    return res
}

export const joinRoom = async (roomId: string)=>{
    showLoading(true);
    let dis = store.dispatch;
    let st = store.getState();
    let res = {} as iResponse;
    try{
        let q = query(collection(firestore, `GameRoom`), where("roomId", "==", roomId));
        let roomData = (await getDocs(q)).docs[0]?.data() as iRoom || null;
        if(roomData){
            let expense = joinRoomExpense * roomData.maxPlayers;
            if((st.user.user?.coins || 0) >= expense){
                if(!roomData.gameStarted){
                    dis(setRoomDataAction({...roomData, expense: expense}));
                    let r: iResponse = await addPlayerToRoom(roomData.roomUid);
                    if(r.status === 200){
                        await subscribeToRoomPlayers();
                        await subscribeToRoomData();
                        res = generateResponse(200, "Entered room successfully.", roomData)
                    }else{
                      res = generateResponse(400, "Something went wrong.");
                    }
                }else{
                    res = generateResponse(400, "Game started.");
                }
            }else{
                res = generateResponse(400, `Not enough coins. You need ${expense} coins.`);
            }
        }else{
            res = generateResponse(400, "Room does not exists.");
        }
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    showLoading(false);
    return res
}

export const removePlayer = async (playerId: string)=>{
    showLoading(true);
    let dis = store.dispatch;
    let st = store.getState();
    let res = {} as iResponse;
    try{
      await deleteDoc(doc(firestore, `GameRoom/${(<iRoom>st.room).roomUid}/Players/${playerId}`))
      .then((x)=>{
        res = generateResponse(200, "Player removed successfully");
      })
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    showLoading(false);
    return res
}

export const startGame = async (start: boolean)=>{
    let dis = store.dispatch;
    let st = store.getState();
    let res = {} as iResponse;
    try{
        await updateDoc(doc(firestore, `GameRoom/${(<iRoom>st.room).roomUid}`), {
            gameStarted: start
        })
        .then((x)=>{
            dis(setRoomDataAction({gameStarted: start} as iRoom));
            res = generateResponse(200, "Game started.");
        });
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const setPlayerReadyInRoom = async (ready: boolean)=>{
    let dis = store.dispatch;
    let st = store.getState();
    let res = {} as iResponse;
    try{
        await updateDoc(doc(firestore, `GameRoom/${(<iRoom>st.room).roomUid}/Players/${(<iUser>st.user.user).uid}`), {
            playerReady: ready
        })
        .then((x)=>{
            // dis(setRoomDataAction({gameStarted: start} as iRoom));
            res = generateResponse(200, "Player ready updated.");
        });
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const updatePlayerScore = async (score: number)=>{
    let dis = store.dispatch;
    let st = store.getState();
    let res = {} as iResponse;
    try{
        await updateDoc(doc(firestore, `GameRoom/${(<iRoom>st.room).roomUid}/Players/${(<iUser>st.user.user).uid}`), {
            score: score
        } as iPlayer)
        .then((x)=>{
            res = generateResponse(200, "Player score updated.");
        })
        dis(updatePlayerScoreAction(score));
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const updatePlayerMove = async (cellId: number)=>{
    let st = store.getState();
    let res = {} as iResponse;
    try{
        await updateDoc(doc(firestore, `GameRoom/${(<iRoom>st.room).roomUid}/Players/${(<iUser>st.user.user).uid}`), {
            moves: arrayUnion(cellId)
        })
        .then((x)=>{
            res = generateResponse(200, "Player move updated.");
        })
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const updateWinner = async (points: number)=>{
    let st = store.getState();
    let res = {} as iResponse;
    try{
        let docRef = doc(firestore, `GameRoom/${(<iRoom>st.room).roomUid}`)
        let winner = (await getDoc(docRef)).data() as iWinner;
        console.log(winner, points);
        if(!winner.winner){
            await updateDoc(docRef, {
                winner: (<iUser>st.user.user).uid,
                pointsWon: points
            })
            .then((x)=>{
                console.log('winner updated')
                res = generateResponse(200, "Winner updated.");
            });
        }else{
            res = generateResponse(400, "Something went wrong.");
        }
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const updateCurrentTurn = async (userId: string)=>{
    let st = store.getState();
    let res = {} as iResponse;
    try{
        let room = (<iRoom>st.room);
        await updateDoc(doc(firestore, `GameRoom/${room.roomUid}`), {
            currentTurn: userId
        });
        res = generateResponse(200, "Turn updated.");
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const updateStats = async (result: "won" | "lost", points: number = 0)=>{
    let st = store.getState();
    let dis = store.dispatch;
    let res = {} as iResponse;
    try{
        let user = <iUser>st.user.user;
        let roomData = <iRoom>st.room
        let userDocRef = doc(firestore, `Users/${user.uid}`);

        await setDoc(doc(firestore, `GameHistory/${uid()}`), {
            gameMode: roomData.gameMode,
            players: roomData.joinedPlayers.map((x)=>{return x.uid}),
            pointsWon: result === "won" ? points : 0,
            result: result,
            player: user.uid,
            timestamp: new Date().getTime()
        } as iHistory);

        let findMe = (await getDoc(userDocRef)).data() as iUser;
        if(result === "won"){
            let updatedCoins = (findMe?.coins || 0) + points;
            if(findMe?.uid){
                await updateDoc(userDocRef, {
                    coins: updatedCoins
                });
            }else{
                await setDoc(userDocRef, {
                    coins: updatedCoins
                });
            }
            dis(setLoggedUserAction({coins: updatedCoins} as iUser))
        }
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const deductCoins = async ()=>{
    let st = store.getState();
    let dis = store.dispatch;
    let res = {} as iResponse;
    try{
        let room = (<iRoom>st.room);
        let user = <iUser>st.user.user;
        if(room.roomUid && room.expense){
            let docRef = doc(firestore, `Users/${user.uid}`);
            let userData = (await getDoc(docRef)).data() as iAccount;
            let updatedCoins = userData.coins >= (room?.expense || 0) ? userData.coins - (room?.expense || 0) : 0
            await updateDoc(docRef, {
                coins: updatedCoins
            });
            dis(setLoggedUserAction({coins: updatedCoins} as iUser));
            res = generateResponse(200, "Coins deducted.");
        }else{
            res = generateResponse(400, "Something went wrong.");
        }
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const getGameHistory = async (l: number)=>{
    let st = store.getState();
    let dis = store.dispatch;
    let res = {} as iResponse;
    try{
        let user = (<iUser>st.user.user);
        let ref = collection(firestore, 'GameHistory');
        let q;
        if(l === 0){
            q = query(ref, where("player", "==", user.uid), orderBy("timestamp", "desc"));
        }else{
            q = query(ref, where("player", "==", user.uid), orderBy("timestamp", "desc"), limit(l));
        }
        let data = (await getDocs(q)).docs.map((x)=>{return x.data()}) as iHistory[];
        let wonCount = (await getCountFromServer(query(ref, where("player", "==", user.uid), where("result", "==", "won")))).data().count;
        let lostCount = (await getCountFromServer(query(ref, where("player", "==", user.uid), where("result", "==", "lost")))).data().count;
        let totalCount = wonCount + lostCount;
        dis(setGameHistoryAction(data));
        dis(setStatsActions({lost: lostCount, played: totalCount, won: wonCount}))
        res = generateResponse(200, "Data fetched successfully", data);
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}  

export const getMyAccount = async (userId: string)=>{
    let dis = store.dispatch;
    let res = {} as iResponse;
    try{
        let data = (await getDoc(doc(firestore, `Users/${userId}`))).data() as iAccount;
        dis(setLoggedUserAction({...data} as iUser))
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const sendFriendsRequest = async (receiverId: string)=>{
    let st = store.getState();
    let res = {} as iResponse;
    let dis = store.dispatch;
    let roomData = <iRoom>st.room;
    try{
        if(receiverId != st.user.user.uid){
            const checkPending1 = await checkRequest(receiverId, st.user.user.uid) as iRequest | undefined;
            const checkPending2 = await checkRequest(st.user.user.uid, receiverId) as iRequest | undefined;
            if(!checkPending1 && !checkPending2){
                let reqId: string = uid();
                await setDoc(doc(firestore, `FriendsRequest/${reqId}`), {
                    createdData: new Date().getTime(),
                    receiver: receiverId,
                    sender: st.user.user?.uid || "",
                    uid: reqId
                } as iRequest);
                let up = roomData.joinedPlayers.map((x)=>{
                    let temp = {} as iGameFriendDetail;
                    if(x.uid === receiverId){
                        temp.requestSended = true;
                        temp.requestPending = false;
                        temp.isFriend = false;
                    }
                    return temp
                });
                dis(setGameFriendAction(up));
                res = generateResponse(200, "Request send successfully.");
            }
            else if(checkPending1?.uid || checkPending2?.uid){
                if(checkPending1){
                    await acceptFriendRequest(receiverId);
                }else if(checkPending2){
                    await acceptFriendRequest(receiverId);
                }
            }
            else{
                res = generateResponse(400, "Something went wrong.");
            }
        }else{
            res = generateResponse(400, "Something went wrong.");
        }
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const withdrawFriendsRequest = async (receiver: string)=>{
    let st = store.getState();
    let res = {} as iResponse;
    try{
        let batch = writeBatch(firestore);
        let sender = st.user.user.uid;
        let reqId1 = (await getDocs(query(collection(firestore, "FriendsRequest"), where("sender", "==", sender), where("receiver", "==", receiver)))).docs[0].id;
        let reqId2 = (await getDocs(query(collection(firestore, "FriendsRequest"), where("receiver", "==", sender), where("sender", "==", receiver)))).docs[0].id;
        batch.delete(doc(firestore, `FriendsRequest/${reqId1}`));
        batch.delete(doc(firestore, `FriendsRequest/${reqId2}`));
        await batch.commit();
        await startFriendsCheckProcedure();
        res = generateResponse(200, "Request withdrawn successfully.");
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

const checkRequest = async (receiverId: string, senderId: string)=>{
    let res = undefined;
    let st = store.getState();
    try{
        let reqColRef = collection(firestore, `FriendsRequest`);
        let q = query(reqColRef, where("sender", "==", senderId), where("receiver", "==", receiverId));
        res = (await getDocs(q)).docs.map((x)=>{return x.data()})[0] as iRequest; 
    }
    catch(err){
        res = undefined
        console.log(err);
    }
    return res
}

export const acceptFriendRequest = async (receiverId: string)=>{
    let st = store.getState();
    let res = {} as iResponse;
    try{
        let senderId = st.user.user.uid;
        let batch = writeBatch(firestore);
        let sender = doc(firestore, `Users/${senderId}`);
        let receiver = doc(firestore, `Users/${receiverId}`);
        batch.set(sender, {
            friends: arrayUnion(receiverId)
        });
        batch.set(receiver, {
            friends: arrayUnion(senderId)
        });
        await batch.commit().then(async (x)=>{
            await withdrawFriendsRequest(receiverId);
            await startFriendsCheckProcedure();
        });
        res = generateResponse(200, "Request withdrawn successfully.");
    }
    catch(err){
        res = generateResponse(400, "Something went wrong.", err);
        console.log(err);
    }
    return res
}

export const startFriendsCheckProcedure = async ()=>{
    let st = store.getState();
    let dis = store.dispatch
    let roomData = <iRoom>st.room;
    let user = (<iUser>st.user.user);
    if(roomData?.roomUid){
        let newData = [] as iGameFriendDetail[];
        let allRequest1: Promise<iRequest | undefined>[] = [];
        let allRequest2: Promise<iRequest | undefined>[] = [];
        roomData.joinedPlayers.forEach((x)=>{
            let temp = {} as iGameFriendDetail;
            temp.playerUid = x.uid;
            if(user.friends?.includes(x.uid)){
                temp.isFriend = true;
                temp.requestPending = false;
                temp.requestSended = false;
            }else{
                temp.isFriend = false;
            }
            newData.push(temp);
            allRequest1.push(checkRequest(x.uid, user.uid));
            allRequest2.push(checkRequest(user.uid, x.uid))
        });
        let allData1 = await Promise.all(allRequest1) as iRequest[];
        let allData2 = await Promise.all(allRequest2) as iRequest[];
        let d = allData1.concat(allData2);
        let allNew = newData.map((x)=>{
            let r1 = d.find((r)=>{return r?.receiver === user.uid});
            let r2 = d.find((r)=>{return r?.sender === user.uid});
            if(r1?.uid){
                x.requestPending = true;
                x.isFriend = false;
                x.requestSended = false;
            }
            if(r2?.uid){
                x.requestSended = true
                x.isFriend = false;
                x.requestPending = false;
            }
            return x
        });
        dis(setGameFriendAction(allNew));
    }
}