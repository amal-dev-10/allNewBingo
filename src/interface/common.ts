import { SvgIconTypeMap } from "@mui/material"
import { OverridableComponent } from "@mui/material/OverridableComponent"

export type iAction = {
    type: string,
    payload: any
}

export type iLoginMenu = {
    id: string,
    active: boolean,
    name: string
}

export type iAlert = {
    msg: string,
    duration: number,
    trigger: boolean
}

export type iLoader = {
    show: boolean
}

export type iResponse = {
    status: number,
    msg: string,
    data: any
}

export type iUser = {
    name: string,
    email?: string | null,
    uid: string,
    photoUrl?: string | null,
    isAnonymous?: boolean | null,
    coins?: number,
    createdDate: number,
    lastSeenDate: number,
    friends?: string[],
}

export type iHistory = {
    gameMode: string,
    pointsWon: number,
    players: string[],
    result: "won" | "lost",
    timestamp: number,
    player: string
}

export type iLobbyMenu = {
    name: string,
    id: string,
    selected: boolean
}

export type iOption = {
    label: string,
    value: any
}

export type iRoomOptions = {
    maxPlayers: number,
    gameMode: string,
    roomId?: string
}

export type iGameFriendDetail = {
    isFriend?: boolean,
    requestPending?: boolean,
    requestSended?: boolean,
    playerUid: string
}

export type iPlayer = {
    name: string, 
    photoUrl?: string, 
    level?: string,
    uid: string,
    playerReady?: boolean,
    score?: number,
    moves?: number[],
}

export type iRoom = {
    roomId: string,
    roomUid: string,
    maxPlayers: number,
    gameMode: string,
    joinedPlayers: iPlayer[],
    hostId: string,
    gameStarted: boolean,
    allPlayersReady?: boolean,
    winner?: string,
    currentTurn?: string,
    pointsWon?: number,
    expense?: number,
    friendsDetails?: iGameFriendDetail[]
}

export type iCell = {
    id: string,
    crossed: boolean,
    value?: number
}

export type iTurn = {
    turn: string,
    time: number
}

export type icommonReducer = {
    alert: {
        msg: string,
        trigger: boolean,
        duration: number
    },
    loader: {
        show: boolean
    },
    defeatGif: string[],
    winnerGif: string[]
}

export type iWinner = {
    winner: string,
    pointsWon: number
}

export type iStats = {
    played: number,
    won: number,
    lost: number
}

export type iAccount = {
    coins: number,
    createdDate: number,
    lastSeenDate: number
} 

export type iRequest = {
    sender: string,
    receiver: string,
    uid: string,
    createdData: number
}