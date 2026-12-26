using System;


public class SuperString
{

    private string value;


    public SuperString(string value)
    {

        this.value = value;
    }

   
    public int GetLength()
    {

        return value.Length;
    }


    public bool ContainsChar(char c)
    {
        // Использует метод Contains для проверки наличия символа c в строке value
        return value.Contains(c);
    }


    public void ReplaceChar(char oldChar, char newChar)
    {
        // Заменяет все вхождения oldChar на newChar в строке value
        value = value.Replace(oldChar, newChar);
    }


    public override string ToString()
    {

        return value;
    }
}
