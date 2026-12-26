using System;
using System.Globalization;
using System.Runtime.InteropServices;
using System.Security.Cryptography.X509Certificates;

class Program
{

  
    public delegate void myDelegate(int x, int y);
    
    public event myDelegate MyEvent;
    
    public void CreateNewEvent(int x, int y)
    {
        MyEvent?.Invoke(x, y);
    }

    void main(string[] args)
    {
        Program program = new Program();

        program.

        

    }

}









































