using System;
using System.Collections.Generic;
using System.Text;

namespace Contracts
{
    public class Rental
    {
        private int id;
        private Car car;
        private Customer customer;
        private DateTime fromDate;
        private DateTime toDate;
        private bool isActive = true;

        private static int counter = 0;

        public Rental(Car car, Customer customer, DateTime fromDate, DateTime toDate)
        {
            this.id = counter++;
            this.car = car;
            this.customer = customer;
            this.fromDate = fromDate;
            this.toDate = toDate;
            this.isActive = true;
        }

        public int Id { get { return id; } }
        public Car Car { get { return car; } }
        public Customer Customer { get { return customer; } }
        public DateTime FromDate { get { return fromDate.Date; } }
        public DateTime ToDate { get { return toDate.Date; } }
        public bool IsActive { get { return isActive; } set { isActive = value; } }
    }
}
