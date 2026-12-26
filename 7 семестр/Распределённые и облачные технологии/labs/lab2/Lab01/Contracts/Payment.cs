using System;
using System.Collections.Generic;
using System.Text;

namespace Contracts
{
    public class Payment
    {
        private int id;
        private int rentalId;
        private decimal amount;
        private bool paid;

        private static int counter = 0;

        public Payment(int rentalId, decimal amount)
        {
            if (amount < 0)
                throw new ArgumentOutOfRangeException(nameof(amount));

            this.id = counter++;
            this.rentalId = rentalId;
            this.amount = amount;
            this.paid = false;
        }

        public int Id { get { return id; } }
        public int RentalId { get { return rentalId; } }
        public decimal Amount { get { return amount; } }
        public bool Paid { get { return paid; } set { paid = value; } }
    }
}
