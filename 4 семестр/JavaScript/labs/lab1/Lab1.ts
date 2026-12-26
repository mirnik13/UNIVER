function createNumber(numberArr: number[]): string {
    if(numberArr.length != 10) return "Неверный формат номера";

    var phoneNum;

    phoneNum = String("(" + numberArr[0] + numberArr[1] + numberArr[2] + ") " + numberArr[3] + numberArr[4] + numberArr[5] + "-" + numberArr[6] + numberArr[7] + "-" + numberArr[8] + numberArr[9]);

    return phoneNum;
}
let num_arr: number[] = [3, 7, 5, 2, 9, 1, 2, 3, 4, 5];

console.log( "Номер телефона после обработки: "+ createNumber(num_arr));
class Steps {
    solution(number:number) : number
    {
        if(number < 0)
        {
            return 0;
        }
        else
        {
           let sum : number = 0;
            for(let i = 1; i < number; i++)
            {
                if(i % 3 == 0 || i % 5 == 0)
                {
                    sum += i;
                }
            }
            return sum;
        }
    }
}
console.log("Сумма /5 и /3: "+ Steps.solution(10));



function swapArray(arr:number[], k:number) : number[] | null
{
    if(k == null)
    {
        return arr;
    }

    if(k > arr.length){
        return null;
    }

    if(arr.length == 0)
    {
        return null;    
    }

    let newArr:number[] = [];

    for(let i = 0; i < k; i++)
    {
        newArr[i] = arr[arr.length - (k - i)];
    }

    for(let i = 0; i < arr.length - k; i++)
    {
        newArr[k + i] = arr[i];
    }

    return newArr;
}

console.log( "Массив после обработки: "+ swapArray([1, 2, 3, 4, 5, 6, 7, 8, 9], 5));



function GetMedian(arrnum1:number[], arrnum2:number[]) : number | null
{
    if(arrnum1.length == 0 && arrnum2.length == 0)
    {
        return null;
    }

    let concatTwoArr: number[] =[]; 

    for(let i = 0; i < arrnum1.length; i++) 
    {
        concatTwoArr[i] = arrnum1[i];
    }

    let j: number = 0;

    for(let i = arrnum1.length; i < arrnum1.length + arrnum2.length; i++, j++) 
    {
        concatTwoArr[i] = arrnum2[j];
    }

    concatTwoArr.sort(); 

    if(concatTwoArr.length % 2 == 0)
    {
        return (concatTwoArr[(concatTwoArr.length / 2)-1] + concatTwoArr[concatTwoArr.length / 2])/2;
    }

    else
    {
        return concatTwoArr[Math.floor(concatTwoArr.length / 2)];
    }
}

console.log( "Медиана: "+ GetMedian([1, 2], [3, 4]));
console.log("Медиана: "+ GetMedian([1, 3], [2]));

