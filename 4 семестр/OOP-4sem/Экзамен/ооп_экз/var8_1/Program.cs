using System;
public class Program
{
    public static void Main(string[] args)
    {
        BankAccount bankAccount = new BankAccount("Мирон Никита Витальевич", 13200);
        bankAccount.GetBalance();
        bankAccount.Deposit(1320);
        bankAccount.Withdraw(132);
    }
}
public class BankAccount
{
    public string Name { get; set; }
    public double Balance { get; set; }

    public BankAccount(string name, double balance)
    {
        if (balance < 0)
        {
            throw new ArgumentException("<0");
        }
        Name = name;
        Balance = balance;
    }

    public void GetBalance()
    {
        Console.WriteLine($"баланс: {Balance}");
    }


    public void Deposit(double balance)
    {
        if (balance < 0)
        {
            throw new ArgumentException("отрицательная сумма.попробуйте ещё раз");
        }
        Balance += balance;
        Console.WriteLine($"обновленный баланс: {Balance}");
    }

    
    public void Withdraw(double balance)
    {
        if (balance < 0)
        {
            throw new ArgumentException("отрицательная сумма");
        }
        if (balance > Balance)
        {
            throw new ArgumentException("мало денег");
        }
        Balance -= balance;
        Console.WriteLine($"обновленный баланас: {Balance}");

    }
}



