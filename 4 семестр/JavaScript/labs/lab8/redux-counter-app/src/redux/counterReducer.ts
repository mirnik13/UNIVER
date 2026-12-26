import { INCREMENRT,DECREMENT,RESET } from "./types";
export interface counterState{
    count:number;
}

const initialState :counterState = {count:0};


export const counterReducer = (state = initialState,action:any):counterState=>{
    switch(action.type){
        case INCREMENRT:
            return {...state,count:state.count+1};
        
        case DECREMENT:
            return {...state,count:state.count-1};
        
        case RESET:
            return initialState;
        
        default:
            return state;



    }
}

